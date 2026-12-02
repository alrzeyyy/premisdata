"""PySpark Big Data ETL & Supabase PostgreSQL loader for PREMISDATA.

Stages:
1. Load raw ArXiv JSONL into Spark DataFrame, deduplicate by arxiv_id, enforce 3-domain allowlist.
2. Clean & normalize titles/abstracts (lowercase, strip LaTeX & punctuation, weekly timestamp bucketing).
3. Extract technology/research keywords in dual mode:
   - tracked: curated multi-domain concepts via word-boundary regex (LLM, Quantum, Optimization, etc.)
   - discovered: unigram keyword frequency via Spark explode + stopword filtering
4. Aggregate weekly publication trends & top authors, export local summary JSON,
   and atomically load cleaned papers + summary tables into Supabase PostgreSQL.
"""

from __future__ import annotations

import argparse
import json
import os
import sys
import time
from dataclasses import dataclass
from datetime import datetime, timezone
from pathlib import Path

from dotenv import load_dotenv

PROJECT_ROOT = Path(__file__).resolve().parent.parent
if str(PROJECT_ROOT) not in sys.path:
    sys.path.insert(0, str(PROJECT_ROOT))

from pipeline.domains import ALL_STOPWORDS, DOMAIN_KEYS, TRACKED_KEYWORDS


@dataclass
class SparkETLResult:
    papers: list[dict]
    weekly_trends: list[dict]
    keyword_trends: list[dict]
    author_stats: list[dict]
    domain_counts: dict[str, int]
    spark_duration_sec: float


def build_spark_session(app_name: str = "PREMISDATA-ArXiv-ETL"):
    """Create a local[*] SparkSession configured safely for Windows + Python venv."""
    # Ensure Spark workers use the exact active interpreter (.venv)
    os.environ["PYSPARK_PYTHON"] = sys.executable
    os.environ["PYSPARK_DRIVER_PYTHON"] = sys.executable

    from pyspark.sql import SparkSession

    spark = (
        SparkSession.builder.master("local[*]")
        .appName(app_name)
        .config("spark.driver.memory", "2g")
        .config("spark.sql.shuffle.partitions", "8")
        .config("spark.sql.session.timeZone", "UTC")
        .config("spark.ui.enabled", "false")
        .getOrCreate()
    )
    spark.sparkContext.setLogLevel("WARN")
    return spark


def _load_raw_records(input_path: Path) -> list[dict]:
    records: list[dict] = []
    with input_path.open("r", encoding="utf-8") as fh:
        for line in fh:
            line = line.strip()
            if not line:
                continue
            obj = json.loads(line)
            if obj.get("domain") in DOMAIN_KEYS and obj.get("arxiv_id"):
                records.append(obj)
    return records


def run_spark_etl(input_path: Path, top_discovered: int = 40, top_authors: int = 60) -> SparkETLResult:
    """Execute full PySpark cleaning, keyword extraction, and trend aggregation."""
    from pyspark.sql import Window
    from pyspark.sql import functions as F
    from pyspark.sql import types as T

    t0 = time.perf_counter()
    spark = build_spark_session()

    raw_schema = T.StructType(
        [
            T.StructField("arxiv_id", T.StringType(), False),
            T.StructField("title", T.StringType(), False),
            T.StructField("abstract", T.StringType(), False),
            T.StructField("domain", T.StringType(), False),
            T.StructField("primary_category", T.StringType(), False),
            T.StructField("categories", T.ArrayType(T.StringType()), True),
            T.StructField("authors", T.ArrayType(T.StringType()), True),
            T.StructField("published", T.StringType(), False),
            T.StructField("pdf_url", T.StringType(), False),
            T.StructField("abs_url", T.StringType(), False),
        ]
    )

    try:
        # Load JSONL via Spark; fall back cleanly to createDataFrame if Windows Hadoop NativeIO interferes.
        # ponytail: createDataFrame fallback holds raw JSONL in driver RAM (fine up to ~100k abstracts on 32GB;
        # install winutils.exe / HADOOP_HOME for multi-GB disk-streamed Spark jobs on Windows).
        try:
            raw_df = spark.read.schema(raw_schema).json(str(input_path))
            # Trigger lightweight metadata check
            if raw_df.isEmpty():
                raise ValueError("Empty input JSONL")
        except Exception:
            rows = _load_raw_records(input_path)
            if not rows:
                raise ValueError(f"No valid ArXiv records found in {input_path}")
            raw_df = spark.createDataFrame(rows, schema=raw_schema).repartition(4)

        # Stage 1: Deduplicate, strict 3-domain filter, clean text, normalize timestamps
        combined_text = F.concat_ws(" ", F.coalesce(F.col("title"), F.lit("")), F.coalesce(F.col("abstract"), F.lit("")))
        no_latex = F.regexp_replace(F.lower(combined_text), r"\$[^$]+\$|\\[a-zA-Z]+", " ")
        clean_expr = F.trim(F.regexp_replace(F.regexp_replace(no_latex, r"[^a-z0-9\-\s]+", " "), r"\s+", " "))

        cleaned_df = (
            raw_df.filter(F.col("domain").isin(list(DOMAIN_KEYS)))
            .filter(F.col("arxiv_id").isNotNull() & (F.length(F.trim(F.col("title"))) > 0))
            .dropDuplicates(["arxiv_id"])
            .withColumn("clean_text", clean_expr)
            .withColumn("published_at", F.to_timestamp(F.col("published")))
            .filter(F.col("published_at").isNotNull())
            .withColumn("published_week", F.to_date(F.date_trunc("week", F.col("published_at"))))
            .withColumn("categories", F.coalesce(F.col("categories"), F.array()))
            .withColumn("authors", F.coalesce(F.col("authors"), F.array()))
            .cache()
        )

        # Domain distribution counts
        domain_rows = cleaned_df.groupBy("domain").count().collect()
        domain_counts = {d: 0 for d in DOMAIN_KEYS}
        for row in domain_rows:
            domain_counts[row["domain"]] = int(row["count"])

        # Stage 2A: Curated multi-domain research technology keywords in ONE wide aggregation pass
        agg_exprs = []
        for idx, (_label, pattern) in enumerate(TRACKED_KEYWORDS):
            matches = F.regexp_extract_all(F.col("clean_text"), F.lit(pattern), F.lit(0))
            agg_exprs.append(F.sum(F.when(F.size(matches) > 0, F.lit(1)).otherwise(F.lit(0))).alias(f"df_{idx}"))
            agg_exprs.append(F.sum(F.size(matches)).alias(f"mc_{idx}"))

        tracked_rows = cleaned_df.groupBy("domain").agg(*agg_exprs).collect()
        keyword_trends: list[dict] = []
        for row in tracked_rows:
            dom = row["domain"]
            for idx, (label, _pattern) in enumerate(TRACKED_KEYWORDS):
                df_val = int(row[f"df_{idx}"] or 0)
                mc_val = int(row[f"mc_{idx}"] or 0)
                if df_val > 0:
                    keyword_trends.append(
                        {
                            "keyword": label,
                            "domain": dom,
                            "kind": "tracked",
                            "doc_freq": df_val,
                            "mention_count": mc_val,
                        }
                    )

        # Stage 2B: Discovered unigram keywords (Spark tokenize + explode + stopword removal)
        stopword_list = sorted(ALL_STOPWORDS)

        tokens_df = (
            cleaned_df.select(
                "arxiv_id",
                "domain",
                F.explode(F.split(F.regexp_replace(F.col("clean_text"), r"[^a-z]+", " "), " ")).alias("token"),
            )
            .filter((F.length(F.col("token")) >= 4) & (~F.col("token").isin(stopword_list)))
        )

        discovered_ranked = (
            tokens_df.groupBy("domain", "token")
            .agg(
                F.countDistinct("arxiv_id").alias("doc_freq"),
                F.count("*").alias("mention_count"),
            )
            .filter(F.col("doc_freq") >= 2)
            .withColumn(
                "rn",
                F.row_number().over(
                    Window.partitionBy("domain").orderBy(F.desc("doc_freq"), F.desc("mention_count"), F.asc("token"))
                ),
            )
            .filter(F.col("rn") <= top_discovered)
            .collect()
        )
        for row in discovered_ranked:
            keyword_trends.append(
                {
                    "keyword": row["token"],
                    "domain": row["domain"],
                    "kind": "discovered",
                    "doc_freq": int(row["doc_freq"]),
                    "mention_count": int(row["mention_count"]),
                }
            )

        # Stage 3A: Weekly publication volume by domain & category
        weekly_rows = (
            cleaned_df.groupBy("published_week", "domain", "primary_category")
            .agg(F.count("*").alias("paper_count"))
            .orderBy("published_week", "domain", "primary_category")
            .collect()
        )
        weekly_trends = [
            {
                "week_start": row["published_week"].isoformat(),
                "domain": row["domain"],
                "primary_category": row["primary_category"],
                "paper_count": int(row["paper_count"]),
            }
            for row in weekly_rows
        ]

        # Stage 3B: Top active authors per domain
        author_rows = (
            cleaned_df.select("domain", "published_at", F.explode("authors").alias("author_name"))
            .withColumn("author_name", F.trim(F.col("author_name")))
            .filter(F.length(F.col("author_name")) > 2)
            .groupBy("author_name", "domain")
            .agg(
                F.count("*").alias("paper_count"),
                F.max("published_at").alias("latest_published"),
            )
            .withColumn(
                "rn",
                F.row_number().over(
                    Window.partitionBy("domain").orderBy(F.desc("paper_count"), F.desc("latest_published"))
                ),
            )
            .filter(F.col("rn") <= top_authors)
            .collect()
        )
        author_stats = [
            {
                "author_name": row["author_name"],
                "primary_domain": row["domain"],
                "paper_count": int(row["paper_count"]),
                "latest_published": row["latest_published"].replace(tzinfo=timezone.utc).isoformat()
                if row["latest_published"].tzinfo is None
                else row["latest_published"].isoformat(),
            }
            for row in author_rows
        ]

        # Collect cleaned papers for Supabase upsert
        paper_rows = cleaned_df.select(
            "arxiv_id",
            "title",
            "abstract",
            "clean_text",
            "domain",
            "primary_category",
            "categories",
            "authors",
            "published_at",
            "published_week",
            "pdf_url",
            "abs_url",
        ).collect()

        papers = [
            {
                "arxiv_id": row["arxiv_id"],
                "title": row["title"],
                "abstract": row["abstract"],
                "clean_text": row["clean_text"],
                "domain": row["domain"],
                "primary_category": row["primary_category"],
                "categories": list(row["categories"]),
                "authors": list(row["authors"]),
                "published_at": row["published_at"].replace(tzinfo=timezone.utc)
                if row["published_at"].tzinfo is None
                else row["published_at"],
                "published_week": row["published_week"],
                "pdf_url": row["pdf_url"],
                "abs_url": row["abs_url"],
            }
            for row in paper_rows
        ]

        duration = round(time.perf_counter() - t0, 2)
        return SparkETLResult(
            papers=papers,
            weekly_trends=weekly_trends,
            keyword_trends=keyword_trends,
            author_stats=author_stats,
            domain_counts=domain_counts,
            spark_duration_sec=duration,
        )
    finally:
        spark.stop()


def save_summary_json(result: SparkETLResult, summary_path: Path) -> None:
    """Persist lightweight Spark aggregation summary for local inspection."""
    summary_path.parent.mkdir(parents=True, exist_ok=True)
    payload = {
        "generated_at": datetime.now(timezone.utc).isoformat(),
        "spark_duration_sec": result.spark_duration_sec,
        "total_papers": len(result.papers),
        "domain_counts": result.domain_counts,
        "weekly_trends_count": len(result.weekly_trends),
        "keyword_trends_count": len(result.keyword_trends),
        "author_stats_count": len(result.author_stats),
        "top_tracked_keywords": sorted(
            [k for k in result.keyword_trends if k["kind"] == "tracked"],
            key=lambda x: x["doc_freq"],
            reverse=True,
        )[:20],
    }
    summary_path.write_text(json.dumps(payload, indent=2, ensure_ascii=False), encoding="utf-8")


def load_to_supabase(result: SparkETLResult, database_url: str, started_at: datetime, batch_size: int = 500) -> None:
    """Idempotently upsert cleaned papers and atomically refresh PySpark summary tables in Supabase."""
    import psycopg

    with psycopg.connect(database_url, prepare_threshold=None) as conn:
        with conn.cursor() as cur:
            # 1. Batch upsert cleaned papers (preserves existing papers, updates if re-ingested)
            upsert_sql = """
                INSERT INTO public.papers (
                    arxiv_id, title, abstract, clean_text, domain, primary_category,
                    categories, authors, published_at, published_week, pdf_url, abs_url
                )
                VALUES (
                    %(arxiv_id)s, %(title)s, %(abstract)s, %(clean_text)s, %(domain)s, %(primary_category)s,
                    %(categories)s, %(authors)s, %(published_at)s, %(published_week)s, %(pdf_url)s, %(abs_url)s
                )
                ON CONFLICT (arxiv_id) DO UPDATE SET
                    title = EXCLUDED.title,
                    abstract = EXCLUDED.abstract,
                    clean_text = EXCLUDED.clean_text,
                    domain = EXCLUDED.domain,
                    primary_category = EXCLUDED.primary_category,
                    categories = EXCLUDED.categories,
                    authors = EXCLUDED.authors,
                    published_at = EXCLUDED.published_at,
                    published_week = EXCLUDED.published_week,
                    pdf_url = EXCLUDED.pdf_url,
                    abs_url = EXCLUDED.abs_url,
                    ingested_at = now()
            """
            for i in range(0, len(result.papers), batch_size):
                cur.executemany(upsert_sql, result.papers[i : i + batch_size])

            # 2. Atomically replace PySpark summary tables inside the same MVCC transaction
            cur.execute("TRUNCATE TABLE public.trend_weekly, public.keyword_trends, public.author_stats")

            if result.weekly_trends:
                cur.executemany(
                    """
                    INSERT INTO public.trend_weekly (week_start, domain, primary_category, paper_count)
                    VALUES (%(week_start)s, %(domain)s, %(primary_category)s, %(paper_count)s)
                    """,
                    result.weekly_trends,
                )

            if result.keyword_trends:
                cur.executemany(
                    """
                    INSERT INTO public.keyword_trends (keyword, domain, kind, doc_freq, mention_count)
                    VALUES (%(keyword)s, %(domain)s, %(kind)s, %(doc_freq)s, %(mention_count)s)
                    """,
                    result.keyword_trends,
                )

            if result.author_stats:
                cur.executemany(
                    """
                    INSERT INTO public.author_stats (author_name, primary_domain, paper_count, latest_published)
                    VALUES (%(author_name)s, %(primary_domain)s, %(paper_count)s, %(latest_published)s)
                    """,
                    result.author_stats,
                )

            # 3. Record pipeline run telemetry
            cur.execute(
                """
                INSERT INTO public.pipeline_runs (
                    started_at, finished_at, total_papers, cs_count, math_count, physics_count, spark_duration_sec
                )
                VALUES (%s, now(), %s, %s, %s, %s, %s)
                """,
                (
                    started_at,
                    len(result.papers),
                    result.domain_counts.get("cs", 0),
                    result.domain_counts.get("math", 0),
                    result.domain_counts.get("physics", 0),
                    result.spark_duration_sec,
                ),
            )
        conn.commit()


def main() -> None:
    load_dotenv(PROJECT_ROOT / ".env")

    parser = argparse.ArgumentParser(description="PREMISDATA PySpark ETL & Supabase loader.")
    parser.add_argument(
        "--input",
        type=Path,
        default=PROJECT_ROOT / "data" / "arxiv_raw_data.jsonl",
        help="Input JSONL file from ingest_arxiv.py.",
    )
    parser.add_argument(
        "--summary-out",
        type=Path,
        default=PROJECT_ROOT / "data" / "spark_summary.json",
        help="Output path for lightweight local JSON summary.",
    )
    parser.add_argument(
        "--skip-db",
        action="store_true",
        help="Run PySpark ETL and write spark_summary.json without uploading to Supabase.",
    )
    args = parser.parse_args()

    started_at = datetime.now(timezone.utc)
    print(f"[PySpark] Memproses {args.input}...", flush=True)
    result = run_spark_etl(args.input)
    save_summary_json(result, args.summary_out)

    print(
        f"[PySpark] Selesai dalam {result.spark_duration_sec}s -> "
        f"papers={len(result.papers)} {result.domain_counts}, "
        f"weekly_rows={len(result.weekly_trends)}, "
        f"keywords={len(result.keyword_trends)}, "
        f"authors={len(result.author_stats)}",
        flush=True,
    )

    if args.skip_db:
        print(f"[DB] --skip-db aktif; ringkasan disimpan di {args.summary_out}", flush=True)
        return

    database_url = os.getenv("DATABASE_URL", "").strip()
    if not database_url or "YOUR_DB_PASSWORD" in database_url:
        raise SystemExit(
            "DATABASE_URL belum diisi di D:\\pbd\\project\\.env. "
            "Salin URI Session Pooler dari Supabase Dashboard -> Connect -> Session pooler."
        )

    print("[Supabase] Mengunggah dokumen bersih & agregasi PySpark ke PostgreSQL...", flush=True)
    load_to_supabase(result, database_url=database_url, started_at=started_at)
    print("[Supabase] Upload selesai dan terkomit!", flush=True)


if __name__ == "__main__":
    main()
