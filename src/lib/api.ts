import type {
  ArchiveSearchResponse,
  AuthorItem,
  AuthorsResponse,
  CategoriesResponse,
  CategoryStat,
  DomainFilter,
  DomainKey,
  KeywordItem,
  KeywordKind,
  KeywordsResponse,
  LanguageCode,
  OverviewResponse,
  PaginationMeta,
  PaperItem,
  PaperSearchResponse,
  PaperSort,
  TranslateResponse,
  TrendGroupBy,
  WeeklyTrendsResponse,
} from "./types";

export interface ArxivRssResponse {
  source: string;
  domain: DomainFilter;
  category: string | null;
  totalSubcategories: number;
  dateRange: { start: string | null; end: string | null };
  spotlightPapers: PaperItem[];
  papers: PaperItem[];
  pagination: PaginationMeta;
  domainCounts: Record<DomainKey, number> & { total: number };
  categoryCounts: CategoryStat[];
  authors: AuthorItem[];
  trackedKeywords: KeywordItem[];
  discoveredKeywords: KeywordItem[];
}

async function fetchJson<T>(url: string, options?: RequestInit): Promise<T> {
  const res = await fetch(url, options);
  const body = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error(body?.error?.message || `HTTP ${res.status}`);
  }
  return body as T;
}

export function getArxivRss(
  opts: {
    domain?: DomainFilter;
    category?: string;
    q?: string;
    sort?: PaperSort;
    page?: number;
    limit?: number;
    signal?: AbortSignal;
  } = {}
) {
  const params = new URLSearchParams({
    domain: opts.domain ?? "all",
    sort: opts.sort ?? "relevance",
    page: String(opts.page ?? 1),
    limit: String(opts.limit ?? 10),
  });
  if (opts.category) params.set("category", opts.category);
  if (opts.q) params.set("q", opts.q);
  return fetchJson<ArxivRssResponse>(`/api/arxiv/rss?${params}`, {
    signal: opts.signal,
  });
}

export function searchArxivArchive(params: string, signal: AbortSignal) {
  return fetchJson<ArchiveSearchResponse>(`/api/arxiv/archive?${params}`, { signal });
}

export function getArxivYearly(opts: {
  domain?: DomainFilter;
  granularity?: "year" | "month";
  startYear?: number;
  endYear?: number;
  year?: number;
  startMonth?: number;
  endMonth?: number;
  signal?: AbortSignal;
} = {}) {
  const params = new URLSearchParams({
    domain: opts.domain ?? "all",
    granularity: opts.granularity ?? "year",
    startYear: String(opts.startYear ?? 2021),
    endYear: String(opts.endYear ?? 2026),
    year: String(opts.year ?? 2026),
    startMonth: String(opts.startMonth ?? 1),
    endMonth: String(opts.endMonth ?? 12),
  });
  return fetchJson<WeeklyTrendsResponse>(`/api/arxiv/yearly?${params}`, {
    signal: opts.signal,
  });
}

export interface SubcategoriesRangeResponse {
  domain: DomainFilter;
  status: "ready" | "preparing";
  readyCount: number;
  totalCount: number;
  rateLimited: boolean;
  items: CategoryStat[];
}

export function getArxivSubcategoriesRange(opts: {
  domain?: DomainFilter;
  granularity?: "year" | "month";
  startYear?: number;
  endYear?: number;
  year?: number;
  startMonth?: number;
  endMonth?: number;
  signal?: AbortSignal;
} = {}) {
  const params = new URLSearchParams({
    domain: opts.domain ?? "all",
    granularity: opts.granularity ?? "year",
    startYear: String(opts.startYear ?? 2021),
    endYear: String(opts.endYear ?? 2026),
    year: String(opts.year ?? 2026),
    startMonth: String(opts.startMonth ?? 1),
    endMonth: String(opts.endMonth ?? 12),
  });
  return fetchJson<SubcategoriesRangeResponse>(`/api/arxiv/subcategories?${params}`, {
    signal: opts.signal,
  });
}

export function getOverview() {
  return fetchJson<OverviewResponse>("/api/overview");
}

export function getWeeklyTrends(domain: DomainFilter, groupBy: TrendGroupBy, weeks = 20) {
  const params = new URLSearchParams({
    domain,
    group_by: groupBy,
    weeks: String(weeks),
  });
  return fetchJson<WeeklyTrendsResponse>(`/api/trends/weekly?${params}`);
}

export function getKeywords(domain: DomainFilter, kind: KeywordKind, limit = 12) {
  const params = new URLSearchParams({
    domain,
    kind,
    limit: String(limit),
  });
  return fetchJson<KeywordsResponse>(`/api/trends/keywords?${params}`);
}

export function getCategories(domain: DomainFilter) {
  const params = new URLSearchParams({ domain });
  return fetchJson<CategoriesResponse>(`/api/trends/categories?${params}`);
}

export function getTopAuthors(domain: DomainFilter, limit = 8) {
  const params = new URLSearchParams({
    domain,
    limit: String(limit),
  });
  return fetchJson<AuthorsResponse>(`/api/authors/top?${params}`);
}

export function searchPapers(opts: {
  q?: string;
  domain: DomainFilter;
  category?: string;
  sort: PaperSort;
  page: number;
  limit: number;
}) {
  const params = new URLSearchParams({
    q: opts.q ?? "",
    domain: opts.domain,
    category: opts.category ?? "",
    sort: opts.sort,
    page: String(opts.page),
    limit: String(opts.limit),
  });
  return fetchJson<PaperSearchResponse>(`/api/papers?${params}`);
}

export async function translatePaperRequest(
  paper: PaperItem,
  targetLang: LanguageCode,
  cache: Map<string, TranslateResponse>
): Promise<TranslateResponse> {
  if (targetLang === "en") {
    return {
      title: paper.title,
      abstract: paper.abstract,
      target_lang: "en",
      rtl: false,
    };
  }
  const cacheKey = `${paper.arxiv_id}::${targetLang}`;
  const cached = cache.get(cacheKey);
  if (cached) return cached;

  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 9000);
  try {
    const res = await fetchJson<TranslateResponse>("/api/translate", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      signal: controller.signal,
      body: JSON.stringify({
        title: paper.title,
        abstract: paper.abstract,
        target_lang: targetLang,
      }),
    });
    cache.set(cacheKey, res);
    return res;
  } finally {
    clearTimeout(timeout);
  }
}
