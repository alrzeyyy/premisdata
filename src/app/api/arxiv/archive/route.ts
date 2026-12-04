import { NextRequest, NextResponse } from "next/server";
import { classifyArxivDomain, getSubcategoriesByDomain } from "@/lib/arxiv-categories";
import { fetchArxivQuery } from "@/lib/arxiv-query";
import type { ArchiveSearchResponse, PaperItem } from "@/lib/types";

const PAGE_SIZE = 10;
const MAX_RESULTS = 10000;

function xmlText(value: string) {
  return value
    .replace(/&(?:amp|lt|gt|quot|apos|#\d+|#x[\da-f]+);/gi, (entity) => {
      const entities: Record<string, string> = { amp: "&", lt: "<", gt: ">", quot: '"', apos: "'" };
      const name = entity.slice(1, -1);
      if (!name.startsWith("#")) return entities[name] ?? entity;
      const point = name.startsWith("#x") ? parseInt(name.slice(2), 16) : Number(name.slice(1));
      return point <= 0x10ffff ? String.fromCodePoint(point) : entity;
    })
    .replace(/\s+/g, " ")
    .trim();
}

function readTag(xml: string, tag: string) {
  return xmlText(xml.match(new RegExp(`<${tag}(?:\\s[^>]*)?>([\\s\\S]*?)</${tag}>`))?.[1] ?? "");
}

function parsePapers(xml: string, scope: ReadonlySet<string>): PaperItem[] {
  const papers: PaperItem[] = [];
  for (const [, entry] of xml.matchAll(/<entry(?:\s[^>]*)?>([\s\S]*?)<\/entry>/g)) {
    const id = readTag(entry, "id").match(
      /^https?:\/\/arxiv\.org\/abs\/(\d{4}\.\d{4,5}|[a-z][a-z.\-]*\/\d{7})(?:v\d+)?$/i
    )?.[1];
    const title = readTag(entry, "title");
    const publishedAt = readTag(entry, "published");
    const categories = [...entry.matchAll(/<category\b[^>]*\bterm=["']([^"']+)["']/g)]
      .map((match) => match[1]);
    const primary = entry.match(/<arxiv:primary_category\b[^>]*\bterm=["']([^"']+)["']/)?.[1];
    const category = primary && scope.has(primary) ? primary : categories.find((code) => scope.has(code));
    const domain = classifyArxivDomain(category);
    if (!id || !title || !Number.isFinite(Date.parse(publishedAt)) || !category || !domain) continue;

    const abstract = readTag(entry, "summary");
    papers.push({
      arxiv_id: id,
      title,
      abstract,
      snippet: abstract,
      domain,
      primary_category: primary ?? category,
      categories,
      authors: [...entry.matchAll(/<author\b[^>]*>([\s\S]*?)<\/author>/g)]
        .map((match) => readTag(match[1], "name"))
        .filter(Boolean),
      published_at: publishedAt,
      pdf_url: `https://arxiv.org/pdf/${id}.pdf`,
      abs_url: `https://arxiv.org/abs/${id}`,
      rank: null,
    });
  }
  return papers;
}

export async function GET(request: NextRequest) {
  const params = request.nextUrl.searchParams;
  const query = (params.get("q") ?? "").trim();
  const domain = params.get("domain") ?? "all";
  const category = params.get("category") ?? "";
  const sort = params.get("sort") ?? "relevance";
  const page = Number(params.get("page") ?? 1);
  const terms = query.match(/[\p{L}\p{M}\p{N}]+/gu) ?? [];
  const badRequest = (message: string) =>
    NextResponse.json({ error: { message } }, { status: 400 });

  if (query.length > 200 || !terms.length) return badRequest("Enter a search term up to 200 characters.");
  if (domain !== "all" && domain !== "cs" && domain !== "math" && domain !== "stat") {
    return badRequest("Unknown discipline.");
  }
  if (sort !== "relevance" && sort !== "newest") return badRequest("Unknown sort order.");
  if (!Number.isInteger(page) || page < 1 || page > MAX_RESULTS / PAGE_SIZE) {
    return badRequest("Page is outside the supported range.");
  }

  const codes = getSubcategoriesByDomain(domain).map(({ code }) => code);
  if (category && !codes.includes(category)) return badRequest("Unknown subcategory for this discipline.");
  const scope = category ? [category] : codes;
  const searchQuery = [
    `(${scope.map((code) => `cat:${code}`).join(" OR ")})`,
    ...terms.map((term) => `all:"${term}"`),
  ].join(" AND ");
  const upstreamParams = new URLSearchParams({
    search_query: searchQuery,
    start: String((page - 1) * PAGE_SIZE),
    max_results: String(PAGE_SIZE),
    sortBy: sort === "newest" ? "submittedDate" : "relevance",
    sortOrder: "descending",
  });

  try {
    const signal = AbortSignal.any([request.signal, AbortSignal.timeout(25000)]);
    const { status, xml } = await fetchArxivQuery(upstreamParams, signal);
    if (status === 429 || status === 503) {
      return NextResponse.json({ error: { message: "arXiv is busy. Try again shortly." } }, { status: 503 });
    }
    const total = Number(readTag(xml, "opensearch:totalResults") || NaN);
    if (!Number.isSafeInteger(total) || total < 0 || /<id>[^<]*\/api\/errors#/.test(xml)) {
      throw new Error("Invalid arXiv search response.");
    }

    const response: ArchiveSearchResponse = {
      papers: parsePapers(xml, new Set(scope)),
      pagination: {
        total,
        page,
        limit: PAGE_SIZE,
        total_pages: Math.ceil(Math.min(total, MAX_RESULTS) / PAGE_SIZE),
      },
    };
    return NextResponse.json(response, { headers: { "Cache-Control": "public, max-age=300" } });
  } catch {
    return NextResponse.json({ error: { message: "Could not load arXiv search results." } }, { status: 502 });
  }
}
