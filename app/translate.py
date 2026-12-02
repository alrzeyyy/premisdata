"""LaTeX-preserving multi-language translation service for PREMISDATA research content.

Translates English research paper titles and abstracts into 9+ languages while
shielding inline/display LaTeX formulas ($...$, $$...$$, \\(...\\)) so KaTeX renders
them intact in every language, including RTL Arabic.
"""

from __future__ import annotations

import html
import re
from concurrent.futures import ThreadPoolExecutor
from functools import lru_cache

import httpx

SUPPORTED_LANGUAGES: dict[str, dict[str, object]] = {
    "en": {"label": "English (Asli)", "short": "EN", "rtl": False},
    "id": {"label": "Bahasa Indonesia", "short": "ID", "rtl": False},
    "ja": {"label": "日本語 (Jepang)", "short": "JA", "rtl": False},
    "zh-CN": {"label": "中文 (Mandarin)", "short": "ZH", "rtl": False},
    "ko": {"label": "한국어 (Korea)", "short": "KO", "rtl": False},
    "ar": {"label": "العربية (Arab)", "short": "AR", "rtl": True},
    "de": {"label": "Deutsch (Jerman)", "short": "DE", "rtl": False},
    "fr": {"label": "Français (Prancis)", "short": "FR", "rtl": False},
    "es": {"label": "Español (Spanyol)", "short": "ES", "rtl": False},
    "ru": {"label": "Русский (Rusia)", "short": "RU", "rtl": False},
}

_MATH_RE = re.compile(r"(\$\$[\s\S]+?\$\$|\$[^$\n]+?\$|\\\([\s\S]+?\\\)|\\\[[\s\S]+?\\\])")
_SENTENCE_SPLIT_RE = re.compile(r"(?<=[.!?])\s+")
_MYMEMORY_URL = "https://api.mymemory.translated.net/get"
_CONTACT_EMAIL = "premisdata@research.org"


def protect_latex(text: str) -> tuple[str, list[str]]:
    """Replace LaTeX math spans with opaque tokens so translators do not corrupt notation."""
    math_blocks: list[str] = []

    def _replace(match: re.Match[str]) -> str:
        idx = len(math_blocks)
        math_blocks.append(match.group(0))
        return f"XMATH{idx}X"

    return _MATH_RE.sub(_replace, text), math_blocks


def restore_latex(text: str, math_blocks: list[str]) -> str:
    """Restore shielded LaTeX math spans tolerating whitespace/case changes by translators."""
    result = text
    for idx, expr in enumerate(math_blocks):
        pattern = re.compile(rf"x\s*math\s*{idx}\s*x", re.IGNORECASE)
        result = pattern.sub(lambda _m, e=expr: e, result)
    return result


def chunk_text(text: str, max_chars: int = 440) -> list[str]:
    """Split long abstracts on sentence boundaries to stay safely within API chunk limits."""
    clean = " ".join(text.split())
    if len(clean) <= max_chars:
        return [clean] if clean else []

    sentences = _SENTENCE_SPLIT_RE.split(clean)
    chunks: list[str] = []
    buf = ""
    for sent in sentences:
        if len(sent) > max_chars:
            if buf:
                chunks.append(buf.strip())
                buf = ""
            # Hard-split unusually long single sentences on word boundaries
            words = sent.split(" ")
            part = ""
            for w in words:
                if len(part) + len(w) + 1 > max_chars and part:
                    chunks.append(part.strip())
                    part = w
                else:
                    part = f"{part} {w}".strip()
            if part:
                chunks.append(part.strip())
            continue

        if len(buf) + len(sent) + 1 <= max_chars:
            buf = f"{buf} {sent}".strip()
        else:
            if buf:
                chunks.append(buf.strip())
            buf = sent

    if buf:
        chunks.append(buf.strip())
    return chunks


@lru_cache(maxsize=2048)
def _translate_chunk_cached(chunk: str, target_lang: str) -> str:
    """Translate a single <=440 char chunk via MyMemory public API with LRU caching."""
    with httpx.Client(timeout=12.0, headers={"User-Agent": "PREMISDATA/2.0"}) as client:
        resp = client.get(
            _MYMEMORY_URL,
            params={
                "q": chunk,
                "langpair": f"en|{target_lang}",
                "de": _CONTACT_EMAIL,
            },
        )
        resp.raise_for_status()
        data = resp.json()

    status = int(data.get("responseStatus", 200))
    translated = (data.get("responseData") or {}).get("translatedText") or ""
    if status != 200 or not translated or "MYMEMORY WARNING" in translated.upper():
        raise RuntimeError(data.get("responseDetails") or "Layanan penerjemah sedang padat, coba sebentar lagi.")

    return html.unescape(translated)


def translate_text(text: str, target_lang: str) -> str:
    """Translate arbitrary English academic text while preserving LaTeX formulas."""
    if not text or not text.strip() or target_lang == "en":
        return text

    if target_lang not in SUPPORTED_LANGUAGES:
        raise ValueError(f"Bahasa tidak didukung: {target_lang}")

    shielded, math_blocks = protect_latex(text.strip())
    chunks = chunk_text(shielded, max_chars=440)
    if not chunks:
        return text

    if len(chunks) == 1:
        translated_joined = _translate_chunk_cached(chunks[0], target_lang)
    else:
        # ponytail: ThreadPoolExecutor(4) translates multi-sentence abstracts concurrently inside a request;
        # swap for persistent Redis/Postgres translation cache if traffic scales beyond hobby limits.
        with ThreadPoolExecutor(max_workers=min(4, len(chunks))) as pool:
            translated_parts = list(pool.map(lambda c: _translate_chunk_cached(c, target_lang), chunks))
        translated_joined = " ".join(translated_parts)

    return restore_latex(translated_joined, math_blocks)


def translate_paper_content(title: str, abstract: str, target_lang: str) -> dict:
    """Translate both title and abstract concurrently, preserving LaTeX and RTL metadata."""
    meta = SUPPORTED_LANGUAGES.get(target_lang)
    if not meta:
        raise ValueError(f"Bahasa tidak didukung: {target_lang}")

    if target_lang == "en":
        return {
            "title": title,
            "abstract": abstract,
            "target_lang": "en",
            "rtl": False,
        }

    with ThreadPoolExecutor(max_workers=2) as pool:
        f_title = pool.submit(translate_text, title, target_lang)
        f_abs = pool.submit(translate_text, abstract, target_lang)
        out_title = f_title.result()
        out_abs = f_abs.result()

    return {
        "title": out_title,
        "abstract": out_abs,
        "target_lang": target_lang,
        "rtl": bool(meta["rtl"]),
    }
