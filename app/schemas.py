"""Strict Pydantic v2 request/response contracts for PREMISDATA REST API."""

from __future__ import annotations

from datetime import date, datetime
from typing import Any, Literal

from pydantic import BaseModel, ConfigDict, Field

DomainFilter = Literal["all", "cs", "math", "physics"]
DomainKey = Literal["cs", "math", "physics"]
KeywordKind = Literal["tracked", "discovered"]
TrendGroupBy = Literal["domain", "category"]
PaperSort = Literal["relevance", "newest"]
LanguageCode = Literal["en", "id", "ja", "zh-CN", "ko", "ar", "de", "fr", "es", "ru"]


class ErrorDetail(BaseModel):
    field: str | None = None
    issue: str


class ErrorBody(BaseModel):
    code: str
    message: str
    details: list[ErrorDetail] = Field(default_factory=list)


class ErrorEnvelope(BaseModel):
    error: ErrorBody


class PipelineRunSummary(BaseModel):
    started_at: datetime
    finished_at: datetime
    total_papers: int
    cs_count: int
    math_count: int
    physics_count: int
    spark_duration_sec: float


class HealthResponse(BaseModel):
    status: Literal["ok", "degraded"]
    database_connected: bool
    indexed_papers: int
    last_run: PipelineRunSummary | None = None


class DomainBreakdown(BaseModel):
    key: DomainKey
    label: str
    color: str
    count: int
    share_pct: float


class TopTopicInfo(BaseModel):
    keyword: str
    doc_freq: int
    mention_count: int


class OverviewResponse(BaseModel):
    total_papers: int
    total_categories: int
    domains: list[DomainBreakdown]
    top_topic: TopTopicInfo | None = None
    date_range_start: datetime | None = None
    date_range_end: datetime | None = None
    last_run: PipelineRunSummary | None = None


class TrendSeries(BaseModel):
    key: str
    label: str
    domain: DomainKey
    color: str
    values: list[int]


class WeeklyTrendsResponse(BaseModel):
    group_by: TrendGroupBy
    domain: DomainFilter
    weeks: list[date]
    series: list[TrendSeries]


class KeywordItem(BaseModel):
    keyword: str
    domain: DomainKey | Literal["all"]
    kind: KeywordKind
    doc_freq: int
    mention_count: int


class KeywordsResponse(BaseModel):
    domain: DomainFilter
    kind: KeywordKind
    items: list[KeywordItem]


class CategoryStat(BaseModel):
    primary_category: str
    domain: DomainKey
    paper_count: int


class CategoriesResponse(BaseModel):
    domain: DomainFilter
    items: list[CategoryStat]


class PaperItem(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    arxiv_id: str
    title: str
    abstract: str
    snippet: str
    domain: DomainKey
    primary_category: str
    categories: list[str]
    authors: list[str]
    published_at: datetime
    pdf_url: str
    abs_url: str
    rank: float | None = None


class PaginationMeta(BaseModel):
    total: int
    page: int
    limit: int
    total_pages: int


class PaperSearchResponse(BaseModel):
    query: str
    search_mode: Literal["browse", "fts", "fallback_ilike"]
    elapsed_ms: float
    data: list[PaperItem]
    pagination: PaginationMeta


class AuthorItem(BaseModel):
    author_name: str
    primary_domain: DomainKey
    paper_count: int
    latest_published: datetime


class AuthorsResponse(BaseModel):
    domain: DomainFilter
    items: list[AuthorItem]


class LanguageOption(BaseModel):
    code: LanguageCode
    label: str
    short: str
    rtl: bool


class LanguagesResponse(BaseModel):
    items: list[LanguageOption]


class TranslateRequest(BaseModel):
    model_config = ConfigDict(extra="forbid")

    title: str = Field("", max_length=600)
    abstract: str = Field(..., min_length=1, max_length=5000)
    target_lang: LanguageCode


class TranslateResponse(BaseModel):
    title: str
    abstract: str
    target_lang: LanguageCode
    rtl: bool
