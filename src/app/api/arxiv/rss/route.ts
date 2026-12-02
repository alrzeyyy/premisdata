import { NextRequest, NextResponse } from "next/server";
import {
  ARXIV_SUBCATEGORIES,
  buildArxivRssUrl,
  classifyArxivDomain,
} from "@/lib/arxiv-categories";
import type {
  AuthorItem,
  CategoryStat,
  DomainFilter,
  DomainKey,
  KeywordItem,
  PaginationMeta,
  PaperItem,
  PaperSort,
} from "@/lib/types";

const TRACKED_PATTERNS: readonly { label: string; regex: RegExp }[] = [
  { label: "LLM", regex: /\b(llms?|large language models?)\b/gi },
  { label: "Transformer", regex: /\btransformers?\b/gi },
  { label: "Diffusion", regex: /\bdiffusion( models?)?\b/gi },
  { label: "RAG", regex: /\b(rag|retrieval[- ]augmented( generation)?)\b/gi },
  { label: "AI Agent", regex: /\b(ai agents?|agentic|multi[- ]agent|llm agents?)\b/gi },
  { label: "Reinforcement Learning", regex: /\b(reinforcement learning|rlhf|grpo)\b/gi },
  { label: "Multimodal", regex: /\b(multimodal|vision[- ]language|vlms?)\b/gi },
  { label: "Reasoning", regex: /\b(chain[- ]of[- ]thought|reasoning models?|mathematical reasoning)\b/gi },
  { label: "Optimization", regex: /\b(optimization|convex optimization|gradient descent)\b/gi },
  { label: "Stochastic", regex: /\b(stochastic|markov chains?|brownian motion)\b/gi },
  { label: "Bayesian", regex: /\bbayesian\b/gi },
  { label: "Probability", regex: /\b(probability theory|central limit|concentration inequalit\w+)\b/gi },
  { label: "Differential Equation", regex: /\b(differential equations?|pdes?|odes?|navier[- ]stokes)\b/gi },
  { label: "Graph Theory", regex: /\b(graph theory|random graphs?|combinatorics|combinatorial)\b/gi },
  { label: "Causal Inference", regex: /\b(causal inference|causality|counterfactual)\b/gi },
  { label: "Regression", regex: /\b(regression|linear models?|glm)\b/gi },
  { label: "MCMC", regex: /\b(mcmc|monte carlo|variational inference)\b/gi },
  { label: "Time Series", regex: /\b(time series|forecasting)\b/gi },
];

const STOPWORDS = new Set([
  "about", "above", "after", "again", "against", "almost", "alone", "along", "already",
  "always", "among", "analysis", "approach", "approaches", "based", "because", "been",
  "before", "being", "below", "between", "both", "could", "data", "dataset", "datasets",
  "demonstrate", "different", "does", "during", "each", "effective", "efficient", "either",
  "error", "errors", "evaluate", "evaluated", "existing", "experiments", "first", "framework",
  "from", "function", "functions", "further", "general", "given", "have", "having", "high",
  "however", "including", "information", "input", "into", "known", "large", "learning",
  "level", "local", "many", "method", "methods", "model", "models", "more", "most", "much",
  "multiple", "network", "networks", "novel", "number", "only", "order", "other", "others",
  "outperform", "output", "over", "paper", "parameter", "parameters", "particular",
  "performance", "point", "points", "present", "presents", "problem", "problems", "process",
  "properties", "propose", "proposed", "proposes", "provide", "provides", "range", "rate",
  "real", "representation", "result", "results", "same", "scale", "second", "several",
  "should", "show", "shows", "shown", "significantly", "since", "single", "small", "solution",
  "solutions", "some", "space", "spaces", "state", "step", "steps", "still", "structure",
  "study", "such", "system", "systems", "take", "task", "tasks", "than", "that", "their",
  "them", "then", "theory", "there", "these", "they", "this", "those", "three", "through",
  "thus", "time", "training", "under", "using", "used", "uses", "value", "values", "various",
  "very", "were", "what", "when", "where", "which", "while", "with", "within", "without",
  "work", "would", "abstract", "arxiv",
]);

function decodeXmlEntities(str: string): string {
  return str
    .replaceAll("&amp;", "&")
    .replaceAll("&lt;", "<")
    .replaceAll("&gt;", ">")
    .replaceAll("&quot;", '"')
    .replaceAll("&#39;", "'")
    .replaceAll("&apos;", "'")
    .replace(/<!\[CDATA\[([\s\S]*?)\]\]>/g, "$1");
}

function stripTags(str: string): string {
  return decodeXmlEntities(str)
    .replace(/<[^>]+>/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

function extractTag(block: string, tag: string): string {
  const escaped = tag.replace(":", "\\:");
  const match = block.match(new RegExp(`<${escaped}[^>]*>([\\s\\S]*?)</${escaped}>`, "i"));
  return match ? match[1] : "";
}

function extractAllTags(block: string, tag: string): string[] {
  const escaped = tag.replace(":", "\\:");
  const re = new RegExp(`<${escaped}[^>]*>([\\s\\S]*?)</${escaped}>`, "gi");
  const out: string[] = [];
  let m: RegExpExecArray | null;
  while ((m = re.exec(block)) !== null) {
    const val = stripTags(m[1]);
    if (val) out.push(val);
  }
  return out;
}

function parseRssXml(xml: string): PaperItem[] {
  const items = xml.match(/<item\b[\s\S]*?<\/item>/gi) ?? [];
  const seen = new Set<string>();
  const papers: PaperItem[] = [];

  for (const itemXml of items) {
    const rawLink = stripTags(extractTag(itemXml, "link")) || stripTags(extractTag(itemXml, "guid"));
    const idMatch = rawLink.match(/(\d{4}\.\d{4,5}(?:v\d+)?|[a-z-]+\/\d{7})/i);
    const arxivId = idMatch ? idMatch[1].replace(/v\d+$/i, "") : "";
    if (!arxivId || seen.has(arxivId)) continue;

    const rawTitle = stripTags(extractTag(itemXml, "title"));
    const title = rawTitle.replace(/\s*\(arXiv:[^)]+\)\s*$/i, "").trim();
    if (!title) continue;

    const rawDesc = stripTags(extractTag(itemXml, "description"));
    const abstract = rawDesc
      .replace(/^arXiv:\S+\s+Announce Type:\s*\w+\s+Abstract:\s*/i, "")
      .replace(/^Abstract:\s*/i, "")
      .trim();

    const categories = extractAllTags(itemXml, "category");
    let primaryCategory = categories[0] ?? "";
    let domain: DomainKey | null = classifyArxivDomain(primaryCategory);

    if (!domain) {
      for (const cat of categories) {
        const mapped = classifyArxivDomain(cat);
        if (mapped) {
          domain = mapped;
          primaryCategory = cat;
          break;
        }
      }
    }
    if (!domain) continue;

    const rawCreators = extractAllTags(itemXml, "dc:creator");
    const authors = rawCreators
      .flatMap((c) => c.split(/,\s*(?=[A-Z])/))
      .map((a) => a.trim())
      .filter(Boolean);

    const pubRaw = stripTags(extractTag(itemXml, "pubDate"));
    const parsedDate = pubRaw ? new Date(pubRaw) : new Date();
    const publishedAt = Number.isNaN(parsedDate.getTime())
      ? new Date().toISOString()
      : parsedDate.toISOString();

    seen.add(arxivId);
    papers.push({
      arxiv_id: arxivId,
      title,
      abstract: abstract || title,
      snippet: (abstract || title).slice(0, 260) + ((abstract || title).length > 260 ? "..." : ""),
      domain,
      primary_category: primaryCategory || `${domain}.misc`,
      categories: categories.length ? categories : [primaryCategory || domain],
      authors: authors.length ? authors : ["arXiv Author"],
      published_at: publishedAt,
      pdf_url: `https://arxiv.org/pdf/${arxivId}.pdf`,
      abs_url: `https://arxiv.org/abs/${arxivId}`,
      rank: null,
    });
  }

  return papers;
}

function aggregateRssStats(papers: PaperItem[]) {
  const domainCounts: Record<DomainKey, number> & { total: number } = {
    cs: 0,
    math: 0,
    stat: 0,
    total: papers.length,
  };
  const catMap = new Map<string, { domain: DomainKey; count: number }>();
  const authorMap = new Map<string, { domain: DomainKey; count: number; latest: string }>();
  const trackedMap = new Map<string, { domain: DomainKey | "all"; docFreq: number; mentions: number }>();
  const discoveredMap = new Map<string, { domain: DomainKey; docFreq: number; mentions: number }>();

  for (const p of papers) {
    domainCounts[p.domain] += 1;

    const existingCat = catMap.get(p.primary_category);
    if (existingCat) existingCat.count += 1;
    else catMap.set(p.primary_category, { domain: p.domain, count: 1 });

    for (const author of p.authors) {
      if (author.length < 3) continue;
      const existingAuth = authorMap.get(author);
      if (existingAuth) {
        existingAuth.count += 1;
        if (p.published_at > existingAuth.latest) existingAuth.latest = p.published_at;
      } else {
        authorMap.set(author, { domain: p.domain, count: 1, latest: p.published_at });
      }
    }

    const text = `${p.title} ${p.abstract}`;
    for (const tp of TRACKED_PATTERNS) {
      const matches = text.match(tp.regex);
      if (matches && matches.length > 0) {
        const cur = trackedMap.get(tp.label);
        if (cur) {
          cur.docFreq += 1;
          cur.mentions += matches.length;
        } else {
          trackedMap.set(tp.label, {
            domain: p.domain,
            docFreq: 1,
            mentions: matches.length,
          });
        }
      }
    }

    const tokens = text
      .toLowerCase()
      .replace(/\$[^$]+\$|\\[a-z]+/gi, " ")
      .replace(/[^a-z]+/g, " ")
      .split(" ")
      .filter((t) => t.length >= 4 && !STOPWORDS.has(t));

    const seenInPaper = new Set<string>();
    for (const tok of tokens) {
      const cur = discoveredMap.get(tok);
      if (cur) {
        cur.mentions += 1;
        if (!seenInPaper.has(tok)) {
          cur.docFreq += 1;
          seenInPaper.add(tok);
        }
      } else {
        discoveredMap.set(tok, { domain: p.domain, docFreq: 1, mentions: 1 });
        seenInPaper.add(tok);
      }
    }
  }

  const categoryCounts: CategoryStat[] = Array.from(catMap.entries())
    .map(([primary_category, v]) => ({
      primary_category,
      domain: v.domain,
      paper_count: v.count,
    }))
    .sort((a, b) => b.paper_count - a.paper_count);

  const authors: AuthorItem[] = Array.from(authorMap.entries())
    .map(([author_name, v]) => ({
      author_name,
      primary_domain: v.domain,
      paper_count: v.count,
      latest_published: v.latest,
    }))
    .sort((a, b) => b.paper_count - a.paper_count)
    .slice(0, 24);

  const trackedKeywords: KeywordItem[] = Array.from(trackedMap.entries())
    .map(([keyword, v]) => ({
      keyword,
      domain: v.domain,
      kind: "tracked" as const,
      doc_freq: v.docFreq,
      mention_count: v.mentions,
    }))
    .sort((a, b) => b.doc_freq - a.doc_freq || b.mention_count - a.mention_count)
    .slice(0, 24);

  const discoveredKeywords: KeywordItem[] = Array.from(discoveredMap.entries())
    .filter(([, v]) => v.docFreq >= 2)
    .map(([keyword, v]) => ({
      keyword,
      domain: v.domain,
      kind: "discovered" as const,
      doc_freq: v.docFreq,
      mention_count: v.mentions,
    }))
    .sort((a, b) => b.doc_freq - a.doc_freq || b.mention_count - a.mention_count)
    .slice(0, 24);

  return {
    domainCounts,
    categoryCounts,
    authors,
    trackedKeywords,
    discoveredKeywords,
  };
}

interface CachedRssFeed {
  source: string;
  fetchedAt: number;
  dateRange: { start: string | null; end: string | null };
  papers: PaperItem[];
  spotlightPapers: PaperItem[];
  domainCounts: Record<DomainKey, number> & { total: number };
  categoryCounts: CategoryStat[];
  authors: AuthorItem[];
  trackedKeywords: KeywordItem[];
  discoveredKeywords: KeywordItem[];
}

function pickBalancedSpotlight(papers: PaperItem[], target = 6): PaperItem[] {
  const buckets: Record<DomainKey, PaperItem[]> = {
    cs: papers.filter((p) => p.domain === "cs"),
    math: papers.filter((p) => p.domain === "math"),
    stat: papers.filter((p) => p.domain === "stat"),
  };
  const order: DomainKey[] = ["cs", "math", "stat"];
  const picked: PaperItem[] = [];
  const seen = new Set<string>();

  for (let round = 0; picked.length < target; round++) {
    let added = false;
    for (const d of order) {
      const item = buckets[d][round];
      if (item && !seen.has(item.arxiv_id)) {
        picked.push(item);
        seen.add(item.arxiv_id);
        added = true;
        if (picked.length >= target) break;
      }
    }
    if (!added) break;
  }
  return picked;
}

const CACHE_TTL_MS = 15 * 60 * 1000;
let cachedFeed: CachedRssFeed | null = null;
let inFlightFeed: Promise<CachedRssFeed> | null = null;

async function getCachedRssFeed(): Promise<CachedRssFeed> {
  if (cachedFeed && Date.now() - cachedFeed.fetchedAt < CACHE_TTL_MS) {
    return cachedFeed;
  }
  if (inFlightFeed) {
    return inFlightFeed;
  }

  const rssUrl = buildArxivRssUrl(ARXIV_SUBCATEGORIES.map((c) => c.code));

  inFlightFeed = (async () => {
    const res = await fetch(rssUrl, {
      headers: {
        "User-Agent": "PREMISDATA-ArXivRadar/1.0 (Next.js RSS Feed Reader)",
        Accept: "application/rss+xml, application/xml, text/xml",
      },
      cache: "no-store",
    });

    if (!res.ok) {
      throw new Error(`arXiv RSS returned HTTP ${res.status}`);
    }

    const xml = await res.text();
    const papers = parseRssXml(xml);
    const stats = aggregateRssStats(papers);
    const dates = papers.map((p) => p.published_at).sort();

    const feed: CachedRssFeed = {
      source: rssUrl,
      fetchedAt: Date.now(),
      dateRange: {
        start: dates[0] ?? null,
        end: dates[dates.length - 1] ?? null,
      },
      papers,
      spotlightPapers: pickBalancedSpotlight(papers, 6),
      ...stats,
    };
    cachedFeed = feed;
    return feed;
  })();

  try {
    return await inFlightFeed;
  } finally {
    inFlightFeed = null;
  }
}

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const rawDomain = searchParams.get("domain") || "all";
  const domain: DomainFilter =
    rawDomain === "cs" || rawDomain === "math" || rawDomain === "stat" ? rawDomain : "all";
  const category = (searchParams.get("category") || "").trim();
  const q = (searchParams.get("q") || "").trim().toLowerCase();
  const sort: PaperSort = searchParams.get("sort") === "newest" ? "newest" : "relevance";
  const page = Math.max(1, Number.parseInt(searchParams.get("page") || "1", 10) || 1);
  const limit = Math.min(50, Math.max(1, Number.parseInt(searchParams.get("limit") || "10", 10) || 10));

  try {
    const feed = await getCachedRssFeed();

    let filtered = feed.papers;
    if (domain !== "all") {
      filtered = filtered.filter((p) => p.domain === domain);
    }
    if (category) {
      filtered = filtered.filter(
        (p) => p.primary_category === category || p.categories.includes(category)
      );
    }
    if (q) {
      filtered = filtered.filter(
        (p) =>
          p.title.toLowerCase().includes(q) ||
          p.abstract.toLowerCase().includes(q) ||
          p.authors.some((a) => a.toLowerCase().includes(q)) ||
          p.primary_category.toLowerCase().includes(q)
      );
    }
    if (sort === "newest") {
      filtered = [...filtered].sort((a, b) => b.published_at.localeCompare(a.published_at));
    }

    const total = filtered.length;
    const totalPages = Math.max(1, Math.ceil(total / limit));
    const safePage = Math.min(page, totalPages);
    const start = (safePage - 1) * limit;
    const pagination: PaginationMeta = {
      total,
      page: safePage,
      limit,
      total_pages: totalPages,
    };

    return NextResponse.json(
      {
        source: feed.source,
        domain,
        category: category || null,
        totalSubcategories: ARXIV_SUBCATEGORIES.length,
        dateRange: feed.dateRange,
        spotlightPapers: feed.spotlightPapers,
        papers: filtered.slice(start, start + limit),
        pagination,
        domainCounts: feed.domainCounts,
        categoryCounts: feed.categoryCounts,
        authors: feed.authors,
        trackedKeywords: feed.trackedKeywords,
        discoveredKeywords: feed.discoveredKeywords,
      },
      {
        headers: {
          "Cache-Control": "public, max-age=60, stale-while-revalidate=300",
        },
      }
    );
  } catch (err) {
    const message = err instanceof Error ? err.message : "Failed to fetch arXiv RSS feed";
    return NextResponse.json(
      { error: { code: "ARXIV_RSS_FETCH_FAILED", message } },
      { status: 502 }
    );
  }
}
