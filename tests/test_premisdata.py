"""Lightweight verification suite for PREMISDATA (ArXiv parser, PySpark ETL, FastAPI contracts)."""

from __future__ import annotations

import json
from datetime import date, datetime, timezone
from pathlib import Path

from fastapi.testclient import TestClient

from app.main import app, get_db
from app.translate import chunk_text, protect_latex, restore_latex
from pipeline.domains import classify_domain
from pipeline.ingest_arxiv import normalize_arxiv_id, parse_arxiv_xml
from pipeline.process_spark import run_spark_etl

SAMPLE_ARXIV_XML = b"""<?xml version="1.0" encoding="UTF-8"?>
<feed xmlns="http://www.w3.org/2005/Atom" xmlns:arxiv="http://arxiv.org/schemas/atom">
  <entry>
    <id>http://arxiv.org/abs/2511.00001v2</id>
    <published>2026-11-10T12:00:00Z</published>
    <title>Efficient   Transformer Reasoning for LLM Agents</title>
    <summary>We propose a retrieval-augmented LLM agent architecture using $O(n)$ Transformer attention.</summary>
    <author><name>Ada Lovelace</name></author>
    <author><name>Alan Turing</name></author>
    <arxiv:primary_category term="cs.AI" />
    <category term="cs.AI" />
    <category term="cs.LG" />
  </entry>
  <entry>
    <id>http://arxiv.org/abs/2511.00002v1</id>
    <published>2026-11-11T09:30:00Z</published>
    <title>Stochastic Optimization on Riemannian Manifolds</title>
    <summary>We study stochastic gradient descent and Bayesian convergence on smooth manifolds.</summary>
    <author><name>Emmy Noether</name></author>
    <arxiv:primary_category term="math.OC" />
    <category term="math.OC" />
  </entry>
  <entry>
    <id>http://arxiv.org/abs/2511.00003v1</id>
    <published>2026-11-12T15:00:00Z</published>
    <title>Topological Entanglement in Superconducting Qubits</title>
    <summary>Experimental study of quantum entanglement in superconducting qubit lattices.</summary>
    <author><name>Richard Feynman</name></author>
    <arxiv:primary_category term="quant-ph" />
    <category term="quant-ph" />
  </entry>
  <entry>
    <id>http://arxiv.org/abs/2511.00004v1</id>
    <published>2026-11-12T16:00:00Z</published>
    <title>Genomic Sequencing Pipeline for Marine Algae</title>
    <summary>Biology paper that must be rejected by the 3-domain allowlist.</summary>
    <author><name>Charles Darwin</name></author>
    <arxiv:primary_category term="q-bio.GN" />
    <category term="q-bio.GN" />
  </entry>
</feed>
"""


def test_domain_allowlist_and_xml_parser():
    assert classify_domain("cs.AI") == "cs"
    assert classify_domain("math.ST") == "math"
    assert classify_domain("quant-ph") == "physics"
    assert classify_domain("cond-mat.mtrl-sci") == "physics"
    assert classify_domain("physics.optics") == "physics"
    assert classify_domain("q-bio.GN") is None
    assert classify_domain("econ.EM") is None
    assert classify_domain("q-fin.PM") is None

    assert normalize_arxiv_id("http://arxiv.org/abs/2511.00001v2") == "2511.00001"

    papers = parse_arxiv_xml(SAMPLE_ARXIV_XML)
    assert len(papers) == 3
    domains = {p["domain"] for p in papers}
    assert domains == {"cs", "math", "physics"}
    cs_paper = next(p for p in papers if p["domain"] == "cs")
    assert cs_paper["arxiv_id"] == "2511.00001"
    assert cs_paper["pdf_url"] == "https://arxiv.org/pdf/2511.00001.pdf"
    assert "  " not in cs_paper["title"]


def test_pyspark_etl_cleaning_keywords_and_trends(tmp_path: Path):
    papers = parse_arxiv_xml(SAMPLE_ARXIV_XML)
    # Duplicate one row to verify deduplication in Spark
    jsonl_file = tmp_path / "mini_arxiv.jsonl"
    with jsonl_file.open("w", encoding="utf-8") as fh:
        for p in papers + [papers[0]]:
            fh.write(json.dumps(p) + "\n")

    result = run_spark_etl(jsonl_file)
    assert len(result.papers) == 3
    assert result.domain_counts == {"cs": 1, "math": 1, "physics": 1}

    cs_clean = next(p["clean_text"] for p in result.papers if p["domain"] == "cs")
    assert "$" not in cs_clean
    assert "transformer" in cs_clean

    tracked_terms = {(k["domain"], k["keyword"]) for k in result.keyword_trends if k["kind"] == "tracked"}
    assert ("cs", "LLM") in tracked_terms
    assert ("cs", "Transformer") in tracked_terms
    assert ("math", "Stochastic") in tracked_terms
    assert ("physics", "Quantum") in tracked_terms
    assert ("physics", "Qubit") in tracked_terms

    assert len(result.weekly_trends) == 3
    assert any(a["author_name"] == "Ada Lovelace" for a in result.author_stats)


class _StubDB:
    is_configured = True

    def get_health(self):
        return {"status": "ok", "database_connected": True, "indexed_papers": 3, "last_run": None}

    def get_overview(self):
        now = datetime(2026, 11, 12, tzinfo=timezone.utc)
        return {
            "total_papers": 3,
            "total_categories": 3,
            "domains": [
                {"key": "cs", "label": "Ilmu Komputer / AI", "color": "#2563eb", "count": 1, "share_pct": 33.3},
                {"key": "math", "label": "Matematika", "color": "#b45309", "count": 1, "share_pct": 33.3},
                {"key": "physics", "label": "Fisika", "color": "#0f766e", "count": 1, "share_pct": 33.3},
            ],
            "top_topic": {"keyword": "LLM", "doc_freq": 1, "mention_count": 2},
            "date_range_start": now,
            "date_range_end": now,
            "last_run": None,
        }

    def get_weekly_trends(self, domain="all", group_by="domain", max_weeks=20):
        return {
            "group_by": group_by,
            "domain": domain,
            "weeks": [date(2026, 11, 9)],
            "series": [{"key": "cs", "label": "Ilmu Komputer / AI", "domain": "cs", "color": "#2563eb", "values": [1]}],
        }

    def search_papers(self, q="", domain="all", category="", sort="relevance", page=1, limit=15):
        return {
            "query": q,
            "search_mode": "fts" if q else "browse",
            "elapsed_ms": 4.2,
            "data": [],
            "pagination": {"total": 0, "page": page, "limit": limit, "total_pages": 1},
        }


def test_fastapi_contracts_and_validation_envelope():
    app.dependency_overrides[get_db] = lambda: _StubDB()
    try:
        client = TestClient(app)

        r_health = client.get("/api/health")
        assert r_health.status_code == 200
        assert r_health.json()["indexed_papers"] == 3

        r_overview = client.get("/api/overview")
        assert r_overview.status_code == 200
        assert r_overview.json()["top_topic"]["keyword"] == "LLM"

        # Invalid domain filter must return 422 with unified error envelope
        r_bad = client.get("/api/papers?domain=biology")
        assert r_bad.status_code == 422
        body = r_bad.json()
        assert body["error"]["code"] == "VALIDATION_FAILED"
        assert len(body["error"]["details"]) >= 1

        # Dashboard HTML served at root
        r_home = client.get("/")
        assert r_home.status_code == 200
        assert "PREMISDATA" in r_home.text

        # Languages list & strict translation payload validation
        r_langs = client.get("/api/languages")
        assert r_langs.status_code == 200
        codes = {item["code"] for item in r_langs.json()["items"]}
        assert {"en", "id", "ja", "zh-CN", "ar"}.issubset(codes)

        r_en = client.post(
            "/api/translate",
            json={"title": "Quantum Test", "abstract": "We study $O(n)$ bounds.", "target_lang": "en"},
        )
        assert r_en.status_code == 200
        assert r_en.json()["abstract"] == "We study $O(n)$ bounds."

        r_bad_lang = client.post(
            "/api/translate",
            json={"title": "Test", "abstract": "Hello", "target_lang": "klingon"},
        )
        assert r_bad_lang.status_code == 422
    finally:
        app.dependency_overrides.clear()


def test_latex_shield_and_chunking():
    src = r"We prove $\Delta_n \to \mathbb{R}^d$ and \(\alpha + \beta = 1\) hold globally."
    shielded, blocks = protect_latex(src)
    assert len(blocks) == 2
    assert "$" not in shielded
    # Simulate translator introducing spaces or lowercasing placeholder
    restored = restore_latex(shielded.replace("XMATH0X", "xmath 0 x"), blocks)
    assert r"$\Delta_n \to \mathbb{R}^d$" in restored
    assert r"\(\alpha + \beta = 1\)" in restored

    long_text = ". ".join([f"Sentence number {i} explores stochastic optimization manifolds" for i in range(25)]) + "."
    chunks = chunk_text(long_text, max_chars=200)
    assert len(chunks) > 3
    assert all(len(c) <= 200 for c in chunks)


def test_redesign_ui_contracts_and_i18n_parity():
    """Verify default English HTML, required UI components, zero em-dashes, and EN/ID i18n key parity."""
    import re

    web_dir = Path(__file__).resolve().parent.parent / "web"
    html = (web_dir / "index.html").read_text(encoding="utf-8")
    js = (web_dir / "app.js").read_text(encoding="utf-8")

    # Default language is English and zero em-dashes in copy
    assert '<html lang="en">' in html
    assert "—" not in html

    # Required redesigned UI components
    for required_id in (
        'id="floatingPill"',
        'id="oneClickTranslateBtn"',
        'id="hscrollTrack"',
        'id="pinnedStageCard"',
        'id="weeklySvg"',
        'id="categoryRingSvg"',
        'id="termsSvg"',
        'id="pageJumpForm"',
        'id="pageJumpInput"',
        'id="exitModal"',
    ):
        assert required_id in html, f"Missing required element {required_id}"

    # Extract all data-i18n* keys referenced in index.html
    html_keys = set(re.findall(r'data-i18n(?:-[a-z]+)?="([a-zA-Z0-9_.]+)"', html))
    assert len(html_keys) > 40

    # Ensure both en and id blocks exist and contain every section & leaf key referenced in HTML
    en_match = re.search(r"const I18N = \{\s*en:\s*\{([\s\S]+?)\n  \},\s*id:\s*\{([\s\S]+?)\n  \},\s*\};", js)
    assert en_match is not None, "I18N en/id dictionary block not found"
    en_block, id_block = en_match.group(1), en_match.group(2)

    assert "—" not in en_block and "—" not in id_block

    for full_key in html_keys:
        section, leaf = full_key.split(".", 1)
        assert re.search(rf"\b{re.escape(section)}:\s*\{{", en_block), f"Missing EN section: {section}"
        assert re.search(rf"\b{re.escape(leaf)}:", en_block), f"Missing EN key: {full_key}"
        assert re.search(rf"\b{re.escape(section)}:\s*\{{", id_block), f"Missing ID section: {section}"
        assert re.search(rf"\b{re.escape(leaf)}:", id_block), f"Missing ID key: {full_key}"

