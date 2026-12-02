"""Application settings and domain display metadata (independent of PySpark ETL)."""

from __future__ import annotations

import os
from pathlib import Path

from dotenv import load_dotenv

PROJECT_ROOT = Path(__file__).resolve().parent.parent
WEB_DIR = PROJECT_ROOT / "web"

load_dotenv(PROJECT_ROOT / ".env")

DOMAIN_META: dict[str, dict[str, str]] = {
    "cs": {
        "key": "cs",
        "label": "Ilmu Komputer / AI",
        "short_label": "CS / AI",
        "color": "#2563eb",
    },
    "math": {
        "key": "math",
        "label": "Matematika",
        "short_label": "Matematika",
        "color": "#b45309",
    },
    "physics": {
        "key": "physics",
        "label": "Fisika",
        "short_label": "Fisika",
        "color": "#0f766e",
    },
}


def get_supabase_rest_config() -> tuple[str, str]:
    """Return (supabase_url, publishable_key) for HTTPS PostgREST/RPC reads."""
    url = os.getenv("SUPABASE_URL", "").strip().rstrip("/")
    key = os.getenv("SUPABASE_PUBLISHABLE_KEY", "").strip()
    if not url or "YOUR_PROJECT_REF" in url or not key or "YOUR_PUBLISHABLE_KEY" in key:
        return "", ""
    return url, key


def get_database_url() -> str:
    """Return optional direct PostgreSQL connection string (empty if unset/placeholder)."""
    raw = os.getenv("DATABASE_URL", "").strip()
    if not raw or "YOUR_DB_PASSWORD" in raw:
        return ""
    return raw
