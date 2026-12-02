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
import { DomainPill, MathText } from "./BrandMark";

export function CatalogSection({
  lang,
  searchInputRef,
  domain,
  query,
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
  isTranslatingBatch,
  onQueryChange,
  onClearSearch,
  onCategoryChange,
  onSortChange,
  onClearDomain,
  onToggleLang,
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
  isTranslatingBatch: boolean;
  onQueryChange: (val: string) => void;
  onClearSearch: () => void;
  onCategoryChange: (cat: string) => void;
  onSortChange: (s: PaperSort) => void;
  onClearDomain: () => void;
  onToggleLang: () => void;
  onPageChange: (p: number) => void;
  onOpenPaper: (paper: PaperItem) => void;
  onCopyCite: (paper: PaperItem) => void;
  onSearchAuthor: (author: string) => void;
  onShowToast: (msg: string) => void;
}) {
  const dict = I18N[lang];
  const isId = lang === "id";

  const [expandedIds, setExpandedIds] = useState<Set<string>>(() => new Set());
  const [jumpInput, setJumpInput] = useState("");
  const [jumpInvalid, setJumpInvalid] = useState(false);

  const toggleExpand = (arxivId: string) => {
    setExpandedIds((prev) => {
      const next = new Set(prev);
      if (next.has(arxivId)) next.delete(arxivId);
      else next.add(arxivId);
      return next;
    });
  };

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
  if (query) {
    activeTags.push({
      label: `${dict.catalog.filterQuery}: "${query}"`,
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
    <section id="catalog" className="py-[clamp(64px,8vw,108px)]">
      <div className="mx-auto w-full max-w-[1320px] px-[clamp(16px,3vw,40px)]">
        {/* Header */}
        <div className="mb-7 flex flex-wrap items-end justify-between gap-4">
          <div>
            <span className="mb-2 inline-block font-mono text-[11px] font-semibold tracking-[0.12em] text-[#1f4be6] uppercase">
              {dict.catalog.kicker}
            </span>
            <h2 className="m-0 font-serif text-[clamp(1.9rem,1.2rem+2vw,3rem)] leading-[1.1] font-normal tracking-[-0.025em] text-balance text-[#11161a]">
              {dict.catalog.titlePrefix}
              <em className="text-[#1f4be6] italic">{dict.catalog.titleAccent}</em>
            </h2>
            <p className="mt-2.5 mb-0 max-w-[60ch] text-[15px] text-pretty text-[#3f4b54]">
              {dict.catalog.subtitle}
            </p>
          </div>
          <div className="tabular rounded-full border border-[#11161a]/10 bg-white px-4 py-2 font-mono text-[12px] font-semibold text-[#11161a] shadow-[var(--shadow-sm)]">
            {formatNumber(totalCount, lang)} {dict.common.papersUnit}
          </div>
        </div>

        {/* Search & Filter Toolbar */}
        <div className="mb-4 grid grid-cols-1 gap-2.5 md:grid-cols-2 lg:grid-cols-[minmax(0,1fr)_auto_auto_auto]">
          <div className="relative flex h-11 items-center rounded-full border border-[#11161a]/14 bg-white px-4 shadow-[var(--shadow-sm)] focus-within:border-[#1f4be6] md:col-span-2 lg:col-span-1">
            <svg
              viewBox="0 0 20 20"
              fill="none"
              className="mr-2.5 h-4 w-4 shrink-0 text-[#5a6670]"
              aria-hidden="true"
            >
              <circle cx="9" cy="9" r="5.5" stroke="currentColor" strokeWidth="1.6" />
              <path d="M13.5 13.5L17 17" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
            </svg>
            <input
              ref={searchInputRef}
              type="search"
              value={query}
              onChange={(e) => onQueryChange(e.target.value)}
              placeholder={dict.catalog.searchPlaceholder}
              autoComplete="off"
              aria-label={dict.a11y.searchInput}
              className="w-full border-none bg-transparent text-[14px] text-[#11161a] placeholder:text-[#5a6670] focus:outline-none"
            />
            {query && (
              <button
                type="button"
                onClick={() => {
                  onClearSearch();
                  searchInputRef.current?.focus();
                }}
                aria-label={dict.a11y.clearSearch}
                className="ml-2 inline-flex h-6 w-6 shrink-0 cursor-pointer items-center justify-center rounded-full bg-[#f4f5f1] text-[15px] text-[#3f4b54] hover:bg-[#11161a] hover:text-white"
              >
                ×
              </button>
            )}
          </div>

          <select
            value={category}
            onChange={(e) => onCategoryChange(e.target.value)}
            aria-label={dict.a11y.categorySelect}
            className="h-11 cursor-pointer rounded-full border border-[#11161a]/14 bg-white px-4 text-[13.5px] font-medium text-[#11161a] shadow-[var(--shadow-sm)]"
          >
            <option value="">{dict.catalog.allCategories}</option>
            {getSubcategoriesByDomain(domain).map((sub) => {
              const found = categories.find((c) => c.primary_category === sub.code);
              const label = lang === "id" ? sub.nameId : sub.nameEn;
              return (
                <option key={sub.code} value={sub.code}>
                  {sub.code} — {label}
                  {found ? ` (${formatNumber(found.paper_count, lang)})` : ""}
                </option>
              );
            })}
          </select>

          <select
            value={sort}
            onChange={(e) => onSortChange(e.target.value as PaperSort)}
            aria-label={dict.a11y.sortSelect}
            className="h-11 cursor-pointer rounded-full border border-[#11161a]/14 bg-white px-4 text-[13.5px] font-medium text-[#11161a] shadow-[var(--shadow-sm)]"
          >
            <option value="relevance">{dict.catalog.sortRelevance}</option>
            <option value="newest">{dict.catalog.sortNewest}</option>
          </select>

          <button
            type="button"
            onClick={onToggleLang}
            className="inline-flex h-11 cursor-pointer items-center justify-center gap-2 rounded-full border border-[#1f4be6]/25 bg-[#1f4be6]/10 px-4 text-[13px] font-semibold text-[#1f4be6] transition-all hover:border-[#1f4be6] hover:bg-[#1f4be6] hover:text-white md:col-span-2 lg:col-span-1"
          >
            <svg viewBox="0 0 20 20" fill="none" className="h-4 w-4 shrink-0" aria-hidden="true">
              <path
                d="M3 5h9M7.5 3v2M5 5c.6 3 2.5 5.6 5.5 7.2M10.5 5c-.7 2.8-2.6 5.3-5.5 7.2M11.5 17l2.8-7 2.8 7M12.3 14.8h4"
                stroke="currentColor"
                strokeWidth="1.5"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
            <span>
              {isTranslatingBatch
                ? dict.catalog.translatingBtn
                : isId
                ? dict.catalog.restoreBtn
                : dict.catalog.translateBtn}
            </span>
          </button>
        </div>

        {/* Active Filter Pills */}
        {activeTags.length > 0 && (
          <div className="mb-5 flex flex-wrap gap-2">
            {activeTags.map((tag) => (
              <span
                key={tag.label}
                className="inline-flex items-center gap-2 rounded-full border border-[#11161a]/15 bg-white px-3 py-1 font-mono text-[11.5px] font-medium text-[#11161a]"
              >
                <span>{tag.label}</span>
                <button
                  type="button"
                  onClick={tag.clear}
                  aria-label={`Remove ${tag.label}`}
                  className="inline-flex h-4 w-4 cursor-pointer items-center justify-center rounded-full bg-[#f4f5f1] text-[12px] text-[#3f4b54] hover:bg-[#11161a] hover:text-white"
                >
                  ×
                </button>
              </span>
            ))}
          </div>
        )}

        {/* Catalog Feed + Contributors Rail */}
        <div className="grid grid-cols-1 items-start gap-7 lg:grid-cols-[minmax(0,1fr)_320px]">
          <div>
            <div className="flex flex-col gap-3.5" aria-live="polite">
              {!papers.length ? (
                <div className="rounded-[22px] border border-dashed border-[#11161a]/18 bg-white/70 p-10 text-center text-[14.5px] text-[#5a6670]">
                  {dict.catalog.empty}
                </div>
              ) : (
                papers.map((p, idx) => {
                  const num = String((page - 1) * limit + idx + 1).padStart(2, "0");
                  const authorsPreview =
                    p.authors.length > 4
                      ? `${p.authors.slice(0, 4).join(", ")} +${p.authors.length - 4}`
                      : p.authors.join(", ");
                  const tr = isId ? translations.get(`${p.arxiv_id}::id`) : undefined;
                  const isExpanded = expandedIds.has(p.arxiv_id);

                  const displayTitle = tr ? tr.title : p.title;
                  const dir = tr?.rtl ? "rtl" : undefined;

                  return (
                    <article
                      key={p.arxiv_id}
                      className="grid grid-cols-1 gap-3 rounded-[22px] border border-[#11161a]/10 bg-white p-5 shadow-[var(--shadow-sm)] transition-all duration-200 hover:border-[#11161a]/22 hover:shadow-[var(--shadow-md)] md:grid-cols-[42px_1fr] md:p-6"
                    >
                      <div className="tabular font-mono text-[13px] font-semibold text-[#5a6670]">
                        {num}
                      </div>

                      <div className="min-w-0">
                        <div className="mb-2 flex flex-wrap items-center gap-2 font-mono text-[11px] text-[#5a6670]">
                          <DomainPill domain={p.domain} lang={lang} />
                          <span className="rounded-full border border-[#11161a]/10 bg-[#f4f5f1] px-2.5 py-0.5 font-semibold text-[#3f4b54]">
                            {p.primary_category}
                          </span>
                          <span>{formatDate(p.published_at, lang)}</span>
                          {tr && (
                            <span className="rounded-full bg-[#1f4be6]/10 px-2.5 py-0.5 font-semibold text-[#1f4be6]">
                              {dict.catalog.translatedBadge} · ID
                            </span>
                          )}
                        </div>

                        <h3 className="m-0 font-serif text-[1.35rem] leading-[1.28] font-medium text-[#11161a]">
                          <button
                            type="button"
                            onClick={() => onOpenPaper(p)}
                            className="cursor-pointer border-none bg-transparent p-0 text-left font-inherit text-inherit transition-colors hover:text-[#1f4be6]"
                          >
                            <MathText text={displayTitle} dir={dir} />
                          </button>
                        </h3>

                        <div className="mt-1.5 text-[13px] text-[#5a6670]">{authorsPreview}</div>

                        {tr ? (
                          <MathText
                            as="p"
                            dir={dir}
                            text={
                              !isExpanded && tr.abstract.length > 310
                                ? `${tr.abstract.slice(0, 310)}...`
                                : tr.abstract
                            }
                            className="mt-3 mb-4 text-[14.5px] leading-[1.68] text-[#3f4b54]"
                          />
                        ) : isExpanded ? (
                          <MathText
                            as="p"
                            text={p.abstract}
                            className="mt-3 mb-4 text-[14.5px] leading-[1.68] text-[#3f4b54]"
                          />
                        ) : (
                          <MathText
                            as="p"
                            highlightedSnippet={p.snippet}
                            className="mt-3 mb-4 text-[14.5px] leading-[1.68] text-[#3f4b54]"
                          />
                        )}

                        <div className="flex flex-wrap items-center gap-2">
                          <button
                            type="button"
                            onClick={() => onOpenPaper(p)}
                            className="cursor-pointer rounded-full border border-[#11161a] bg-[#11161a] px-3.5 py-1.5 text-[12px] font-semibold text-white transition-colors hover:border-[#1f4be6] hover:bg-[#1f4be6]"
                          >
                            {dict.catalog.openReader}
                          </button>
                          <a
                            href={p.pdf_url}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="rounded-full border border-[#11161a]/15 bg-white px-3.5 py-1.5 text-[12px] font-semibold text-[#11161a] no-underline transition-colors hover:border-[#11161a] hover:bg-[#f4f5f1]"
                          >
                            PDF ↗
                          </a>
                          <button
                            type="button"
                            onClick={() => toggleExpand(p.arxiv_id)}
                            className="cursor-pointer rounded-full border border-[#11161a]/15 bg-white px-3.5 py-1.5 text-[12px] font-semibold text-[#11161a] transition-colors hover:border-[#11161a] hover:bg-[#f4f5f1]"
                          >
                            {isExpanded ? dict.catalog.compactAbstract : dict.catalog.fullAbstract}
                          </button>
                          <button
                            type="button"
                            onClick={() => onCopyCite(p)}
                            className="cursor-pointer rounded-full border border-[#11161a]/15 bg-white px-3.5 py-1.5 text-[12px] font-semibold text-[#11161a] transition-colors hover:border-[#11161a] hover:bg-[#f4f5f1]"
                          >
                            {dict.catalog.copyCite}
                          </button>
                        </div>
                      </div>
                    </article>
                  );
                })
              )}
            </div>

            {/* Pagination Bar with Direct Jump Input */}
            <nav
              className="mt-6 flex flex-col items-stretch justify-between gap-4 rounded-[22px] border border-[#11161a]/10 bg-white p-4 shadow-[var(--shadow-sm)] sm:flex-row sm:items-center"
              aria-label={dict.a11y.pagination}
            >
              <div className="flex flex-wrap items-center justify-between gap-2 sm:justify-start">
                <button
                  type="button"
                  disabled={page <= 1}
                  onClick={() => onPageChange(page - 1)}
                  className="inline-flex h-9 cursor-pointer items-center gap-1.5 rounded-full border border-[#11161a]/14 bg-white px-3.5 text-[12.5px] font-semibold text-[#11161a] transition-colors hover:border-[#11161a] disabled:cursor-not-allowed disabled:opacity-40"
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
                          <span className="px-1 font-mono text-[12px] text-[#5a6670]" aria-hidden="true">
                            …
                          </span>
                        )}
                        <button
                          type="button"
                          onClick={() => {
                            if (p !== page) onPageChange(p);
                          }}
                          aria-current={p === page ? "page" : undefined}
                          className={`tabular inline-flex h-9 min-w-9 cursor-pointer items-center justify-center rounded-full border px-2.5 font-mono text-[12px] font-semibold transition-colors ${
                            p === page
                              ? "border-[#11161a] bg-[#11161a] text-white"
                              : "border-[#11161a]/10 bg-[#f4f5f1] text-[#3f4b54] hover:border-[#11161a]/30"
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
                  className="inline-flex h-9 cursor-pointer items-center gap-1.5 rounded-full border border-[#11161a]/14 bg-white px-3.5 text-[12.5px] font-semibold text-[#11161a] transition-colors hover:border-[#11161a] disabled:cursor-not-allowed disabled:opacity-40"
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
                className="flex items-center justify-center gap-2 border-t border-[#11161a]/10 pt-3 sm:border-t-0 sm:pt-0"
              >
                <label htmlFor="pageJumpInput" className="font-mono text-[11.5px] text-[#5a6670]">
                  {dict.pagination.jumpLabel}
                </label>
                <div
                  className={`inline-flex items-center gap-1.5 rounded-full border bg-[#f4f5f1] px-3 py-1 ${
                    jumpInvalid ? "animate-shake border-[#b91c1c]" : "border-[#11161a]/14"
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
                    className="tabular w-11 border-none bg-transparent text-center font-mono text-[12.5px] font-semibold text-[#11161a] focus:outline-none"
                  />
                  <span className="tabular font-mono text-[11.5px] text-[#5a6670]">
                    / {formatNumber(totalPages, lang)}
                  </span>
                </div>
                <button
                  type="submit"
                  className="h-8 cursor-pointer rounded-full border border-[#11161a] bg-[#11161a] px-3.5 font-mono text-[11.5px] font-semibold text-white transition-colors hover:border-[#1f4be6] hover:bg-[#1f4be6]"
                >
                  {dict.pagination.go}
                </button>
              </form>
            </nav>
          </div>

          {/* Sticky Contributors & Quick Guide Rail */}
          <aside id="authors" className="flex flex-col gap-4 lg:sticky lg:top-24">
            <div className="rounded-[22px] border border-[#11161a]/10 bg-white p-5 shadow-[var(--shadow-sm)]">
              <div className="mb-3.5">
                <span className="mb-1 inline-block font-mono text-[11px] font-semibold tracking-[0.12em] text-[#1f4be6] uppercase">
                  {dict.authors.kicker}
                </span>
                <h3 className="m-0 font-serif text-[1.3rem] font-normal text-[#11161a]">
                  {dict.authors.title}
                </h3>
              </div>

              <ol className="m-0 flex list-none flex-col gap-1.5 p-0">
                {!authors.length ? (
                  <li className="py-4 text-center text-sm text-[#5a6670]">{dict.authors.empty}</li>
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
                      className="flex cursor-pointer items-center justify-between gap-2 rounded-xl border border-transparent px-2.5 py-2 text-[13px] transition-colors hover:border-[#11161a]/10 hover:bg-[#f4f5f1]"
                    >
                      <span className="flex min-w-0 items-center gap-2.5">
                        <span className="tabular font-mono text-[11px] font-semibold text-[#5a6670]">
                          {String(idx + 1).padStart(2, "0")}
                        </span>
                        <span className="truncate font-medium text-[#11161a]">
                          {a.author_name}
                        </span>
                      </span>
                      <span className="tabular shrink-0 font-mono text-[11px] text-[#5a6670]">
                        {formatNumber(a.paper_count, lang)} {dict.common.papersUnit}
                      </span>
                    </li>
                  ))
                )}
              </ol>
            </div>

            <div className="rounded-[22px] border border-[#11161a]/10 bg-white p-5 shadow-[var(--shadow-sm)]">
              <span className="mb-1 inline-block font-mono text-[11px] font-semibold tracking-[0.12em] text-[#1f4be6] uppercase">
                {dict.rail.tipsKicker}
              </span>
              <h3 className="m-0 mb-3.5 font-serif text-[1.25rem] font-normal text-[#11161a]">
                {dict.rail.tipsTitle}
              </h3>
              <ul className="m-0 flex list-none flex-col gap-2.5 p-0 text-[13px] text-[#3f4b54]">
                <li className="flex items-center gap-2.5">
                  <kbd className="inline-flex h-6 min-w-6 items-center justify-center rounded-md border border-[#11161a]/15 bg-[#f4f5f1] px-1.5 font-mono text-[11px] font-semibold text-[#11161a]">
                    /
                  </kbd>
                  <span>{dict.rail.tipSearch}</span>
                </li>
                <li className="flex items-center gap-2.5">
                  <kbd className="inline-flex h-6 min-w-6 items-center justify-center rounded-md border border-[#11161a]/15 bg-[#f4f5f1] px-1.5 font-mono text-[11px] font-semibold text-[#11161a]">
                    Esc
                  </kbd>
                  <span>{dict.rail.tipEsc}</span>
                </li>
                <li className="flex items-center gap-2.5">
                  <span className="inline-flex h-6 items-center rounded-full bg-[#1f4be6]/10 px-2 font-mono text-[10.5px] font-semibold text-[#1f4be6]">
                    EN/ID
                  </span>
                  <span>{dict.rail.tipTranslate}</span>
                </li>
              </ul>
            </div>
          </aside>
        </div>
      </div>
    </section>
  );
}
