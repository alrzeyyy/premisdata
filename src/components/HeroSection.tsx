"use client";

import { useEffect, useRef } from "react";
import { I18N, formatDate, formatNumber } from "@/lib/i18n";
import type { DomainFilter, DomainKey, KeywordItem, OverviewResponse, UILang } from "@/lib/types";
import { DomainPill } from "./BrandMark";

function FieldCanvas() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let w = 0;
    let h = 0;
    let mx = -9999;
    let my = -9999;

    const palette = ["rgba(31,75,230,0.45)", "rgba(11,122,103,0.45)", "rgba(184,97,10,0.42)"];
    const nodes: { x: number; y: number; vx: number; vy: number; r: number; color: string }[] = [];

    const seedNodes = () => {
      nodes.length = 0;
      const count = Math.min(46, Math.max(20, Math.round((w * h) / 26000)));
      for (let i = 0; i < count; i++) {
        nodes.push({
          x: Math.random() * w,
          y: Math.random() * h,
          vx: (Math.random() - 0.5) * 0.28,
          vy: (Math.random() - 0.5) * 0.28,
          r: 1.8 + Math.random() * 1.6,
          color: palette[i % palette.length],
        });
      }
    };

    const draw = () => {
      ctx.clearRect(0, 0, w, h);
      for (let i = 0; i < nodes.length; i++) {
        const a = nodes[i];
        if (!reduced) {
          a.x += a.vx;
          a.y += a.vy;
          if (a.x < 0 || a.x > w) a.vx *= -1;
          if (a.y < 0 || a.y > h) a.vy *= -1;
        }

        const md = Math.hypot(mx - a.x, my - a.y);
        if (md < 180) {
          ctx.beginPath();
          ctx.moveTo(a.x, a.y);
          ctx.lineTo(mx, my);
          ctx.strokeStyle = `rgba(31, 75, 230, ${(1 - md / 180) * 0.16})`;
          ctx.lineWidth = 1;
          ctx.stroke();
        }

        for (let j = i + 1; j < nodes.length; j++) {
          const b = nodes[j];
          const dist = Math.hypot(a.x - b.x, a.y - b.y);
          if (dist < 135) {
            ctx.beginPath();
            ctx.moveTo(a.x, a.y);
            ctx.lineTo(b.x, b.y);
            ctx.strokeStyle = `rgba(17, 22, 26, ${(1 - dist / 135) * 0.08})`;
            ctx.lineWidth = 0.85;
            ctx.stroke();
          }
        }

        ctx.beginPath();
        ctx.arc(a.x, a.y, a.r, 0, Math.PI * 2);
        ctx.fillStyle = a.color;
        ctx.fill();
      }
    };

    const resize = () => {
      const parent = canvas.parentElement;
      if (!parent) return;
      const rect = parent.getBoundingClientRect();
      w = rect.width;
      h = rect.height;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      seedNodes();
      if (reduced) draw();
    };

    const onPointerMove = (e: PointerEvent) => {
      const rect = canvas.getBoundingClientRect();
      mx = e.clientX - rect.left;
      my = e.clientY - rect.top;
    };

    resize();
    window.addEventListener("resize", resize, { passive: true });
    window.addEventListener("pointermove", onPointerMove, { passive: true });

    let rafId = 0;
    if (!reduced) {
      const loop = () => {
        if (window.scrollY < h * 1.3) draw();
        rafId = requestAnimationFrame(loop);
      };
      rafId = requestAnimationFrame(loop);
    }

    return () => {
      window.removeEventListener("resize", resize);
      window.removeEventListener("pointermove", onPointerMove);
      if (rafId) cancelAnimationFrame(rafId);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      className="pointer-events-none absolute inset-0 z-[1] h-full w-full opacity-65"
      aria-hidden="true"
    />
  );
}

export function HeroSection({
  lang,
  overview,
  activeDomain,
  tickerKeywords,
  onSelectDomain,
  onSearchTopic,
  onNavigate,
}: {
  lang: UILang;
  overview: OverviewResponse | null;
  activeDomain: DomainFilter;
  tickerKeywords: KeywordItem[];
  onSelectDomain: (domain: DomainFilter, scrollTarget?: string) => void;
  onSearchTopic: (keyword: string) => void;
  onNavigate: (hash: string) => void;
}) {
  const dict = I18N[lang];
  const byKey = Object.fromEntries((overview?.domains ?? []).map((d) => [d.key, d]));

  const windowStr =
    overview?.date_range_start && overview?.date_range_end
      ? `${formatDate(overview.date_range_start, lang)} - ${formatDate(overview.date_range_end, lang)}`
      : dict.common.loadingWindow;

  const domainCards: {
    key: DomainKey;
    pill: string;
    title: string;
    desc: string;
  }[] = [
    { key: "cs", pill: "CS", title: dict.domains.cs, desc: dict.domains.csDesc },
    { key: "math", pill: "MATH", title: dict.domains.math, desc: dict.domains.mathDesc },
    { key: "stat", pill: "STAT", title: dict.domains.stat, desc: dict.domains.statDesc },
  ];

  const tickerDouble = tickerKeywords.length ? [...tickerKeywords, ...tickerKeywords] : [];

  return (
    <>
      <section
        id="home"
        className="relative flex min-h-[100dvh] items-center overflow-hidden pt-24 pb-14 md:pt-[clamp(104px,11vw,138px)] md:pb-[clamp(56px,7vw,88px)]"
      >
        <div className="hero-ambient pointer-events-none absolute inset-0 z-0" aria-hidden="true" />
        <FieldCanvas />

        <div className="relative z-[2] mx-auto flex w-full max-w-[1320px] flex-col gap-[clamp(24px,3.2vw,38px)] px-[clamp(16px,3vw,40px)]">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <span className="inline-flex items-center gap-2 rounded-full border border-[#11161a]/10 bg-white px-3.5 py-1.5 font-mono text-[11px] font-semibold tracking-[0.06em] text-[#3f4b54] uppercase shadow-[var(--shadow-sm)]">
              <span
                className="h-[7px] w-[7px] rounded-full bg-[#0b7a67] shadow-[0_0_0_4px_rgba(11,122,103,0.16)]"
                aria-hidden="true"
              />
              <span>{dict.hero.kicker}</span>
            </span>
            <span className="tabular font-mono text-[11.5px] font-medium tracking-[0.04em] text-[#5a6670]">
              {windowStr}
            </span>
          </div>

          <div className="grid grid-cols-1 items-end gap-[clamp(24px,4vw,56px)] lg:grid-cols-[minmax(0,1.35fr)_minmax(0,0.85fr)]">
            <h1 className="m-0 font-serif text-[clamp(2.4rem,1.2rem+3.4vw,4.7rem)] leading-[1.03] font-normal tracking-[-0.03em] text-balance text-[#11161a]">
              {dict.hero.titlePrefix}
              <em className="text-[#1f4be6] italic">{dict.hero.titleAccent}</em>
              {dict.hero.titleSuffix}
            </h1>

            <div className="flex flex-col gap-5 pb-1.5">
              <p className="m-0 text-[15.5px] leading-[1.68] text-pretty text-[#3f4b54]">
                {dict.hero.desc}
              </p>
              <div className="flex flex-wrap items-center gap-2.5">
                <a
                  href="#catalog"
                  onClick={(e) => {
                    e.preventDefault();
                    onNavigate("#catalog");
                  }}
                  className="group inline-flex h-11 items-center justify-center gap-2.5 rounded-full border border-[#11161a] bg-[#11161a] px-5 text-[14px] font-semibold text-white no-underline shadow-[0_6px_18px_rgba(17,22,26,0.14)] transition-all duration-200 hover:-translate-y-0.5 hover:border-[#1f4be6] hover:bg-[#1f4be6] hover:shadow-[0_10px_24px_rgba(31,75,230,0.24)] active:scale-[0.98]"
                >
                  <span>{dict.hero.ctaCatalog}</span>
                  <svg
                    viewBox="0 0 20 20"
                    fill="none"
                    className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-[3px]"
                    aria-hidden="true"
                  >
                    <path
                      d="M4.5 10h11M10.5 5l5 5-5 5"
                      stroke="currentColor"
                      strokeWidth="1.6"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                  </svg>
                </a>
                <a
                  href="#trends"
                  onClick={(e) => {
                    e.preventDefault();
                    onNavigate("#trends");
                  }}
                  className="inline-flex h-11 items-center justify-center gap-2.5 rounded-full border border-[#11161a]/22 bg-white px-5 text-[14px] font-semibold text-[#11161a] no-underline transition-all duration-200 hover:-translate-y-0.5 hover:border-[#11161a] hover:bg-[#e9ece5] active:scale-[0.98]"
                >
                  <span>{dict.hero.ctaTrends}</span>
                </a>
              </div>
            </div>
          </div>

          {/* Asymmetric Bento Discipline Overview */}
          <div
            className="grid grid-cols-1 gap-3.5 md:grid-cols-2 lg:grid-cols-[minmax(0,1.35fr)_repeat(3,minmax(0,1fr))]"
            role="tablist"
            aria-label={dict.a11y.disciplineTabs}
          >
            {/* Summary Dark Card */}
            <article className="relative flex flex-col justify-between gap-4 rounded-[22px] border border-[#11161a] bg-[#11161a] p-[22px] text-[#f4f5f1] shadow-[var(--shadow-md)]">
              <div className="flex items-center justify-between gap-2">
                <span className="font-mono text-[11.5px] font-medium tracking-[0.04em] text-[#f4f5f1]/65">
                  {dict.hero.indexTotalLabel}
                </span>
                <span className="tabular inline-flex items-center rounded-full border border-white/15 bg-white/[0.08] px-2.5 py-1 font-mono text-[11px] font-semibold text-[#f4f5f1]">
                  {formatNumber(overview?.total_categories, lang)} {dict.common.subfieldsUnit}
                </span>
              </div>

              <div className="flex flex-wrap items-end justify-between gap-3">
                <strong className="tabular font-serif text-[clamp(2.8rem,4vw,3.8rem)] leading-[0.92] font-medium tracking-[-0.03em]">
                  {formatNumber(overview?.total_papers, lang)}
                </strong>
                <button
                  type="button"
                  onClick={() => {
                    const kw = overview?.top_topic?.keyword;
                    if (kw) onSearchTopic(kw);
                  }}
                  className="inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-white/15 bg-white/10 px-3 py-1.5 text-[12.5px] text-white transition-all duration-200 hover:-translate-y-px hover:bg-[#1f4be6]"
                >
                  <span className="font-mono text-[11.5px] text-[#f4f5f1]/70">
                    {dict.hero.topTopicPrefix}
                  </span>
                  <strong>{overview?.top_topic?.keyword ?? "..."}</strong>
                </button>
              </div>

              <p className="m-0 text-[13.5px] leading-[1.55] text-[#f4f5f1]/72">
                {dict.hero.summaryCaption}
              </p>
            </article>

            {/* 3 Discipline Cards */}
            {domainCards.map((c) => {
              const stat = byKey[c.key] ?? { count: 0, share_pct: 0 };
              const isActive = activeDomain === c.key;
              return (
                <article
                  key={c.key}
                  role="tab"
                  tabIndex={0}
                  aria-selected={isActive}
                  onClick={() => onSelectDomain(isActive ? "all" : c.key, "trends")}
                  onKeyDown={(e) => {
                    if (e.key === "Enter" || e.key === " ") {
                      e.preventDefault();
                      onSelectDomain(isActive ? "all" : c.key, "trends");
                    }
                  }}
                  className={`relative flex cursor-pointer flex-col justify-between gap-4 rounded-[22px] border p-[22px] transition-all duration-250 hover:-translate-y-1 hover:border-[#11161a] hover:shadow-[var(--shadow-md)] ${
                    isActive
                      ? "border-[#11161a] bg-[#f8f9f6] shadow-[0_0_0_2px_#11161a,var(--shadow-md)]"
                      : "border-[#11161a]/10 bg-white shadow-[var(--shadow-sm)]"
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <DomainPill domain={c.key} lang={lang} labelOverride={c.pill} withShape />
                    <span className="tabular font-mono text-[12px] font-semibold text-[#5a6670]">
                      {stat.share_pct}%
                    </span>
                  </div>
                  <h2 className="m-0 font-serif text-[1.45rem] leading-[1.15] font-normal tracking-[-0.015em] text-[#11161a]">
                    {c.title}
                  </h2>
                  <p className="m-0 text-[13.5px] leading-[1.55] text-[#3f4b54]">{c.desc}</p>
                  <div className="flex items-baseline gap-1.5 border-t border-[#11161a]/10 pt-3">
                    <strong className="tabular font-serif text-[1.75rem] leading-none font-medium text-[#11161a]">
                      {formatNumber(stat.count, lang)}
                    </strong>
                    <span className="font-mono text-[11px] text-[#5a6670]">
                      {dict.common.papersUnit}
                    </span>
                  </div>
                </article>
              );
            })}
          </div>
        </div>
      </section>

      {/* Live Topic Ticker Band */}
      <section
        className="ticker-band overflow-hidden border-y border-[#11161a]/10 bg-white py-3"
        aria-label={dict.a11y.topicTicker}
      >
        <div className="ticker-track">
          {tickerDouble.length ? (
            tickerDouble.map((it, idx) => (
              <button
                key={`${it.keyword}-${idx}`}
                type="button"
                onClick={() => onSearchTopic(it.keyword)}
                className="inline-flex cursor-pointer items-center gap-2.5 border-none bg-transparent px-4 font-mono text-[12px] font-medium text-[#3f4b54] transition-colors hover:text-[#1f4be6]"
              >
                <span>{it.keyword}</span>
                <span className="tabular rounded-full bg-[#f4f5f1] px-2 py-0.5 text-[10.5px] font-semibold text-[#5a6670]">
                  {formatNumber(it.doc_freq, lang)}
                </span>
                <span className="text-[#11161a]/25" aria-hidden="true">
                  /
                </span>
              </button>
            ))
          ) : (
            <span className="px-6 font-mono text-[12px] text-[#5a6670]">
              {dict.common.loadingTopics}
            </span>
          )}
        </div>
      </section>
    </>
  );
}
