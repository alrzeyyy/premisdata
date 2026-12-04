"use client";

import { useState } from "react";
import { ARXIV_SUBCATEGORIES } from "@/lib/arxiv-categories";
import { I18N, formatDateRange, formatNumber, getLocale } from "@/lib/i18n";
import type { DomainFilter, DomainKey, KeywordItem, OverviewResponse, UILang } from "@/lib/types";
import { DOMAIN_COLORS } from "@/lib/types";
import { PaperPreview } from "./PaperPreview";

const fields = ["cs", "math", "stat"] as const;

export function HeroSection({
  lang,
  overview,
  activeDomain,
  tickerKeywords,
  onSelectDomain,
  onSearchTopic,
}: {
  lang: UILang;
  overview: OverviewResponse | null;
  activeDomain: DomainFilter;
  tickerKeywords: KeywordItem[];
  onSelectDomain: (domain: DomainFilter, scrollTarget?: string) => void;
  onSearchTopic: (keyword: string) => void;
}) {
  const dict = I18N[lang];
  const isId = lang === "id";
  const [highlight, setHighlight] = useState<DomainKey | null>(null);
  const [preview, setPreview] = useState<DomainKey | null>(null);
  const highlightedField = preview ?? highlight;
  const total = fields.reduce((sum, field) => sum + (overview?.domains.find(({ key }) => key === field)?.count ?? 0), 0);
  const topTopic = overview?.top_topic?.keyword;
  const byKey = Object.fromEntries((overview?.domains ?? []).map((d) => [d.key, d]));

  const windowStr =
    overview?.date_range_start && overview?.date_range_end
      ? formatDateRange(overview.date_range_start, overview.date_range_end, lang)
      : dict.common.loadingWindow;

  let cumulativeCount = 0;
  const boundaries = fields.map((field) => {
    cumulativeCount += byKey[field]?.count ?? 0;
    return total ? Math.round((cumulativeCount * 100) / total) : 0;
  });
  const percent = new Intl.NumberFormat(getLocale(lang), { style: "percent", maximumFractionDigits: 1 });

  return (
    <>
      <section
        id="home"
        className="hero relative overflow-hidden pt-24 pb-8 sm:pt-28 md:pb-12"
      >
        <div className="hero-ambient pointer-events-none absolute inset-0 z-0" aria-hidden="true" />

        <div className="relative z-[2] mx-auto flex w-full max-w-[1320px] flex-col gap-[clamp(24px,3.2vw,38px)] px-[clamp(16px,3vw,40px)]">
          <div className="hero-intro grid items-center gap-6 rounded-2xl p-5 sm:p-8 md:grid-cols-[minmax(0,1.15fr)_minmax(0,1fr)] lg:gap-10 lg:p-10">
            <div className="min-w-0">
              <p className="mb-4 flex items-center gap-2 text-sm font-semibold text-[#bbebc8]">
                <span aria-hidden="true" className="size-1.5 rounded-full bg-current" />
                {dict.hero.kicker}
              </p>
              <h1 className="m-0 max-w-[16ch] font-heading text-[clamp(2.2rem,1.4rem+3.6vw,5.25rem)] leading-[0.99] font-normal tracking-[-0.055em] text-white">
                {dict.hero.titlePrefix}
                <em className="text-[#bbebc8] not-italic">{dict.hero.titleAccent}</em>
                {dict.hero.titleSuffix}
              </h1>
              <p className="mt-5 max-w-[44ch] text-pretty text-sm leading-relaxed text-[#e0eee4] sm:text-base">
                {dict.hero.desc}
              </p>
            </div>
            <PaperPreview lang={lang} />
          </div>

          <section
            aria-label={dict.hero.indexTotalLabel}
            className="grid overflow-hidden rounded-2xl border border-ink/15 bg-white lg:grid-cols-[minmax(225px,0.75fr)_minmax(0,1.7fr)]"
          >
            <div className="flex flex-col justify-center bg-ink p-5 text-white sm:p-7">
              <p className="text-sm font-medium text-white/75">{dict.hero.indexTotalLabel}</p>
              <p className="mt-2 font-heading text-[clamp(2.8rem,6vw,5rem)] leading-none tracking-[-0.06em] text-[#bbebc8] tabular-nums">
                {overview ? formatNumber(overview.total_papers, lang) : "—"}
              </p>
              <p className="mt-3 text-xs text-white/75">
                {windowStr} · {formatNumber(ARXIV_SUBCATEGORIES.length, lang)} {dict.common.subfieldsUnit}
              </p>
              {topTopic && (
                <button
                  type="button"
                  onClick={() => onSearchTopic(topTopic)}
                  className="mt-4 min-h-10 w-fit max-w-full cursor-pointer text-left text-sm text-[#bbebc8] hover:underline focus-visible:outline-white"
                >
                  {dict.hero.topTopicPrefix} <strong>{topTopic}</strong> <span aria-hidden="true">&#8599;</span>
                </button>
              )}
            </div>
            <div className="min-w-0 p-4 sm:p-6">
              <div aria-hidden="true" className="mx-auto grid max-w-52 grid-cols-10 gap-[clamp(4px,0.7vw,9px)] py-1 sm:max-w-xl sm:grid-cols-20">
                {Array.from({ length: 100 }, (_, index) => {
                  const field = fields.find((_, fieldIndex) => index < boundaries[fieldIndex]);
                  return (
                    <span
                      key={index}
                      data-field={field}
                      className={`aspect-square rounded-full transition-opacity motion-reduce:transition-none ${highlightedField && highlightedField !== field ? "opacity-20" : ""}`}
                      style={{ backgroundColor: field ? DOMAIN_COLORS[field] : "#dbe5dd" }}
                    />
                  );
                })}
              </div>
              <div className="mt-4 grid gap-1 border-t border-ink/10 pt-3 sm:grid-cols-3 sm:gap-2">
                {fields.map((field) => {
                  const stat = byKey[field];
                  return (
                    <button
                      key={field}
                      type="button"
                      aria-pressed={highlight === field}
                      onPointerEnter={(event) => {
                        if (event.pointerType === "mouse") setPreview(field);
                      }}
                      onPointerLeave={() => setPreview(null)}
                      onFocus={() => setPreview(field)}
                      onBlur={() => setPreview(null)}
                      onClick={() => {
                        setPreview(null);
                        setHighlight((current) => current === field ? null : field);
                      }}
                      className="grid min-w-0 cursor-pointer gap-1 rounded-lg px-2.5 py-2 text-left hover:bg-mineral aria-pressed:bg-mineral-subtle"
                    >
                      <span className="flex items-center gap-1.5 text-xs font-semibold text-ink">
                        <span aria-hidden="true" className="size-2 shrink-0 rounded-full" style={{ backgroundColor: DOMAIN_COLORS[field] }} />
                        {dict.domains[field]}
                      </span>
                      <span className="pl-3.5 text-xs text-ink-muted tabular-nums">
                        {overview ? formatNumber(stat?.count ?? 0, lang) : "—"} {dict.common.papersUnit}
                        {overview && ` · ${percent.format((stat?.share_pct ?? 0) / 100)}`}
                      </span>
                    </button>
                  );
                })}
              </div>
              {highlight && (
                <button type="button" onClick={() => onSelectDomain(activeDomain === highlight ? "all" : highlight, "trends")} className="mt-2 min-h-9 cursor-pointer px-2.5 text-xs font-semibold text-accent hover:underline">
                  {activeDomain === highlight
                    ? (isId ? "Lihat tren semua bidang" : "View trends for all fields")
                    : (isId ? "Lihat tren bidang ini" : "View trends for this field")} <span aria-hidden="true">&#8594;</span>
                </button>
              )}
            </div>
          </section>
        </div>
      </section>

      {/* Live Topic Ticker Band */}
      <section
        className="border-y border-ink/12 bg-white"
        aria-label={dict.a11y.topicTicker}
      >
        <div className="mx-auto flex max-w-[1320px] items-center gap-2 px-[clamp(16px,3vw,40px)] py-3">
          <span className="shrink-0 pr-2 text-sm font-semibold text-ink">{dict.a11y.topicTicker}</span>
          {tickerKeywords.length ? (
            <div className="topic-viewport scroll-strip min-w-0 flex-1 overflow-x-auto">
              <div className={tickerKeywords.length > 1 ? "topic-track" : "flex w-max"}>
                {[false, true].slice(0, tickerKeywords.length > 1 ? 2 : 1).map((copy) => (
                  <div
                    key={String(copy)}
                    aria-hidden={copy || undefined}
                    className={copy ? "topic-copy gap-2 pr-2" : "flex gap-2 pr-2"}
                  >
                    {tickerKeywords.map((it) => (
                      <button
                        key={it.keyword}
                        type="button"
                        tabIndex={copy ? -1 : undefined}
                        onMouseDown={copy ? (event) => event.preventDefault() : undefined}
                        onClick={() => onSearchTopic(it.keyword)}
                        className="inline-flex min-h-9 shrink-0 cursor-pointer items-center gap-2 rounded-lg border border-ink/10 bg-mineral px-3 text-[13px] font-medium text-ink-secondary transition-colors hover:border-accent hover:text-accent"
                      >
                        <span>{it.keyword}</span>
                        <span className="tabular rounded-md bg-[#f1f4ee] px-2 py-0.5 text-[10.5px] font-semibold text-[#4c6259]">
                          {formatNumber(it.doc_freq, lang)}
                        </span>
                      </button>
                    ))}
                  </div>
                ))}
              </div>
            </div>
          ) : (
            <span className="px-6 font-mono text-[12px] text-[#4c6259]">
              {dict.common.loadingTopics}
            </span>
          )}
        </div>
      </section>
    </>
  );
}
