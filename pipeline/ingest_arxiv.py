"""ArXiv API ingestion script (Python standard library only).

Fetches research paper metadata and abstracts strictly from 3 domains:
- Computer Science / AI (cs.*)
- Mathematics (math.*)
- Physics (quant-ph, cond-mat.*, astro-ph.*, hep-*, gr-qc, physics.*, etc.)

Supports stratified multi-week sampling (--weeks 6) so weekly trend charts
capture longitudinal research velocity across all 3 domains, or latest-only (--weeks 0).
Outputs deduplicated JSONL atomically to data/arxiv_raw_data.jsonl.
"""

from __future__ import annotations

import argparse
import json
import math
import os
import re
import sys
import time
import urllib.error
import urllib.request
import xml.etree.ElementTree as ET
from datetime import datetime, timedelta, timezone
from pathlib import Path

PROJECT_ROOT = Path(__file__).resolve().parent.parent
if str(PROJECT_ROOT) not in sys.path:
    sys.path.insert(0, str(PROJECT_ROOT))

from pipeline.domains import DOMAIN_KEYS, DOMAINS, classify_domain

BASE_URL = "https://export.arxiv.org/api/query"
USER_AGENT = "PREMISDATA-ArXivRadar/1.0 (Academic Big Data Research Radar)"
NS = {
    "atom": "http://www.w3.org/2005/Atom",
    "arxiv": "http://arxiv.org/schemas/atom",
}
_VERSION_RE = re.compile(r"v\d+$")


def normalize_arxiv_id(raw_id: str) -> str:
    """Extract canonical ArXiv ID without trailing version suffix (e.g. 2511.01234v2 -> 2511.01234)."""
    clean = raw_id.strip().split("/abs/")[-1].strip("/")
    return _VERSION_RE.sub("", clean)


def parse_arxiv_xml(xml_bytes: bytes) -> list[dict]:
    """Parse an ArXiv Atom XML feed and strictly keep only CS/AI, Math, and Physics papers."""
    root = ET.fromstring(xml_bytes)
    papers: list[dict] = []

    for entry in root.findall("atom:entry", NS):
        id_el = entry.find("atom:id", NS)
        title_el = entry.find("atom:title", NS)
        summary_el = entry.find("atom:summary", NS)
        published_el = entry.find("atom:published", NS)
        if id_el is None or title_el is None or summary_el is None or published_el is None:
            continue
        if not (id_el.text and title_el.text and summary_el.text and published_el.text):
            continue

        primary_el = entry.find("arxiv:primary_category", NS)
        primary_category = primary_el.attrib.get("term", "").strip() if primary_el is not None else ""
        domain = classify_domain(primary_category)
        if domain is None:
            continue

        arxiv_id = normalize_arxiv_id(id_el.text)
        if not arxiv_id:
            continue

        title = " ".join(title_el.text.split())
        abstract = " ".join(summary_el.text.split())
        published = published_el.text.strip()

        categories = sorted(
            {
                cat.attrib.get("term", "").strip()
                for cat in entry.findall("atom:category", NS)
                if cat.attrib.get("term")
            }
        )
        if primary_category and primary_category not in categories:
            categories.insert(0, primary_category)

        authors = [
            " ".join(name_el.text.split())
            for author in entry.findall("atom:author", NS)
            if (name_el := author.find("atom:name", NS)) is not None and name_el.text
        ]

        papers.append(
            {
                "arxiv_id": arxiv_id,
                "title": title,
                "abstract": abstract,
                "domain": domain,
                "primary_category": primary_category,
                "categories": categories,
                "authors": authors,
                "published": published,
                "pdf_url": f"https://arxiv.org/pdf/{arxiv_id}.pdf",
                "abs_url": f"https://arxiv.org/abs/{arxiv_id}",
            }
        )

    return papers


def fetch_arxiv_batch(
    query: str,
    start: int,
    max_results: int,
    timeout: int = 40,
    max_retries: int = 4,
) -> tuple[list[dict], int]:
    """Fetch a single batch from ArXiv API with retries. Returns (filtered_papers, raw_entry_count)."""
    url = (
        f"{BASE_URL}?search_query={query}"
        f"&start={start}&max_results={max_results}"
        f"&sortBy=submittedDate&sortOrder=descending"
    )
    req = urllib.request.Request(url, headers={"User-Agent": USER_AGENT})

    last_error: Exception | None = None
    for attempt in range(1, max_retries + 1):
        try:
            with urllib.request.urlopen(req, timeout=timeout) as resp:
                xml_bytes = resp.read()
            root = ET.fromstring(xml_bytes)
            raw_count = len(root.findall("atom:entry", NS))
            return parse_arxiv_xml(xml_bytes), raw_count
        except (urllib.error.HTTPError, urllib.error.URLError, TimeoutError, ET.ParseError) as exc:
            last_error = exc
            backoff = min(30.0, 3.0 * (2 ** (attempt - 1)))
            print(
                f"  [retry {attempt}/{max_retries}] ArXiv API error ({exc}); waiting {backoff:.1f}s...",
                flush=True,
            )
            time.sleep(backoff)

    raise RuntimeError(f"Failed to fetch ArXiv batch start={start} after {max_retries} attempts: {last_error}")


def _week_windows(num_weeks: int) -> list[tuple[str, str]]:
    """Build (YYYYMMDD0000, YYYYMMDD2359) 7-day windows going backwards from today UTC."""
    now = datetime.now(timezone.utc)
    windows: list[tuple[str, str]] = []
    for w in range(num_weeks):
        end_dt = now - timedelta(days=w * 7)
        start_dt = end_dt - timedelta(days=6)
        windows.append((start_dt.strftime("%Y%m%d0000"), end_dt.strftime("%Y%m%d2359")))
    return windows


def ingest_domains(
    per_domain: int = 1000,
    batch_size: int = 250,
    output_path: Path | None = None,
    delay_sec: float = 3.1,
    weeks: int = 6,
    domains: tuple[str, ...] = DOMAIN_KEYS,
) -> dict[str, int]:
    """Fetch balanced papers across CS/AI, Mathematics, and Physics into an atomic JSONL file."""
    out_file = output_path or (PROJECT_ROOT / "data" / "arxiv_raw_data.jsonl")
    out_file.parent.mkdir(parents=True, exist_ok=True)
    tmp_file = out_file.with_suffix(".jsonl.tmp")

    seen_ids: set[str] = set()
    counts: dict[str, int] = {d: 0 for d in domains}
    windows = _week_windows(weeks) if weeks > 0 else [("", "")]

    with tmp_file.open("w", encoding="utf-8") as fh:
        for domain_key in domains:
            cfg = DOMAINS[domain_key]
            per_window_target = math.ceil(per_domain / len(windows))
            print(
                f"\n[{domain_key.upper()}] Menarik target {per_domain} paper ({cfg.label_id}, {len(windows)} window)...",
                flush=True,
            )

            for w_idx, (w_start, w_end) in enumerate(windows, start=1):
                if counts[domain_key] >= per_domain:
                    break
                if w_start and w_end:
                    query = f"({cfg.arxiv_query})+AND+submittedDate:[{w_start}+TO+{w_end}]"
                    window_label = f"W{w_idx}:{w_start[:8]}-{w_end[:8]}"
                else:
                    query = cfg.arxiv_query
                    window_label = "latest"

                window_saved = 0
                start = 0
                target_here = min(per_window_target, per_domain - counts[domain_key])

                while window_saved < target_here:
                    remaining = target_here - window_saved
                    req_size = min(batch_size, max(int(remaining * 1.15), min(batch_size, 50)))
                    papers, raw_count = fetch_arxiv_batch(query, start=start, max_results=req_size)
                    if raw_count == 0:
                        break

                    batch_saved = 0
                    for paper in papers:
                        if paper["domain"] != domain_key or paper["arxiv_id"] in seen_ids:
                            continue
                        seen_ids.add(paper["arxiv_id"])
                        fh.write(json.dumps(paper, ensure_ascii=False) + "\n")
                        counts[domain_key] += 1
                        window_saved += 1
                        batch_saved += 1
                        if window_saved >= target_here or counts[domain_key] >= per_domain:
                            break

                    start += raw_count
                    print(
                        f"  [{domain_key} {window_label}] raw={raw_count}, saved={batch_saved}, total={counts[domain_key]}/{per_domain}",
                        flush=True,
                    )
                    if raw_count < req_size:
                        break
                    time.sleep(delay_sec)

                time.sleep(delay_sec)

    os.replace(tmp_file, out_file)
    total = sum(counts.values())
    print(f"\nSelesai! Total {total} paper tersimpan di {out_file} -> {counts}", flush=True)
    return counts


def main() -> None:
    parser = argparse.ArgumentParser(
        description="PREMISDATA ArXiv API fetcher (strictly CS/AI, Mathematics, and Physics)."
    )
    parser.add_argument("--per-domain", type=int, default=1000, help="Target papers per domain (default: 1000).")
    parser.add_argument("--batch-size", type=int, default=250, help="ArXiv API batch size (default: 250).")
    parser.add_argument("--weeks", type=int, default=6, help="Stratify across last N weeks (0 = latest only).")
    parser.add_argument("--delay", type=float, default=3.1, help="Delay between requests (seconds).")
    parser.add_argument(
        "--output",
        type=Path,
        default=PROJECT_ROOT / "data" / "arxiv_raw_data.jsonl",
        help="Output JSONL path.",
    )
    args = parser.parse_args()

    ingest_domains(
        per_domain=args.per_domain,
        batch_size=args.batch_size,
        output_path=args.output,
        delay_sec=args.delay,
        weeks=args.weeks,
    )


if __name__ == "__main__":
    main()
