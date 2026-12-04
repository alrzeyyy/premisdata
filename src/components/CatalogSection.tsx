"use client";

import { useState, type RefObject } from "react";
import { getSubcategoriesByDomain } from "@/lib/arxiv-categories";
import { I18N, domainLabel, formatDate, formatMessage, formatNumber } from "@/lib/i18n";
import type {
  AuthorItem,
  CategoryStat,
  DomainFilter,
  PaperItem,
  PaperSort,
  TranslateResponse,
  UILang,
} from "@/lib/types";
import { DOMAIN_COLORS } from "@/lib/types";
import { MathText } from "./BrandMark";

export function CatalogSection({
  lang,
  searchInputRef,
  domain,
  query,
  archiveMode,
  recentStatus,
  archiveQuery,
  archiveStatus,
  category,
  sort,
  page,
  limit,
  totalPages,
  lastPaperTotal,
  papers,
  categories,
  authors,
  translations,
  onQueryChange,
  onArchiveModeChange,
  onArchiveSubmit,
  onClearSearch,
  onCategoryChange,
  onSortChange,
  onClearDomain,
  onPageChange,
  onOpenPaper,
  onCopyCite,
  onSearchAuthor,
  onShowToast,
}: {
  lang: UILang;
  searchInputRef: RefObject<HTMLInputElement | null>;
  domain: DomainFilter;
  query: string;
  archiveMode: boolean;
  recentStatus: "loading" | "ready" | "error";
  archiveQuery: string;
  archiveStatus: "idle" | "loading" | "ready" | "error";
  category: string;
  sort: PaperSort;
  page: number;
  limit: number;
  totalPages: number;
  lastPaperTotal: number | null;
  papers: PaperItem[];
  categories: CategoryStat[];
  authors: AuthorItem[];
  translations: Map<string, TranslateResponse>;
  onQueryChange: (val: string) => void;
  onArchiveModeChange: (enabled: boolean) => void;
  onArchiveSubmit: () => void;
  onClearSearch: () => void;
  onCategoryChange: (cat: string) => void;
  onSortChange: (s: PaperSort) => void;
  onClearDomain: () => void;
  onPageChange: (p: number) => void;
  onOpenPaper: (paper: PaperItem) => void;
  onCopyCite: (paper: PaperItem) => void;
  onSearchAuthor: (author: string) => void;
  onShowToast: (msg: string) => void;
}) {
  const dict = I18N[lang];
  const isId = lang === "id";

  const [jumpInput, setJumpInput] = useState("");
  const [jumpInvalid, setJumpInvalid] = useState(false);

  // Compact numbered page pills
  const pageSet = new Set([1, totalPages, page, page - 1, page + 1]);
  const sortedPages = Array.from(pageSet)
    .filter((p) => p >= 1 && p <= totalPages)
    .sort((a, b) => a - b);

  const activeTags: { label: string; clear: () => void }[] = [];
  if (domain !== "all") {
    activeTags.push({
      label: `${dict.catalog.filterField}: ${domainLabel(domain, lang)}`,
      clear: onClearDomain,
    });
  }
  const activeQuery = archiveMode ? archiveQuery : query;
  if (activeQuery) {
    activeTags.push({
      label: `${dict.catalog.filterQuery}: "${activeQuery}"`,
      clear: onClearSearch,
    });
  }
  if (category) {
    activeTags.push({
      label: `${dict.catalog.filterSubfield}: ${category}`,
      clear: () => onCategoryChange(""),
    });
  }

  const handleJumpSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const parsed = Number.parseInt(jumpInput, 10);
    if (!Number.isInteger(parsed) || parsed < 1 || parsed > totalPages) {
      setJumpInvalid(false);
      requestAnimationFrame(() => setJumpInvalid(true));
      onShowToast(
        formatMessage(dict.pagination.invalidRange, { max: formatNumber(totalPages, lang) })
      );
      return;
    }
    setJumpInvalid(false);
    setJumpInput("");
    if (parsed !== page) {
      onPageChange(parsed);
      onShowToast(formatMessage(dict.pagination.jumped, { page: formatNumber(parsed, lang) }));
    }
  };

  const totalCount = lastPaperTotal ?? papers.length;

  return (
    <section id="catalog" className="bg-mineral py-[clamp(48px,6vw,86px)]">
      <div className="mx-auto w-full max-w-[1320px] px-[clamp(16px,3vw,40px)]">
        {/* Header */}
        <div className="mb-7 flex flex-wrap items-end justify-between gap-4">
          <div>
            <h2 className="m-0 font-heading text-[clamp(2.25rem,1.6rem+2.6vw,3.8rem)] leading-[1.1] font-normal tracking-[-0.025em] text-balance text-[#152922]">
              {dict.catalog.title}
            </h2>
            <p className="mt-2.5 mb-0 max-w-[60ch] text-[15px] text-pretty text-[#344b42]">
              {dict.catalog.subtitle}
            </p>
          </div>
          <div className="tabular rounded-md border border-[#152922]/10 bg-white px-4 py-2 font-mono text-[12px] font-semibold text-[#152922] shadow-[var(--shadow-sm)]">
            {(archiveMode ? archiveStatus === "ready" : recentStatus === "ready") && (
              <>{formatNumber(totalCount, lang)} {dict.common.papersUnit}</>
            )}
          </div>
        </div>

        <div role="group" aria-label={dict.catalog.source} className="mb-3 inline-flex w-full gap-1 rounded-lg bg-mineral-subtle p-1 sm:w-auto">
          {[false, true].map((enabled) => (
            <button
              key={String(enabled)}
              type="button"
              aria-pressed={archiveMode === enabled}
              onClick={() => {
                if (archiveMode !== enabled) onArchiveModeChange(enabled);
              }}
              className="min-h-11 flex-1 cursor-pointer rounded-lg px-3.5 text-sm font-semibold text-[#344b42] hover:bg-[#196449]/10 aria-pressed:bg-white aria-pressed:text-accent aria-pressed:shadow-xs"
            >
              {enabled ? dict.catalog.archive : dict.catalog.recent}
            </button>
          ))}
        </div>

        {/* Search & Filter Toolbar */}
        <div className="mb-4 grid grid-cols-[repeat(2,minmax(0,1fr))] items-end gap-2 rounded-xl border border-ink/12 bg-white p-2.5 sm:gap-3 lg:grid-cols-[minmax(0,1fr)_minmax(0,15rem)_minmax(0,11rem)]">
          <form
            onSubmit={(event) => {
              event.preventDefault();
              if (archiveMode && archiveStatus !== "loading" && /[\p{L}\p{N}]/u.test(query)) onArchiveSubmit();
            }}
            className="relative col-span-2 flex h-12 min-w-0 items-center rounded-lg border border-ink/15 bg-mineral px-3 focus-within:border-accent focus-within:ring-1 focus-within:ring-accent lg:col-span-1"
          >
            <svg
              viewBox="0 0 20 20"
              fill="none"
              className="mr-2.5 h-4 w-4 shrink-0 text-[#4c6259]"
              aria-hidden="true"
            >
              <circle cx="9" cy="9" r="5.5" stroke="currentColor" strokeWidth="1.6" />
              <path d="M13.5 13.5L17 17" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
            </svg>
            <input
              ref={searchInputRef}
              type="search"
              value={query}
              maxLength={archiveMode ? 200 : undefined}
              onChange={(e) => onQueryChange(e.target.value)}
              placeholder={dict.catalog.searchPlaceholder}
              autoComplete="off"
              aria-label={dict.a11y.searchInput}
              className="min-w-0 w-full border-none bg-transparent text-[16px] sm:text-[14px] text-[#152922] placeholder:text-[#4c6259] focus:outline-none!"
            />
            {query && (
              <button
                type="button"
                onClick={() => {
                  onClearSearch();
                  searchInputRef.current?.focus();
                }}
                aria-label={dict.a11y.clearSearch}
                className="ml-2 inline-flex h-6 w-6 shrink-0 cursor-pointer items-center justify-center rounded-md bg-[#f1f4ee] text-[15px] text-[#344b42] hover:bg-[#152922] hover:text-white"
              >
                ×
              </button>
            )}
            {archiveMode && (
              <button
                type="submit"
                disabled={archiveStatus === "loading" || !/[\p{L}\p{N}]/u.test(query)}
                className="ml-2 shrink-0 cursor-pointer rounded-md bg-[#196449] px-3 py-1.5 text-[13px] font-semibold text-white disabled:cursor-not-allowed disabled:opacity-50"
              >
                {dict.catalog.search}
              </button>
            )}
          </form>

          <label className="grid min-w-0 gap-1 text-xs font-semibold text-ink-secondary">
            <span className="px-0.5">{dict.catalog.filterSubfield}</span>
            <select
              value={category}
              onChange={(e) => onCategoryChange(e.target.value)}
              aria-label={dict.a11y.categorySelect}
              className="h-11 w-full min-w-0 cursor-pointer truncate rounded-md border border-ink/15 bg-mineral px-2 text-base font-medium text-ink hover:border-accent/50 sm:px-3 sm:text-sm"
            >
              <option value="">{dict.catalog.allCategories}</option>
              {getSubcategoriesByDomain(domain).map((sub) => {
                const found = categories.find((c) => c.primary_category === sub.code);
                const label = lang === "id" ? sub.nameId : sub.nameEn;
                return (
                  <option key={sub.code} value={sub.code}>
                    {label} ({sub.code})
                    {found && !archiveMode ? ` (${formatNumber(found.paper_count, lang)})` : ""}
                  </option>
                );
              })}
            </select>
          </label>
          <label className="grid min-w-0 gap-1 text-xs font-semibold text-ink-secondary">
            <span className="px-0.5">{lang === "id" ? "Urutkan" : "Sort by"}</span>
            <select
              value={sort}
              onChange={(e) => onSortChange(e.target.value as PaperSort)}
              aria-label={dict.a11y.sortSelect}
              className="h-11 w-full min-w-0 cursor-pointer truncate rounded-md border border-ink/15 bg-mineral px-2 text-base font-medium text-ink hover:border-accent/50 sm:px-3 sm:text-sm"
            >
              <option value="relevance">{dict.catalog.sortRelevance}</option>
              <option value="newest">{dict.catalog.sortNewest}</option>
            </select>
          </label>
        </div>

        {/* Active Filter Pills */}
        {activeTags.length > 0 && (
          <div className="mb-5 flex flex-wrap gap-2">
            {activeTags.map((tag) => (
              <span
                key={tag.label}
                className="inline-flex items-center gap-2 rounded-md border border-[#152922]/15 bg-white px-3 py-1 font-mono text-[11.5px] font-medium text-[#152922]"
              >
                <span>{tag.label}</span>
                <button
                  type="button"
                  onClick={tag.clear}
                  aria-label={`Remove ${tag.label}`}
                  className="inline-flex h-4 w-4 cursor-pointer items-center justify-center rounded-md bg-[#f1f4ee] text-[12px] text-[#344b42] hover:bg-[#152922] hover:text-white"
                >
                  ×
                </button>
              </span>
            ))}
          </div>
        )}

        {/* Catalog Feed + Contributors Rail */}
        <div className="grid grid-cols-[minmax(0,1fr)] items-start gap-7 lg:grid-cols-[minmax(0,1fr)_300px]">
          <div>
            <div className="flex flex-col gap-0 divide-y divide-ink/15 overflow-hidden rounded-lg border border-ink/15 bg-white" aria-live="polite">
              {!papers.length ? (
                <div className="rounded-[8px] border border-dashed border-[#152922]/18 bg-white/70 p-10 text-center text-[14.5px] text-[#4c6259]">
                  {archiveMode && archiveStatus === "idle" ? dict.catalog.archivePrompt :
                    archiveMode && archiveStatus === "loading" ? dict.catalog.loading :
                    archiveMode && archiveStatus === "error" ? dict.catalog.archiveError :
                    !archiveMode && recentStatus === "loading" ? dict.catalog.loading :
                    !archiveMode && recentStatus === "error" ? dict.catalog.recentError :
                    dict.catalog.empty}
                </div>
              ) : (
                papers.map((p, idx) => {
                  const num = String((page - 1) * limit + idx + 1).padStart(2, "0");
                  const authorsPreview =
                    p.authors.length > 4
                      ? `${p.authors.slice(0, 4).join(", ")} +${p.authors.length - 4}`
                      : p.authors.join(", ");
                  const tr = isId ? translations.get(`${p.arxiv_id}::id`) : undefined;

                  const displayTitle = tr ? tr.title : p.title;
                  const subfield = getSubcategoriesByDomain(p.domain).find((item) => item.code === p.primary_category);
                  const subfieldName = subfield ? (isId ? subfield.nameId : subfield.nameEn) : p.primary_category;
                  const dir = tr?.rtl ? "rtl" : undefined;

                  return (
                    <article
                      key={p.arxiv_id}
                      className="grid min-w-0 grid-cols-1 gap-3 bg-white p-4 transition-colors hover:bg-mineral/70 md:grid-cols-[42px_minmax(0,1fr)] md:p-6"
                    >
                      <div className="tabular font-mono text-[13px] font-semibold text-[#4c6259]">
                        {num}
                      </div>

                      <div className="min-w-0">
                        <h3 className="m-0 font-heading text-[1.35rem] leading-[1.28] font-medium text-[#152922]">
                          <button
                            type="button"
                            onClick={() => onOpenPaper(p)}
                            className="cursor-pointer border-none bg-transparent p-0 text-left font-inherit text-inherit transition-colors hover:text-[#196449]"
                          >
                            <MathText text={displayTitle} dir={dir} />
                          </button>
                        </h3>

                        <div className="mt-1.5 flex flex-wrap items-center gap-x-2 gap-y-1 text-[13px] text-ink-muted">
                          <span>{authorsPreview}</span>
                          <span>{formatDate(p.published_at, lang)}</span>
                          {tr && (
                            <span className="rounded-md bg-[#196449]/10 px-2.5 py-0.5 font-semibold text-[#196449]">
                              {dict.catalog.translatedBadge} · ID
                            </span>
                          )}
                        </div>

                        {tr ? (
                          <MathText
                            as="p"
                            dir={dir}
                            text={
                              tr.abstract.length > 310
                                ? `${tr.abstract.slice(0, 310)}...`
                                : tr.abstract
                            }
                            className="mt-3 mb-4 text-[14.5px] leading-[1.68] text-[#344b42]"
                          />
                        ) : (
                          <MathText
                            as="p"
                            highlightedSnippet={p.snippet}
                            className="mt-3 mb-4 text-[14.5px] leading-[1.68] text-[#344b42]"
                          />
                        )}

                        <div className="flex flex-col gap-3 border-t border-ink/12 pt-3 sm:flex-row sm:items-center sm:justify-between">
                          <div className="min-w-0 border-l-[3px] pl-3" style={{ borderColor: DOMAIN_COLORS[p.domain] }}>
                            <p className="text-sm leading-tight font-semibold text-ink [overflow-wrap:anywhere]">
                              {subfieldName || domainLabel(p.domain, lang)}
                            </p>
                            {subfieldName && (
                              <p className="mt-1 text-xs leading-tight text-ink-muted">{domainLabel(p.domain, lang)}</p>
                            )}
                          </div>
                          <div className="flex shrink-0 flex-wrap items-center gap-2 sm:justify-end">
                            <button
                              type="button"
                              onClick={() => onOpenPaper(p)}
                              className="cursor-pointer rounded-md border border-[#152922] bg-[#152922] px-3.5 py-1.5 text-[12px] font-semibold text-white transition-colors hover:border-[#196449] hover:bg-[#196449]"
                            >
                              {dict.catalog.openReader}
                            </button>
                            <a
                              href={p.pdf_url}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="rounded-md border border-[#152922]/15 bg-white px-3.5 py-1.5 text-[12px] font-semibold text-[#152922] no-underline transition-colors hover:border-[#152922] hover:bg-[#f1f4ee]"
                            >
                              PDF ↗
                            </a>
                            <button
                              type="button"
                              onClick={() => onCopyCite(p)}
                              className="cursor-pointer rounded-md border border-[#152922]/15 bg-white px-3.5 py-1.5 text-[12px] font-semibold text-[#152922] transition-colors hover:border-[#152922] hover:bg-[#f1f4ee]"
                            >
                              {dict.catalog.copyCite}
                            </button>
                          </div>
                        </div>
                      </div>
                    </article>
                  );
                })
              )}
            </div>

            {/* Pagination Bar with Direct Jump Input */}
            {(totalPages > 1 && (archiveMode ? archiveStatus === "ready" : recentStatus === "ready")) && <nav
              className="mt-6 flex flex-col items-stretch justify-between gap-4 rounded-[8px] border border-[#152922]/10 bg-white p-4 shadow-[var(--shadow-sm)] sm:flex-row sm:items-center"
              aria-label={dict.a11y.pagination}
            >
              <div className="flex flex-wrap items-center justify-between gap-2 sm:justify-start">
                <button
                  type="button"
                  disabled={page <= 1}
                  onClick={() => onPageChange(page - 1)}
                  className="inline-flex h-9 cursor-pointer items-center gap-1.5 rounded-md border border-[#152922]/14 bg-white px-3.5 text-[12.5px] font-semibold text-[#152922] transition-colors hover:border-[#152922] disabled:cursor-not-allowed disabled:opacity-40"
                >
                  <svg viewBox="0 0 20 20" fill="none" className="h-3.5 w-3.5" aria-hidden="true">
                    <path
                      d="M12.5 5l-5 5 5 5"
                      stroke="currentColor"
                      strokeWidth="1.6"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                  </svg>
                  <span>{dict.pagination.prev}</span>
                </button>

                <div className="flex items-center gap-1" aria-label="Page numbers">
                  {sortedPages.map((p, idx) => {
                    const prev = idx > 0 ? sortedPages[idx - 1] : 0;
                    return (
                      <span key={p} className="inline-flex items-center gap-1">
                        {prev > 0 && p - prev > 1 && (
                          <span className="px-1 font-mono text-[12px] text-[#4c6259]" aria-hidden="true">
                            …
                          </span>
                        )}
                        <button
                          type="button"
                          onClick={() => {
                            if (p !== page) onPageChange(p);
                          }}
                          aria-current={p === page ? "page" : undefined}
                          className={`tabular inline-flex h-9 min-w-9 cursor-pointer items-center justify-center rounded-md border px-2.5 font-mono text-[12px] font-semibold transition-colors ${
                            p === page
                              ? "border-[#152922] bg-[#152922] text-white"
                              : "border-[#152922]/10 bg-[#f1f4ee] text-[#344b42] hover:border-[#152922]/30"
                          }`}
                        >
                          {formatNumber(p, lang)}
                        </button>
                      </span>
                    );
                  })}
                </div>

                <button
                  type="button"
                  disabled={page >= totalPages}
                  onClick={() => onPageChange(page + 1)}
                  className="inline-flex h-9 cursor-pointer items-center gap-1.5 rounded-md border border-[#152922]/14 bg-white px-3.5 text-[12.5px] font-semibold text-[#152922] transition-colors hover:border-[#152922] disabled:cursor-not-allowed disabled:opacity-40"
                >
                  <span>{dict.pagination.next}</span>
                  <svg viewBox="0 0 20 20" fill="none" className="h-3.5 w-3.5" aria-hidden="true">
                    <path
                      d="M7.5 5l5 5-5 5"
                      stroke="currentColor"
                      strokeWidth="1.6"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                  </svg>
                </button>
              </div>

              <form
                onSubmit={handleJumpSubmit}
                noValidate
                className="flex items-center justify-center gap-2 border-t border-[#152922]/10 pt-3 sm:border-t-0 sm:pt-0"
              >
                <label htmlFor="pageJumpInput" className="font-mono text-[11.5px] text-[#4c6259]">
                  {dict.pagination.jumpLabel}
                </label>
                <div
                  className={`inline-flex items-center gap-1.5 rounded-md border bg-[#f1f4ee] px-3 py-1 ${
                    jumpInvalid ? "animate-shake border-[#b91c1c]" : "border-[#152922]/14"
                  }`}
                >
                  <input
                    id="pageJumpInput"
                    type="number"
                    min={1}
                    max={totalPages}
                    inputMode="numeric"
                    value={jumpInput}
                    onChange={(e) => {
                      setJumpInput(e.target.value);
                      setJumpInvalid(false);
                    }}
                    placeholder={String(page)}
                    aria-label="Page number"
                    className="tabular w-11 border-none bg-transparent text-center font-mono text-[12.5px] font-semibold text-[#152922] focus:outline-none"
                  />
                  <span className="tabular font-mono text-[11.5px] text-[#4c6259]">
                    / {formatNumber(totalPages, lang)}
                  </span>
                </div>
                <button
                  type="submit"
                  className="h-8 cursor-pointer rounded-md border border-[#152922] bg-[#152922] px-3.5 font-mono text-[11.5px] font-semibold text-white transition-colors hover:border-[#196449] hover:bg-[#196449]"
                >
                  {dict.pagination.go}
                </button>
              </form>
            </nav>}
          </div>

          {/* Sticky Contributors & Quick Guide Rail */}
          <aside id="authors" className="min-w-0 flex flex-col gap-4 lg:sticky lg:top-24">
            <div className="rounded-[8px] border border-[#152922]/10 bg-white p-5 shadow-[var(--shadow-sm)]">
              <div className="mb-3.5">
                <h3 className="m-0 font-heading text-[1.3rem] font-normal text-[#152922]">
                  {dict.authors.title}
                </h3>
              </div>

              <ol className="m-0 flex list-none flex-col gap-1.5 p-0">
                {!authors.length ? (
                  <li className="py-4 text-center text-sm text-[#4c6259]">{dict.authors.empty}</li>
                ) : (
                  authors.map((a, idx) => (
                    <li
                      key={a.author_name}
                      role="button"
                      tabIndex={0}
                      onClick={() => onSearchAuthor(a.author_name)}
                      onKeyDown={(e) => {
                        if (e.key === "Enter" || e.key === " ") {
                          e.preventDefault();
                          onSearchAuthor(a.author_name);
                        }
                      }}
                      className="flex cursor-pointer items-center justify-between gap-2 rounded-xl border border-transparent px-2.5 py-2 text-[13px] transition-colors hover:border-[#152922]/10 hover:bg-[#f1f4ee]"
                    >
                      <span className="flex min-w-0 items-center gap-2.5">
                        <span className="tabular font-mono text-[11px] font-semibold text-[#4c6259]">
                          {String(idx + 1).padStart(2, "0")}
                        </span>
                        <span className="truncate font-medium text-[#152922]">
                          {a.author_name}
                        </span>
                      </span>
                      <span className="tabular shrink-0 font-mono text-[11px] text-[#4c6259]">
                        {formatNumber(a.paper_count, lang)} {dict.common.papersUnit}
                      </span>
                    </li>
                  ))
                )}
              </ol>
            </div>

          </aside>
        </div>
      </div>
    </section>
  );
}
