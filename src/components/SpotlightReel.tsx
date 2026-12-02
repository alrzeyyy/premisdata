"use client";

import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useEffect, useRef, useState } from "react";
import { I18N, formatDate } from "@/lib/i18n";
import type { OverviewResponse, PaperItem, TranslateResponse, UILang } from "@/lib/types";
import { DomainPill, MathText } from "./BrandMark";

export function SpotlightReel({
  lang,
  papers,
  overview,
  translations,
  onOpenPaper,
  onScrollToY,
}: {
  lang: UILang;
  papers: PaperItem[];
  overview: OverviewResponse | null;
  translations: Map<string, TranslateResponse>;
  onOpenPaper: (paper: PaperItem) => void;
  onScrollToY: (y: number) => void;
}) {
  const dict = I18N[lang];
  const pinWrapRef = useRef<HTMLDivElement | null>(null);
  const viewportRef = useRef<HTMLDivElement | null>(null);
  const trackRef = useRef<HTMLDivElement | null>(null);
  const triggerRef = useRef<ScrollTrigger | null>(null);

  const [progressRatio, setProgressRatio] = useState(0);
  const totalCards = 1 + (papers.length || 1);

  useEffect(() => {
    gsap.registerPlugin(ScrollTrigger);
    const pinWrap = pinWrapRef.current;
    const viewport = viewportRef.current;
    const track = trackRef.current;
    if (!pinWrap || !viewport || !track) return;

    let ctx: gsap.Context | null = null;
    let cleanupScroll: (() => void) | null = null;

    const setup = () => {
      if (triggerRef.current) {
        triggerRef.current.kill();
        triggerRef.current = null;
      }
      ctx?.revert();
      cleanupScroll?.();
      track.style.transform = "";

      const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      const isDesktop = window.innerWidth > 820;

      if (!isDesktop || reduced) {
        const onNativeScroll = () => {
          const maxScroll = Math.max(1, viewport.scrollWidth - viewport.clientWidth);
          setProgressRatio(viewport.scrollLeft / maxScroll);
        };
        viewport.addEventListener("scroll", onNativeScroll, { passive: true });
        onNativeScroll();
        cleanupScroll = () => viewport.removeEventListener("scroll", onNativeScroll);
        return;
      }

      const getDistance = () => Math.max(0, track.scrollWidth - viewport.clientWidth);
      if (getDistance() <= 20) {
        setProgressRatio(1);
        return;
      }

      ctx = gsap.context(() => {
        const tween = gsap.to(track, {
          x: () => -getDistance(),
          ease: "none",
          scrollTrigger: {
            trigger: pinWrap,
            pin: true,
            scrub: 0.8,
            start: "top top",
            end: () => `+=${Math.max(480, getDistance() * 1.05)}`,
            invalidateOnRefresh: true,
            anticipatePin: 1,
            onUpdate: (self) => setProgressRatio(self.progress),
          },
        });
        triggerRef.current = tween.scrollTrigger ?? null;
      }, pinWrap);

      setProgressRatio(0);
    };

    const raf = requestAnimationFrame(() => {
      setup();
      ScrollTrigger.refresh();
    });

    let resizeTimer: ReturnType<typeof setTimeout> | null = null;
    const onResize = () => {
      if (resizeTimer) clearTimeout(resizeTimer);
      resizeTimer = setTimeout(() => {
        setup();
        ScrollTrigger.refresh();
      }, 220);
    };
    window.addEventListener("resize", onResize, { passive: true });

    return () => {
      cancelAnimationFrame(raf);
      if (resizeTimer) clearTimeout(resizeTimer);
      window.removeEventListener("resize", onResize);
      cleanupScroll?.();
      if (triggerRef.current) {
        triggerRef.current.kill();
        triggerRef.current = null;
      }
      ctx?.revert();
    };
  }, [papers.length]);

  const stepSlide = (direction: -1 | 1) => {
    const viewport = viewportRef.current;
    if (!viewport) return;
    if (triggerRef.current && window.innerWidth > 820) {
      const span = triggerRef.current.end - triggerRef.current.start;
      const stepPx = span / Math.max(1, totalCards - 1);
      const targetY = Math.min(
        triggerRef.current.end,
        Math.max(triggerRef.current.start, window.scrollY + direction * stepPx)
      );
      onScrollToY(targetY);
    } else {
      viewport.scrollBy({ left: direction * 340, behavior: "smooth" });
    }
  };

  const clamped = Math.min(1, Math.max(0, progressRatio));
  const activeIdx = Math.min(totalCards, Math.max(1, Math.round(clamped * (totalCards - 1)) + 1));

  const windowMeta =
    overview?.date_range_start && overview?.date_range_end
      ? `${formatDate(overview.date_range_start, lang)} - ${formatDate(overview.date_range_end, lang)}`
      : dict.common.loadingDates;

  return (
    <section id="spotlight" className="relative overflow-hidden border-b border-[#11161a]/10 bg-[#e9ece5]/55">
      <div
        ref={pinWrapRef}
        className="flex min-h-auto flex-col justify-center gap-6 py-14 md:min-h-[100dvh] md:py-20"
      >
        {/* Header */}
        <div className="mx-auto flex w-full max-w-[1320px] flex-wrap items-end justify-between gap-4 px-[clamp(16px,3vw,40px)]">
          <div>
            <span className="mb-2 inline-block font-mono text-[11px] font-semibold tracking-[0.12em] text-[#1f4be6] uppercase">
              {dict.spotlight.kicker}
            </span>
            <h2 className="m-0 font-serif text-[clamp(1.9rem,1.2rem+2vw,3rem)] leading-[1.1] font-normal tracking-[-0.025em] text-balance text-[#11161a]">
              {dict.spotlight.title}
            </h2>
          </div>

          <div className="flex items-center gap-3.5">
            <span className="hidden font-mono text-[11.5px] text-[#5a6670] sm:inline">
              {dict.spotlight.hint}
            </span>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => stepSlide(-1)}
                aria-label={dict.a11y.prevSlide}
                className="inline-flex h-10 w-10 cursor-pointer items-center justify-center rounded-full border border-[#11161a]/22 bg-white text-[#11161a] transition-all duration-200 hover:border-[#11161a] hover:bg-[#11161a] hover:text-white"
              >
                <svg viewBox="0 0 20 20" fill="none" className="h-4 w-4" aria-hidden="true">
                  <path
                    d="M12.5 5l-5 5 5 5"
                    stroke="currentColor"
                    strokeWidth="1.6"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </svg>
              </button>
              <button
                type="button"
                onClick={() => stepSlide(1)}
                aria-label={dict.a11y.nextSlide}
                className="inline-flex h-10 w-10 cursor-pointer items-center justify-center rounded-full border border-[#11161a]/22 bg-white text-[#11161a] transition-all duration-200 hover:border-[#11161a] hover:bg-[#11161a] hover:text-white"
              >
                <svg viewBox="0 0 20 20" fill="none" className="h-4 w-4" aria-hidden="true">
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
          </div>
        </div>

        {/* Horizontal Viewport */}
        <div
          ref={viewportRef}
          className="no-scrollbar w-full overflow-x-auto px-[clamp(16px,3vw,40px)] max-[820px]:snap-x max-[820px]:snap-mandatory md:overflow-hidden"
        >
          <div ref={trackRef} className="flex w-max items-stretch gap-4">
            {/* Cover Card */}
            <article className="flex min-h-[310px] w-[min(84vw,360px)] shrink-0 snap-start flex-col justify-between gap-4 rounded-[22px] border border-[#11161a] bg-[#11161a] p-6 text-[#f4f5f1] shadow-[var(--shadow-md)] md:min-h-[350px] md:w-[370px]">
              <div className="flex items-center justify-between">
                <span className="font-mono text-[11.5px] font-medium tracking-[0.04em] text-[#f4f5f1]/65">
                  {dict.spotlight.coverLabel}
                </span>
                <span className="tabular font-mono text-[12px] font-semibold text-[#f4f5f1]/50">
                  00
                </span>
              </div>
              <h3 className="m-0 font-serif text-[1.55rem] leading-[1.18] font-normal">
                {dict.spotlight.coverHeading}
              </h3>
              <p className="m-0 text-[13.5px] leading-[1.6] text-[#f4f5f1]/72">
                {dict.spotlight.coverDesc}
              </p>
              <div className="border-t border-white/15 pt-3">
                <span className="font-mono text-[11.5px] text-[#f4f5f1]/70">{windowMeta}</span>
              </div>
            </article>

            {/* Dynamic Paper Cards */}
            {!papers.length ? (
              <article className="flex min-h-[310px] w-[min(84vw,360px)] shrink-0 snap-start items-center justify-center rounded-[22px] border border-[#11161a]/10 bg-white p-6 md:min-h-[350px] md:w-[370px]">
                <p className="text-center text-sm text-[#5a6670]">{dict.spotlight.empty}</p>
              </article>
            ) : (
              papers.map((paper, idx) => {
                const tr = lang === "id" ? translations.get(`${paper.arxiv_id}::id`) : undefined;
                const displayTitle = tr ? tr.title : paper.title;
                const displayAbstract = tr ? tr.abstract : paper.abstract;
                const authors =
                  paper.authors.length > 2
                    ? `${paper.authors.slice(0, 2).join(", ")} +${paper.authors.length - 2}`
                    : paper.authors.join(", ");

                return (
                  <article
                    key={paper.arxiv_id}
                    className="flex min-h-[310px] w-[min(84vw,360px)] shrink-0 snap-start flex-col justify-between gap-4 rounded-[22px] border border-[#11161a]/10 bg-white p-6 shadow-[var(--shadow-sm)] transition-all duration-200 hover:-translate-y-1 hover:border-[#11161a]/25 hover:shadow-[var(--shadow-md)] md:min-h-[350px] md:w-[390px]"
                  >
                    <div>
                      <div className="flex items-center justify-between gap-2">
                        <DomainPill domain={paper.domain} lang={lang} />
                        <span className="tabular rounded-full border border-[#11161a]/10 bg-[#f4f5f1] px-2.5 py-0.5 font-mono text-[11px] font-semibold text-[#3f4b54]">
                          {paper.primary_category}
                        </span>
                      </div>
                      <MathText
                        as="h3"
                        text={displayTitle}
                        className="mt-3.5 mb-0 line-clamp-3 font-serif text-[1.28rem] leading-[1.26] font-medium text-[#11161a]"
                      />
                      <MathText
                        as="p"
                        text={displayAbstract}
                        className="mt-2.5 mb-0 line-clamp-4 text-[13.5px] leading-[1.6] text-[#3f4b54]"
                      />
                    </div>

                    <div className="flex items-center justify-between gap-3 border-t border-[#11161a]/10 pt-3.5">
                      <div className="min-w-0">
                        <div className="tabular font-mono text-[11px] text-[#5a6670]">
                          {String(idx + 1).padStart(2, "0")} · {formatDate(paper.published_at, lang)}
                        </div>
                        <div className="truncate text-[12.5px] font-medium text-[#11161a]">
                          {authors}
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={() => onOpenPaper(paper)}
                        className="shrink-0 cursor-pointer rounded-full border border-[#11161a] bg-[#11161a] px-3.5 py-2 text-[12px] font-semibold text-white transition-colors hover:border-[#1f4be6] hover:bg-[#1f4be6]"
                      >
                        {dict.spotlight.readCard}
                      </button>
                    </div>
                  </article>
                );
              })
            )}
          </div>
        </div>

        {/* Footer Progress */}
        <div className="mx-auto flex w-full max-w-[1320px] items-center gap-4 px-[clamp(16px,3vw,40px)]">
          <div className="h-[3px] flex-1 overflow-hidden rounded-full bg-[#11161a]/12" aria-hidden="true">
            <div
              className="h-full rounded-full bg-[#11161a] transition-[width] duration-150"
              style={{ width: `${Math.max(10, clamped * 100)}%` }}
            />
          </div>
          <span className="tabular font-mono text-[11.5px] font-medium text-[#5a6670]">
            {String(activeIdx).padStart(2, "0")} / {String(totalCards).padStart(2, "0")}
          </span>
        </div>
      </div>
    </section>
  );
}
