"""Single-command orchestrator: ArXiv Ingestion -> PySpark ETL -> Supabase PostgreSQL."""

from __future__ import annotations

import argparse
import os
import sys
from datetime import datetime, timezone
from pathlib import Path

from dotenv import load_dotenv

PROJECT_ROOT = Path(__file__).resolve().parent.parent
if str(PROJECT_ROOT) not in sys.path:
    sys.path.insert(0, str(PROJECT_ROOT))

from pipeline.ingest_arxiv import ingest_domains
from pipeline.process_spark import load_to_supabase, run_spark_etl, save_summary_json


def main() -> None:
    load_dotenv(PROJECT_ROOT / ".env")

    parser = argparse.ArgumentParser(description="Run full PREMISDATA Big Data pipeline.")
    parser.add_argument("--per-domain", type=int, default=1000, help="Papers per domain (CS, Math, Physics).")
    parser.add_argument("--batch-size", type=int, default=250, help="ArXiv API batch size.")
    parser.add_argument("--weeks", type=int, default=6, help="Stratify fetch across last N weeks (0 = latest only).")
    parser.add_argument("--delay", type=float, default=3.1, help="Delay between ArXiv requests (seconds).")
    parser.add_argument("--skip-ingest", action="store_true", help="Reuse existing data/arxiv_raw_data.jsonl.")
    parser.add_argument("--skip-db", action="store_true", help="Skip Supabase upload (local Spark check only).")
    args = parser.parse_args()

    raw_path = PROJECT_ROOT / "data" / "arxiv_raw_data.jsonl"
    summary_path = PROJECT_ROOT / "data" / "spark_summary.json"
    started_at = datetime.now(timezone.utc)

    if not args.skip_ingest:
        ingest_domains(
            per_domain=args.per_domain,
            batch_size=args.batch_size,
            output_path=raw_path,
            delay_sec=args.delay,
            weeks=args.weeks,
        )
    elif not raw_path.exists():
        raise SystemExit(f"File tidak ditemukan: {raw_path}. Jalankan tanpa --skip-ingest terlebih dahulu.")

    result = run_spark_etl(raw_path)
    save_summary_json(result, summary_path)
    print(
        f"[PySpark] Selesai ({result.spark_duration_sec}s): {len(result.papers)} paper -> {result.domain_counts}",
        flush=True,
    )

    if args.skip_db:
        print(f"[Pipeline] --skip-db aktif. Ringkasan tersimpan di {summary_path}", flush=True)
        return

    database_url = os.getenv("DATABASE_URL", "").strip()
    if not database_url or "YOUR_DB_PASSWORD" in database_url:
        raise SystemExit(
            "DATABASE_URL belum diatur di D:\\pbd\\project\\.env. "
            "Isi URI Session Pooler Supabase lalu jalankan ulang dengan --skip-ingest."
        )

    load_to_supabase(result, database_url=database_url, started_at=started_at)
    print("[Pipeline] Semua tahap selesai! Data live di Supabase.", flush=True)


if __name__ == "__main__":
    main()
