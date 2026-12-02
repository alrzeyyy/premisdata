"""Supabase data access layer for PREMISDATA (HTTPS PostgREST/RPC + optional direct psycopg).

Uses Supabase HTTPS REST/RPC by default so Vercel Serverless Functions stay lightweight,
IPv4-safe, connection-pool-free, and require only a read-only publishable key.
"""

from __future__ import annotations

import math
import time
from datetime import date

import httpx

from app.config import DOMAIN_META, get_supabase_rest_config

# Deterministic colors for subcategory chart lines (OKLCH-calibrated, distinct, zero neon slop)
_SUBCATEGORY_PALETTE: tuple[str, ...] = (
    "#2563eb",
    "#0f766e",
    "#b45309",
    "#be123c",
    "#0369a1",
    "#4d7c0f",
    "#c2410c",
    "#1d4ed8",
)


class DatabaseNotConfiguredError(RuntimeError):
    """Raised when Supabase connection environment variables are missing."""


class PremisDatabase:
    """Read-only Supabase PostgREST & PostgreSQL RPC client."""

    def __init__(self, supabase_url: str | None = None, publishable_key: str | None = None) -> None:
        env_url, env_key = get_supabase_rest_config()
        self._url = (supabase_url if supabase_url is not None else env_url).rstrip("/")
        self._key = publishable_key if publishable_key is not None else env_key
        self._client: httpx.Client | None = None

    @property
    def is_configured(self) -> bool:
        return bool(self._url and self._key)

    def _headers(self) -> dict[str, str]:
        return {
            "apikey": self._key,
            "Authorization": f"Bearer {self._key}",
            "Accept": "application/json",
            "Content-Type": "application/json",
        }

    def open(self) -> None:
        if not self.is_configured or self._client is not None:
            return
        self._client = httpx.Client(
            base_url=f"{self._url}/rest/v1",
            headers=self._headers(),
            timeout=15.0,
        )

    def close(self) -> None:
        if self._client is not None:
            self._client.close()
            self._client = None

    def _get_client(self) -> httpx.Client:
        if not self.is_configured:
            raise DatabaseNotConfiguredError(
                "Konfigurasi SUPABASE_URL dan SUPABASE_PUBLISHABLE_KEY belum diatur di environment."
            )
        if self._client is None:
            self.open()
        assert self._client is not None
        return self._client

    def _rpc(self, fn_name: str, payload: dict | None = None):
        client = self._get_client()
        resp = client.post(f"/rpc/{fn_name}", json=payload or {})
        resp.raise_for_status()
        return resp.json()

    def _select(self, table: str, params: dict[str, str]) -> list[dict]:
        client = self._get_client()
        resp = client.get(f"/{table}", params=params)
        resp.raise_for_status()
        return resp.json()

    def get_health(self) -> dict:
        if not self.is_configured:
            return {
                "status": "degraded",
                "database_connected": False,
                "indexed_papers": 0,
                "last_run": None,
            }
        overview = self._rpc("premis_overview")
        return {
            "status": "ok",
            "database_connected": True,
            "indexed_papers": int(overview.get("total_papers", 0)),
            "last_run": overview.get("last_run"),
        }

    def get_overview(self) -> dict:
        return self._rpc("premis_overview")

    def get_weekly_trends(self, domain: str = "all", group_by: str = "domain", max_weeks: int = 24) -> dict:
        params: dict[str, str] = {
            "select": "week_start,domain,primary_category,paper_count",
            "order": "week_start.asc",
            "limit": "5000",
        }
        if domain != "all":
            params["domain"] = f"eq.{domain}"

        rows = self._select("trend_weekly", params)
        if not rows:
            return {"group_by": group_by, "domain": domain, "weeks": [], "series": []}

        all_weeks = sorted({date.fromisoformat(r["week_start"]) for r in rows})
        weeks = all_weeks[-max_weeks:]
        week_set = set(weeks)
        week_index = {w: idx for idx, w in enumerate(weeks)}

        filtered = [r for r in rows if date.fromisoformat(r["week_start"]) in week_set]
        series: list[dict] = []

        if group_by == "domain":
            target_domains = [domain] if domain != "all" else ["cs", "math", "physics"]
            buckets = {d: [0] * len(weeks) for d in target_domains}
            for r in filtered:
                d = r["domain"]
                if d in buckets:
                    buckets[d][week_index[date.fromisoformat(r["week_start"])]] += int(r["paper_count"])
            for d in target_domains:
                meta = DOMAIN_META[d]
                series.append(
                    {
                        "key": d,
                        "label": meta["label"],
                        "domain": d,
                        "color": meta["color"],
                        "values": buckets[d],
                    }
                )
        else:
            cat_totals: dict[str, int] = {}
            cat_domain: dict[str, str] = {}
            for r in filtered:
                cat = r["primary_category"]
                cat_totals[cat] = cat_totals.get(cat, 0) + int(r["paper_count"])
                cat_domain[cat] = r["domain"]

            top_cats = [c for c, _ in sorted(cat_totals.items(), key=lambda kv: (-kv[1], kv[0]))[:6]]
            buckets = {c: [0] * len(weeks) for c in top_cats}
            for r in filtered:
                cat = r["primary_category"]
                if cat in buckets:
                    buckets[cat][week_index[date.fromisoformat(r["week_start"])]] += int(r["paper_count"])

            for idx, cat in enumerate(top_cats):
                series.append(
                    {
                        "key": cat,
                        "label": cat,
                        "domain": cat_domain[cat],
                        "color": _SUBCATEGORY_PALETTE[idx % len(_SUBCATEGORY_PALETTE)],
                        "values": buckets[cat],
                    }
                )

        return {"group_by": group_by, "domain": domain, "weeks": weeks, "series": series}

    def get_keywords(self, domain: str = "all", kind: str = "tracked", limit: int = 14) -> dict:
        items = self._rpc(
            "premis_keywords",
            {"p_domain": domain, "p_kind": kind, "p_limit": limit},
        )
        return {"domain": domain, "kind": kind, "items": items}

    def get_categories(self, domain: str = "all") -> dict:
        items = self._rpc("premis_categories", {"p_domain": domain})
        return {"domain": domain, "items": items}

    def get_top_authors(self, domain: str = "all", limit: int = 12) -> dict:
        params: dict[str, str] = {
            "select": "author_name,primary_domain,paper_count,latest_published",
            "order": "paper_count.desc,latest_published.desc,author_name.asc",
            "limit": str(limit),
        }
        if domain != "all":
            params["primary_domain"] = f"eq.{domain}"
        items = self._select("author_stats", params)
        return {"domain": domain, "items": items}

    def search_papers(
        self,
        q: str = "",
        domain: str = "all",
        category: str = "",
        sort: str = "relevance",
        page: int = 1,
        limit: int = 15,
    ) -> dict:
        t0 = time.perf_counter()
        result = self._rpc(
            "premis_search_papers",
            {
                "p_q": q,
                "p_domain": domain,
                "p_category": category,
                "p_sort": sort,
                "p_page": page,
                "p_limit": limit,
            },
        )
        elapsed_ms = round((time.perf_counter() - t0) * 1000, 2)
        total = int(result.get("total", 0))
        total_pages = max(1, math.ceil(total / limit)) if total > 0 else 1
        return {
            "query": result.get("query", q.strip()),
            "search_mode": result.get("search_mode", "browse"),
            "elapsed_ms": elapsed_ms,
            "data": result.get("data", []),
            "pagination": {
                "total": total,
                "page": page,
                "limit": limit,
                "total_pages": total_pages,
            },
        }
