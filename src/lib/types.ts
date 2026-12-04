export type DomainFilter = "all" | "cs" | "math" | "stat";
export type DomainKey = "cs" | "math" | "stat";
export type KeywordKind = "tracked" | "discovered";
export type TrendGroupBy = "domain" | "category";
export type ChartType = "spline" | "stream" | "bar";
export type TermView = "constellation" | "signals";
export type PaperSort = "relevance" | "newest";
export type UILang = "en" | "id";
export type LanguageCode =
  | "en"
  | "id"
  | "ja"
  | "zh-CN"
  | "ko"
  | "ar"
  | "de"
  | "fr"
  | "es"
  | "ru";

export interface PipelineRunSummary {
  started_at: string;
  finished_at: string;
  total_papers: number;
  cs_count: number;
  math_count: number;
  physics_count: number;
  spark_duration_sec: number;
}

export interface DomainBreakdown {
  key: DomainKey;
  label: string;
  color: string;
  count: number;
  share_pct: number;
}

export interface TopTopicInfo {
  keyword: string;
  doc_freq: number;
  mention_count: number;
}

export interface OverviewResponse {
  total_papers: number;
  total_categories: number;
  domains: DomainBreakdown[];
  top_topic: TopTopicInfo | null;
  date_range_start: string | null;
  date_range_end: string | null;
  last_run: PipelineRunSummary | null;
}

export interface TrendSeries {
  key: string;
  label: string;
  domain: DomainKey;
  color: string;
  values: number[];
}

export interface WeeklyTrendsResponse {
  group_by: TrendGroupBy;
  domain: DomainFilter;
  weeks: string[];
  series: TrendSeries[];
}

export interface KeywordItem {
  keyword: string;
  domain: DomainKey | "all";
  kind: KeywordKind;
  doc_freq: number;
  mention_count: number;
}

export interface KeywordsResponse {
  domain: DomainFilter;
  kind: KeywordKind;
  items: KeywordItem[];
}

export interface CategoryStat {
  primary_category: string;
  domain: DomainKey;
  paper_count: number;
}

export interface CategoriesResponse {
  domain: DomainFilter;
  items: CategoryStat[];
}

export interface PaperItem {
  arxiv_id: string;
  title: string;
  abstract: string;
  snippet: string;
  domain: DomainKey;
  primary_category: string;
  categories: string[];
  authors: string[];
  published_at: string;
  pdf_url: string;
  abs_url: string;
  rank: number | null;
}

export interface PaginationMeta {
  total: number;
  page: number;
  limit: number;
  total_pages: number;
}

export interface ArchiveSearchResponse {
  papers: PaperItem[];
  pagination: PaginationMeta;
}

export interface PaperSearchResponse {
  query: string;
  search_mode: "browse" | "fts" | "fallback_ilike";
  elapsed_ms: number;
  data: PaperItem[];
  pagination: PaginationMeta;
}

export interface AuthorItem {
  author_name: string;
  primary_domain: DomainKey;
  paper_count: number;
  latest_published: string;
}

export interface AuthorsResponse {
  domain: DomainFilter;
  items: AuthorItem[];
}

export interface TranslateResponse {
  title: string;
  abstract: string;
  target_lang: LanguageCode;
  rtl: boolean;
}

export const SERIES_PALETTE = [
  "#196449",
  "#276c79",
  "#9a4d24",
  "#c83e4d",
  "#0284c7",
  "#5b7c1a",
] as const;

export const DOMAIN_COLORS: Record<DomainFilter, string> = {
  all: "#152922",
  cs: "#196449",
  math: "#9a4d24",
  stat: "#276c79",
};
