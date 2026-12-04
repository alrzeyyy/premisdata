"use client";

import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import Lenis from "lenis";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  getArxivRss,
  getArxivSubcategoriesRange,
  getArxivYearly,
  searchArxivArchive,
  translatePaperRequest,
  type ArxivRssResponse,
  type SubcategoriesRangeResponse,
} from "@/lib/api";
import { ARXIV_SUBCATEGORIES } from "@/lib/arxiv-categories";
import { I18N, domainLabel } from "@/lib/i18n";
import {
  DOMAIN_COLORS,
  type ArchiveSearchResponse,
  type ChartType,
  type DomainFilter,
  type DomainKey,
  type OverviewResponse,
  type PaperItem,
  type PaperSort,
  type TranslateResponse,
  type UILang,
  type WeeklyTrendsResponse,
} from "@/lib/types";
import { BrandLogo } from "./BrandMark";
import { CatalogSection } from "./CatalogSection";
import { ExitDigestModal } from "./ExitDigestModal";
import { FloatingNav, type SectionId } from "./FloatingNav";
import { HeroSection } from "./HeroSection";
import { ReaderDrawer } from "./ReaderDrawer";
import { SpotlightReel } from "./SpotlightReel";
import { TrendsSuite } from "./TrendsSuite";

const SECTIONS: SectionId[] = ["home", "spotlight", "trends", "catalog"];

export function PremisDashboard() {
  const [lang, setLang] = useState<UILang>("en");
  const [domain, setDomain] = useState<DomainFilter>("all");
  const [chartType, setChartType] = useState<ChartType>("spline");
  const [granularity, setGranularity] = useState<"year" | "month">("year");
  const [startYear, setStartYear] = useState(2021);
  const [endYear, setEndYear] = useState(2026);
  const [monthYear, setMonthYear] = useState(2026);
  const [startMonth, setStartMonth] = useState(1);
  const [endMonth, setEndMonth] = useState(12);
  const [isolatedSeries, setIsolatedSeries] = useState<string | null>(null);

  const [query, setQuery] = useState("");
  const [debouncedQuery, setDebouncedQuery] = useState("");
  const [archiveMode, setArchiveMode] = useState(false);
  const [archiveSearch, setArchiveSearch] = useState({ query: "", attempt: 0 });
  const [archiveResult, setArchiveResult] = useState<{
    key: string;
    data: ArchiveSearchResponse | null;
  } | null>(null);
  const [category, setCategory] = useState("");
  const [sort, setSort] = useState<PaperSort>("relevance");
  const [page, setPage] = useState(1);
  const limit = 10;
  const archiveParams = archiveMode && archiveSearch.query
    ? new URLSearchParams({
      q: archiveSearch.query, domain, category, sort, page: String(page),
    }).toString()
    : "";
  const archiveKey = `${archiveParams}:${archiveSearch.attempt}`;
  const currentArchive = archiveResult?.key === archiveKey && archiveParams ? archiveResult : null;

  const [rssFailed, setRssFailed] = useState(false);
  const [rssData, setRssData] = useState<ArxivRssResponse | null>(null);
  const [yearlyData, setYearlyData] = useState<WeeklyTrendsResponse | null>(null);
  const [subcategoriesRange, setSubcategoriesRange] =
    useState<SubcategoriesRangeResponse | null>(null);

  const [activePaper, setActivePaper] = useState<PaperItem | null>(null);
  const [exitOpen, setExitOpen] = useState(false);
  const [bannerMsg, setBannerMsg] = useState("");
  const [toastMsg, setToastMsg] = useState("");
  const [isTranslatingBatch, setIsTranslatingBatch] = useState(false);

  const [activeSection, setActiveSection] = useState<SectionId>("home");
  const [isScrolled, setIsScrolled] = useState(false);
  const [scrollProgress, setScrollProgress] = useState(0);

  const [translations, setTranslations] = useState<Map<string, TranslateResponse>>(() => new Map());

  const lenisRef = useRef<Lenis | null>(null);
  const searchInputRef = useRef<HTMLInputElement | null>(null);
  const toastTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const langRef = useRef<UILang>(lang);

  useEffect(() => {
    langRef.current = lang;
  }, [lang]);

  const dict = I18N[lang];

  const showToast = useCallback((msg: string) => {
    setToastMsg(msg);
    if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
    toastTimerRef.current = setTimeout(() => setToastMsg(""), 3000);
  }, []);

  const smoothScrollTo = useCallback((target: string | number | HTMLElement | null, offset = -88) => {
    if (target === null) return;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (lenisRef.current && !reduced) {
      lenisRef.current.scrollTo(target, { offset, duration: 1.1 });
      return;
    }
    if (typeof target === "number") {
      window.scrollTo({ top: target, behavior: reduced ? "auto" : "smooth" });
      return;
    }
    const el = typeof target === "string" ? document.querySelector(target) : target;
    if (!el) return;
    const top = Math.max(0, el.getBoundingClientRect().top + window.scrollY + offset);
    window.scrollTo({ top, behavior: reduced ? "auto" : "smooth" });
  }, []);

  const navigateToHash = useCallback(
    (hash: string) => {
      if (hash === "#home") smoothScrollTo(0, 0);
      else smoothScrollTo(hash, -88);
      window.history.replaceState(null, "", hash);
    },
    [smoothScrollTo]
  );

  // Restore saved UI language on client mount
  useEffect(() => {
    const saved = localStorage.getItem("premis_ui_lang");
    if (saved === "id") {
      queueMicrotask(() => setLang("id"));
    }
  }, []);

  // Sync document lang & title
  useEffect(() => {
    document.documentElement.lang = lang;
    document.title = I18N[lang].pageTitle;
  }, [lang]);

  // Lenis + ScrollTrigger + Scroll spy
  useEffect(() => {
    gsap.registerPlugin(ScrollTrigger);
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    let lenis: Lenis | null = null;
    let rafCallback: ((time: number) => void) | null = null;

    if (!reduced) {
      lenis = new Lenis({
        duration: 1.12,
        easing: (x) => Math.min(1, 1.001 - Math.pow(2, -10 * x)),
        smoothWheel: true,
        wheelMultiplier: 0.95,
        touchMultiplier: 1.3,
      });
      lenisRef.current = lenis;
      lenis.on("scroll", ScrollTrigger.update);

      rafCallback = (time: number) => {
        lenis?.raf(time * 1000);
      };
      gsap.ticker.add(rafCallback);
      gsap.ticker.lagSmoothing(0);
    }

    const updateScrollUI = () => {
      const sy = window.scrollY;
      const max = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
      setScrollProgress(Math.min(1, Math.max(0, sy / max)));
      setIsScrolled(sy > 36);

      let current: SectionId = "home";
      for (const id of SECTIONS) {
        const el = document.getElementById(id);
        if (el && el.getBoundingClientRect().top <= 220) current = id;
      }
      setActiveSection(current);
    };

    let ticking = false;
    const onScroll = () => {
      if (!ticking) {
        ticking = true;
        requestAnimationFrame(() => {
          updateScrollUI();
          ticking = false;
        });
      }
    };

    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll, { passive: true });
    updateScrollUI();

    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      if (rafCallback) gsap.ticker.remove(rafCallback);
      lenis?.destroy();
      lenisRef.current = null;
    };
  }, []);

  // Lock background scroll when modal or drawer is open
  useEffect(() => {
    const locked = Boolean(activePaper || exitOpen);
    document.body.style.overflow = locked ? "hidden" : "";
    if (lenisRef.current) {
      if (locked) lenisRef.current.stop();
      else lenisRef.current.start();
    }
    return () => {
      document.body.style.overflow = "";
    };
  }, [activePaper, exitOpen]);

  // Exit-intent trigger
  useEffect(() => {
    let armed = false;
    const timer = setTimeout(() => {
      armed = true;
    }, 3500);

    const onMouseLeave = (e: MouseEvent) => {
      if (!armed || e.clientY > 6 || document.querySelector("dialog[open]")) return;
      if (sessionStorage.getItem("premis_exit_seen") === "1") return;
      setExitOpen((prevOpen) => {
        if (prevOpen) return prevOpen;
        sessionStorage.setItem("premis_exit_seen", "1");
        return true;
      });
    };

    document.addEventListener("mouseleave", onMouseLeave);
    return () => {
      clearTimeout(timer);
      document.removeEventListener("mouseleave", onMouseLeave);
    };
  }, []);

  // Search shortcut
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (activePaper || exitOpen) return;
      const tag = document.activeElement?.tagName;
      if (e.key === "/" && tag !== "INPUT" && tag !== "TEXTAREA" && tag !== "SELECT") {
        e.preventDefault();
        smoothScrollTo("#catalog", -88);
        setTimeout(() => searchInputRef.current?.focus(), 420);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [activePaper, exitOpen, smoothScrollTo]);

  // Debounce search query
  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedQuery(query.trim());
    }, 240);
    return () => clearTimeout(timer);
  }, [query]);

  // Fetch paginated RSS catalog + aggregated stats from server cache
  useEffect(() => {
    if (archiveMode) return;
    const controller = new AbortController();
    getArxivRss({
      domain,
      category,
      q: debouncedQuery,
      sort,
      page,
      limit,
      signal: controller.signal,
    })
      .then((res) => {
        setBannerMsg("");
        setRssFailed(false);
        setRssData(res);
      })
      .catch((err: Error) => {
        if (err.name === "AbortError") return;
        setRssFailed(true);
        setBannerMsg(I18N[langRef.current].common.loadError);
      });
    return () => {
      controller.abort();
    };
  }, [archiveMode, domain, category, debouncedQuery, sort, page]);

  useEffect(() => {
    if (!archiveParams) return;
    const controller = new AbortController();
    searchArxivArchive(archiveParams, controller.signal)
      .then((data) => {
        if (!controller.signal.aborted) setArchiveResult({ key: archiveKey, data });
      })
      .catch(() => {
        if (!controller.signal.aborted) setArchiveResult({ key: archiveKey, data: null });
      });
    return () => controller.abort();
  }, [archiveParams, archiveKey]);

  // Fetch yearly or monthly arXiv totals for all 3 domains so scope pills & chart stay in sync
  useEffect(() => {
    const controller = new AbortController();
    getArxivYearly({
      domain: "all",
      granularity,
      startYear,
      endYear,
      year: monthYear,
      startMonth,
      endMonth,
      signal: controller.signal,
    })
      .then((res) => setYearlyData(res))
      .catch((err: Error) => {
        if (err.name === "AbortError") return;
        setBannerMsg(I18N[langRef.current].common.loadError);
      });
    return () => {
      controller.abort();
    };
  }, [granularity, startYear, endYear, monthYear, startMonth, endMonth]);

  // Poll rate-limited subcategory totals for the selected timeline range & domain
  useEffect(() => {
    const controller = new AbortController();
    let pollTimer: ReturnType<typeof setTimeout> | null = null;
    let stopped = false;

    const poll = () => {
      getArxivSubcategoriesRange({
        domain,
        granularity,
        startYear,
        endYear,
        year: monthYear,
        startMonth,
        endMonth,
        signal: controller.signal,
      })
        .then((res) => {
          if (stopped) return;
          setSubcategoriesRange(res);
          if (res.status === "preparing") {
            pollTimer = setTimeout(poll, 3500);
          }
        })
        .catch((err: Error) => {
          if (err.name === "AbortError" || stopped) return;
        });
    };

    poll();

    return () => {
      stopped = true;
      if (pollTimer) clearTimeout(pollTimer);
      controller.abort();
    };
  }, [domain, granularity, startYear, endYear, monthYear, startMonth, endMonth]);

  const scopedYearlyData: WeeklyTrendsResponse | null = useMemo(() => {
    if (!yearlyData) return null;
    if (domain === "all") return yearlyData;
    return {
      ...yearlyData,
      domain,
      series: yearlyData.series.filter((s) => s.domain === domain),
    };
  }, [yearlyData, domain]);

  const scopePeriodTotals = useMemo(() => {
    const totals = { all: 0, cs: 0, math: 0, stat: 0 };
    if (!yearlyData) return totals;
    for (const s of yearlyData.series) {
      const sum = s.values.reduce((acc, v) => acc + (v || 0), 0);
      totals[s.domain] += sum;
      totals.all += sum;
    }
    return totals;
  }, [yearlyData]);

  // Derive Overview from RSS totals per category/domain
  const overview: OverviewResponse | null = useMemo(() => {
    if (!rssData) return null;
    const total = Math.max(1, rssData.domainCounts.total);
    const domains: DomainKey[] = ["cs", "math", "stat"];
    const topKw = rssData.trackedKeywords[0] ?? rssData.discoveredKeywords[0] ?? null;

    return {
      total_papers: rssData.domainCounts.total,
      total_categories: ARXIV_SUBCATEGORIES.length,
      domains: domains.map((k) => ({
        key: k,
        label: domainLabel(k, lang),
        color: DOMAIN_COLORS[k],
        count: rssData.domainCounts[k] ?? 0,
        share_pct: Math.round(((rssData.domainCounts[k] ?? 0) / total) * 1000) / 10,
      })),
      top_topic: topKw
        ? {
            keyword: topKw.keyword,
            doc_freq: topKw.doc_freq,
            mention_count: topKw.mention_count,
          }
        : null,
      date_range_start: rssData.dateRange.start,
      date_range_end: rssData.dateRange.end,
      last_run: null,
    };
  }, [rssData, lang]);

  // Recent papers for SpotlightReel from RSS
  const spotlightPapers = useMemo(() => {
    return rssData?.spotlightPapers ?? [];
  }, [rssData]);

  // Scoped categories, keywords, authors from RSS
  const scopedCategories = useMemo(() => {
    const all = rssData?.categoryCounts ?? [];
    const items = domain === "all" ? all : all.filter((c) => c.domain === domain);
    return { domain, items };
  }, [rssData, domain]);

  const scopedKeywords = useMemo(() => {
    const source = rssData?.trackedKeywords ?? [];
    const items = domain === "all" ? source : source.filter((k) => k.domain === domain);
    return { domain, kind: "tracked" as const, items };
  }, [rssData, domain]);

  const scopedAuthors = useMemo(() => {
    const all = rssData?.authors ?? [];
    return domain === "all" ? all : all.filter((a) => a.primary_domain === domain);
  }, [rssData, domain]);

  const catalogData = archiveMode ? currentArchive?.data : rssData;
  const pagedPapers = useMemo(() => catalogData?.papers ?? [], [catalogData]);
  const totalFiltered = catalogData?.pagination.total ?? null;
  const totalPages = catalogData?.pagination.total_pages ?? 1;

  // Batch translation when UI is in Indonesian
  useEffect(() => {
    if (lang !== "id") return;
    let cancelled = false;

    const uniqueMap = new Map<string, PaperItem>();
    for (const p of [...pagedPapers, ...spotlightPapers]) {
      if (!translations.has(`${p.arxiv_id}::id`)) {
        uniqueMap.set(p.arxiv_id, p);
      }
    }
    const pending = Array.from(uniqueMap.values());
    if (!pending.length) return;

    const runBatch = async () => {
      setIsTranslatingBatch(true);
      let hadError = false;
      const workingCache = new Map(translations);
      try {
        for (let i = 0; i < pending.length; i += 5) {
          if (cancelled || langRef.current !== "id") return;
          const chunk = pending.slice(i, i + 5);
          await Promise.all(
            chunk.map(async (paper) => {
              try {
                await translatePaperRequest(paper, "id", workingCache);
              } catch {
                hadError = true;
              }
            })
          );
          if (!cancelled) setTranslations(new Map(workingCache));
        }
        if (hadError && !cancelled && langRef.current === "id") {
          showToast(I18N.id.toast.translateError);
        }
      } finally {
        if (!cancelled) setIsTranslatingBatch(false);
      }
    };

    runBatch();
    return () => {
      cancelled = true;
    };
  }, [lang, pagedPapers, spotlightPapers, translations, showToast]);

  const toggleLanguage = () => {
    const next: UILang = lang === "en" ? "id" : "en";
    setLang(next);
    localStorage.setItem("premis_ui_lang", next);
    showToast(next === "id" ? I18N.id.toast.switchedId : I18N.en.toast.switchedEn);
  };

  const selectDomain = (nextDomain: DomainFilter, scrollTarget = "") => {
    setDomain(nextDomain);
    setCategory("");
    setIsolatedSeries(null);
    setPage(1);
    if (scrollTarget) smoothScrollTo(`#${scrollTarget}`, -88);
  };

  const applySearch = (kw: string, scrollToCatalog = false) => {
    const clean = archiveMode ? kw.trim().slice(0, 200) : kw.trim();
    setQuery(clean);
    setDebouncedQuery(clean);
    if (archiveMode) submitArchiveSearch(clean);
    setPage(1);
    if (scrollToCatalog) smoothScrollTo("#catalog", -88);
  };

  const submitArchiveSearch = (value: string) => {
    const clean = value.trim();
    setArchiveSearch((previous) => ({
      query: /[\p{L}\p{N}]/u.test(clean) ? clean : "",
      attempt: previous.attempt + 1,
    }));
    setPage(1);
  };

  const copyCitation = (paper: PaperItem) => {
    const year = new Date(paper.published_at).getFullYear() || 2026;
    const firstAuthor = (paper.authors[0] || "Unknown")
      .split(" ")
      .slice(-1)[0]
      .toLowerCase()
      .replace(/[^a-z]/g, "");
    const cite = `@article{${firstAuthor}${year}_${paper.arxiv_id.replace(/\W/g, "_")},\n  title={${paper.title}},\n  author={${paper.authors.join(
      " and "
    )}},\n  year={${year}},\n  url={${paper.abs_url}}\n}`;
    navigator.clipboard
      ?.writeText(cite)
      .then(() => showToast(dict.toast.citeCopied))
      .catch(() => showToast(dict.toast.citeFailed));
  };

  const focusCatalogSearch = () => {
    smoothScrollTo("#catalog", -88);
    setTimeout(() => searchInputRef.current?.focus(), 420);
  };

  const footerTopic = overview?.top_topic?.keyword;

  return (
    <>
      <a
        href="#mainContent"
        onClick={(e) => {
          e.preventDefault();
          smoothScrollTo("#mainContent", -88);
        }}
        className="fixed -top-24 left-4 z-[120] rounded-[10px] bg-[#152922] px-4 py-2.5 text-[13px] font-semibold text-white no-underline transition-[top] duration-200 focus:top-4"
      >
        {dict.a11y.skip}
      </a>

      <FloatingNav
        lang={lang}
        activeSection={activeSection}
        isScrolled={isScrolled}
        scrollProgress={scrollProgress}
        isTranslatingBatch={isTranslatingBatch}
        onNavigate={navigateToHash}
        onToggleLang={toggleLanguage}
        onQuickSearch={focusCatalogSearch}
      />

      <main id="mainContent" className="relative w-full max-w-full overflow-x-clip">
        {bannerMsg && (
          <div
            className="relative z-40 mx-auto mt-[86px] max-w-[820px] rounded-[10px] bg-[#b91c1c] px-[18px] py-[11px] text-center text-[13px] font-semibold text-white"
            role="alert"
          >
            {bannerMsg}
          </div>
        )}

        <HeroSection
          lang={lang}
          overview={overview}
          activeDomain={domain}
          tickerKeywords={rssData?.trackedKeywords ?? []}
          onSelectDomain={selectDomain}
          onSearchTopic={(kw) => applySearch(kw, true)}
        />

        <SpotlightReel
          lang={lang}
          papers={spotlightPapers}
          overview={overview}
          translations={translations}
          onOpenPaper={(paper) => {
            if (exitOpen) setExitOpen(false);
            setActivePaper(paper);
          }}
        />

        <TrendsSuite
          lang={lang}
          overview={overview}
          domain={domain}
          groupBy="domain"
          chartType={chartType}
          granularity={granularity}
          startYear={startYear}
          endYear={endYear}
          monthYear={monthYear}
          startMonth={startMonth}
          endMonth={endMonth}
          isolatedSeries={isolatedSeries}
          weeklyData={scopedYearlyData}
          scopePeriodTotals={scopePeriodTotals}
          categoriesData={scopedCategories}
          subcategoriesRange={subcategoriesRange}
          keywordsData={scopedKeywords}
          onSelectDomain={(d) => selectDomain(d)}
          onChangeChartType={setChartType}
          onChangeGranularity={setGranularity}
          onChangeYearRange={(s, e) => {
            setStartYear(s);
            setEndYear(e);
          }}
          onChangeMonthYear={setMonthYear}
          onChangeMonthRange={(s, e) => {
            setStartMonth(s);
            setEndMonth(e);
          }}
          onToggleIsolatedSeries={(k) => setIsolatedSeries((prev) => (prev === k ? null : k))}
          onSelectCategory={(cat) => {
            setCategory(cat);
            setPage(1);
            smoothScrollTo("#catalog", -88);
          }}
          onSearchTopic={(kw) => applySearch(kw, true)}
        />

        <CatalogSection
          lang={lang}
          searchInputRef={searchInputRef}
          domain={domain}
          query={query}
          recentStatus={rssFailed ? "error" : rssData ? "ready" : "loading"}
          archiveMode={archiveMode}
          archiveQuery={archiveParams ? archiveSearch.query : ""}
          archiveStatus={!archiveParams ? "idle" : !currentArchive ? "loading" : currentArchive.data ? "ready" : "error"}
          category={category}
          sort={sort}
          page={page}
          limit={limit}
          totalPages={totalPages}
          lastPaperTotal={totalFiltered}
          papers={pagedPapers}
          categories={scopedCategories.items}
          authors={scopedAuthors}
          translations={translations}
          onQueryChange={(val) => {
            setQuery(val);
            if (!archiveMode) setPage(1);
          }}
          onArchiveModeChange={(enabled) => {
            setArchiveMode(enabled);
            if (enabled) {
              const clean = query.trim().slice(0, 200);
              setQuery(clean);
              submitArchiveSearch(clean);
            } else {
              setDebouncedQuery(query.trim());
              setPage(1);
            }
          }}
          onArchiveSubmit={() => submitArchiveSearch(query)}
          onClearSearch={() => applySearch("")}
          onCategoryChange={(cat) => {
            setCategory(cat);
            setPage(1);
          }}
          onSortChange={(s) => {
            setSort(s);
            setPage(1);
          }}
          onClearDomain={() => selectDomain("all")}
          onPageChange={(p) => {
            setPage(p);
            smoothScrollTo("#catalog", -88);
          }}
          onOpenPaper={(paper) => {
            if (exitOpen) setExitOpen(false);
            setActivePaper(paper);
          }}
          onCopyCite={copyCitation}
          onSearchAuthor={(author) => applySearch(author, true)}
          onShowToast={showToast}
        />
      </main>

      <footer className="border-t border-white/10 bg-ink text-white">
        <div className="mx-auto flex max-w-[1320px] flex-col gap-6 px-[clamp(16px,3vw,40px)] py-8 sm:flex-row sm:items-center sm:justify-between md:py-10">
          <div>
            <a
              href="#home"
              onClick={(event) => {
                event.preventDefault();
                navigateToHash("#home");
              }}
              className="block w-36 rounded-sm focus-visible:outline-[#bbebc8]"
            >
              <span className="block invert"><BrandLogo /></span>
            </a>
            <p className="mt-3 max-w-[46ch] text-sm text-white/80">{dict.footer.description}</p>
          </div>
          {footerTopic && (
            <button
              type="button"
              onClick={() => applySearch(footerTopic, true)}
              className="group flex w-full min-w-0 cursor-pointer items-center justify-between gap-5 rounded-lg border border-[#bbebc8]/30 bg-white/5 px-4 py-3 text-left text-[#bbebc8] transition-colors hover:bg-white/10 focus-visible:outline-[#bbebc8] sm:w-auto sm:max-w-[45%]"
            >
              <span className="min-w-0">
                <span className="block text-xs text-white/75">{dict.footer.popularTopic}</span>
                <strong className="block text-lg [overflow-wrap:anywhere]">{footerTopic}</strong>
              </span>
              <span aria-hidden="true" className="shrink-0 text-xl transition-transform group-hover:translate-x-1">&#8594;</span>
            </button>
          )}
        </div>
      </footer>

      <ReaderDrawer
        key={activePaper ? `${activePaper.arxiv_id}-${lang}` : "closed"}
        paper={activePaper}
        uiLang={lang}
        translations={translations}
        onCachedTranslation={(key, res) => {
          setTranslations((prev) => {
            const next = new Map(prev);
            next.set(key, res);
            return next;
          });
        }}
        onClose={() => setActivePaper(null)}
        onCopyCite={copyCitation}
        notice={toastMsg}
      />

      <ExitDigestModal
        open={exitOpen}
        lang={lang}
        overview={overview}
        keywords={scopedKeywords.items}
        onClose={() => setExitOpen(false)}
        onExploreTopic={(topic) => {
          if (topic) applySearch(topic, true);
          else smoothScrollTo("#catalog", -88);
        }}
      />

      {toastMsg && !activePaper && (
        <div
          className="fixed right-4 bottom-[calc(80px+env(safe-area-inset-bottom))] left-4 z-[95] rounded-md bg-[#152922] px-[18px] py-[11px] text-center text-[13px] font-medium text-white shadow-[var(--shadow-lg)] md:right-6 md:bottom-6 md:left-auto"
          role="status"
          aria-live="polite"
        >
          {toastMsg}
        </div>
      )}
    </>
  );
}
