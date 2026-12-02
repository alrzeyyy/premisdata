"""PREMISDATA FastAPI application (local & Vercel-compatible entrypoint)."""

from __future__ import annotations

from contextlib import asynccontextmanager

import httpx
from fastapi import Depends, FastAPI, HTTPException, Query, Request
from fastapi.exceptions import RequestValidationError
from fastapi.responses import FileResponse, JSONResponse
from fastapi.staticfiles import StaticFiles

from app.config import WEB_DIR
from app.db import DatabaseNotConfiguredError, PremisDatabase
from app.schemas import (
    AuthorsResponse,
    CategoriesResponse,
    DomainFilter,
    ErrorBody,
    ErrorDetail,
    ErrorEnvelope,
    HealthResponse,
    KeywordKind,
    KeywordsResponse,
    LanguagesResponse,
    OverviewResponse,
    PaperSearchResponse,
    PaperSort,
    TranslateRequest,
    TranslateResponse,
    TrendGroupBy,
    WeeklyTrendsResponse,
)
from app.translate import SUPPORTED_LANGUAGES, translate_paper_content

_db = PremisDatabase()


def get_db() -> PremisDatabase:
    return _db


@asynccontextmanager
async def lifespan(_app: FastAPI):
    if _db.is_configured:
        try:
            _db.open()
        except Exception:
            # Allow server to boot so /api/health surfaces clean diagnostic state
            pass
    yield
    _db.close()


app = FastAPI(
    title="PREMISDATA — ArXiv Research Radar API",
    description=(
        "REST API lokal & cloud untuk memantau tren riset ArXiv khusus bidang "
        "Ilmu Komputer/AI, Matematika, dan Fisika dengan PySpark ETL + Supabase PostgreSQL FTS."
    ),
    version="1.0.0",
    lifespan=lifespan,
)


@app.exception_handler(RequestValidationError)
async def validation_exception_handler(_request: Request, exc: RequestValidationError) -> JSONResponse:
    details = [
        ErrorDetail(
            field=".".join(str(part) for part in err.get("loc", ())),
            issue=str(err.get("msg", "Invalid parameter")),
        )
        for err in exc.errors()
    ]
    payload = ErrorEnvelope(
        error=ErrorBody(
            code="VALIDATION_FAILED",
            message="Parameter permintaan tidak valid.",
            details=details,
        )
    )
    return JSONResponse(status_code=422, content=payload.model_dump())


@app.exception_handler(DatabaseNotConfiguredError)
async def db_unconfigured_handler(_request: Request, exc: DatabaseNotConfiguredError) -> JSONResponse:
    payload = ErrorEnvelope(
        error=ErrorBody(
            code="DATABASE_UNCONFIGURED",
            message=str(exc),
        )
    )
    return JSONResponse(status_code=503, content=payload.model_dump())


@app.exception_handler(httpx.HTTPError)
async def supabase_http_exception_handler(_request: Request, _exc: httpx.HTTPError) -> JSONResponse:
    # Never leak raw URLs, keys, or upstream internals
    payload = ErrorEnvelope(
        error=ErrorBody(
            code="DATABASE_ERROR",
            message="Gagal terhubung atau menjalankan query ke database Supabase PostgreSQL.",
        )
    )
    return JSONResponse(status_code=503, content=payload.model_dump())


@app.exception_handler(HTTPException)
async def http_exception_handler(_request: Request, exc: HTTPException) -> JSONResponse:
    payload = ErrorEnvelope(
        error=ErrorBody(
            code=f"HTTP_{exc.status_code}",
            message=str(exc.detail),
        )
    )
    return JSONResponse(status_code=exc.status_code, content=payload.model_dump())


@app.get("/api/health", response_model=HealthResponse, tags=["System"])
def api_health(db: PremisDatabase = Depends(get_db)):
    try:
        return db.get_health()
    except (DatabaseNotConfiguredError, httpx.HTTPError):
        return {
            "status": "degraded",
            "database_connected": False,
            "indexed_papers": 0,
            "last_run": None,
        }


@app.get("/api/overview", response_model=OverviewResponse, tags=["Analytics"])
def api_overview(db: PremisDatabase = Depends(get_db)):
    return db.get_overview()


@app.get("/api/trends/weekly", response_model=WeeklyTrendsResponse, tags=["Analytics"])
def api_weekly_trends(
    domain: DomainFilter = Query("all", description="Filter bidang: all, cs, math, physics"),
    group_by: TrendGroupBy = Query("domain", description="Mode seri grafik: domain atau category"),
    weeks: int = Query(20, ge=4, le=52, description="Jumlah minggu terakhir yang ditampilkan"),
    db: PremisDatabase = Depends(get_db),
):
    return db.get_weekly_trends(domain=domain, group_by=group_by, max_weeks=weeks)


@app.get("/api/trends/keywords", response_model=KeywordsResponse, tags=["Analytics"])
def api_keywords(
    domain: DomainFilter = Query("all", description="Filter bidang"),
    kind: KeywordKind = Query("tracked", description="tracked (istilah teknologi) atau discovered (token PySpark)"),
    limit: int = Query(14, ge=3, le=40),
    db: PremisDatabase = Depends(get_db),
):
    return db.get_keywords(domain=domain, kind=kind, limit=limit)


@app.get("/api/trends/categories", response_model=CategoriesResponse, tags=["Analytics"])
def api_categories(
    domain: DomainFilter = Query("all", description="Filter bidang"),
    db: PremisDatabase = Depends(get_db),
):
    return db.get_categories(domain=domain)


@app.get("/api/papers", response_model=PaperSearchResponse, tags=["Papers"])
def api_search_papers(
    q: str = Query("", max_length=200, description="Kata kunci pencarian abstrak/judul/penulis"),
    domain: DomainFilter = Query("all", description="Filter bidang"),
    category: str = Query("", max_length=40, description="Filter sub-kategori ArXiv (mis. cs.AI, quant-ph)"),
    sort: PaperSort = Query("relevance", description="Urutan hasil: relevance atau newest"),
    page: int = Query(1, ge=1, le=500),
    limit: int = Query(15, ge=5, le=50),
    db: PremisDatabase = Depends(get_db),
):
    return db.search_papers(q=q, domain=domain, category=category, sort=sort, page=page, limit=limit)


@app.get("/api/authors/top", response_model=AuthorsResponse, tags=["Authors"])
def api_top_authors(
    domain: DomainFilter = Query("all", description="Filter bidang"),
    limit: int = Query(12, ge=3, le=50),
    db: PremisDatabase = Depends(get_db),
):
    return db.get_top_authors(domain=domain, limit=limit)


@app.get("/api/languages", response_model=LanguagesResponse, tags=["Translation"])
def api_languages():
    return {
        "items": [
            {"code": code, "label": str(meta["label"]), "short": str(meta["short"]), "rtl": bool(meta["rtl"])}
            for code, meta in SUPPORTED_LANGUAGES.items()
        ]
    }


@app.post("/api/translate", response_model=TranslateResponse, tags=["Translation"])
def api_translate(payload: TranslateRequest):
    try:
        return translate_paper_content(
            title=payload.title,
            abstract=payload.abstract,
            target_lang=payload.target_lang,
        )
    except ValueError as exc:
        raise HTTPException(status_code=400, detail=str(exc)) from exc
    except (httpx.HTTPError, RuntimeError) as exc:
        raise HTTPException(status_code=502, detail=f"Penerjemahan gagal sementara: {exc}") from exc


if WEB_DIR.exists():
    app.mount("/static", StaticFiles(directory=str(WEB_DIR)), name="static")


@app.get("/", include_in_schema=False)
def serve_dashboard():
    index_file = WEB_DIR / "index.html"
    if not index_file.exists():
        raise HTTPException(status_code=404, detail="Dashboard UI belum tersedia.")
    return FileResponse(index_file)
