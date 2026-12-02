"use client";

import { useMemo, useRef, useState } from "react";
import type { SubcategoriesRangeResponse } from "@/lib/api";
import { getSubcategoriesByDomain } from "@/lib/arxiv-categories";
import { I18N, domainLabel, formatDate, formatMessage, formatNumber, getLocale } from "@/lib/i18n";
import {
  DOMAIN_COLORS,
  SERIES_PALETTE,
  type CategoriesResponse,
  type ChartType,
  type DomainFilter,
  type KeywordsResponse,
  type OverviewResponse,
  type TrendGroupBy,
  type UILang,
  type WeeklyTrendsResponse,
} from "@/lib/types";

const YEAR_OPTIONS = [2018, 2019, 2020, 2021, 2022, 2023, 2024, 2025, 2026];
const MONTH_OPTIONS = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12];

function formatMonthName(m: number, lang: UILang): string {
  return new Intl.DateTimeFormat(getLocale(lang), { month: "short" }).format(
    new Date(Date.UTC(2026, m - 1, 1))
  );
}

function formatTimelinePeriod(val: string, lang: UILang): string {
  if (/^\d{4}$/.test(val)) return val;
  const ym = val.match(/^(\d{4})-(\d{2})$/);
  if (ym) {
    const dt = new Date(Date.UTC(Number(ym[1]), Number(ym[2]) - 1, 1));
    return new Intl.DateTimeFormat(getLocale(lang), {
      month: "short",
      year: "numeric",
    }).format(dt);
  }
  return formatDate(val, lang, true);
}

function buildSmoothSplinePath(pts: { x: number; y: number }[], baselineY: number) {
  if (!pts.length) return { line: "", area: "" };
  if (pts.length === 1) {
    return {
      line: `M ${pts[0].x} ${pts[0].y}`,
      area: `M ${pts[0].x} ${baselineY} L ${pts[0].x} ${pts[0].y} L ${pts[0].x} ${baselineY} Z`,
    };
  }
  let d = `M ${pts[0].x.toFixed(1)} ${pts[0].y.toFixed(1)}`;
  for (let i = 0; i < pts.length - 1; i++) {
    const p0 = pts[Math.max(0, i - 1)];
    const p1 = pts[i];
    const p2 = pts[i + 1];
    const p3 = pts[Math.min(pts.length - 1, i + 2)];

    const cp1x = p1.x + (p2.x - p0.x) / 6;
    const cp1y = Math.min(baselineY, p1.y + (p2.y - p0.y) / 6);
    const cp2x = p2.x - (p3.x - p1.x) / 6;
    const cp2y = Math.min(baselineY, p2.y - (p3.y - p1.y) / 6);

    d += ` C ${cp1x.toFixed(1)} ${cp1y.toFixed(1)}, ${cp2x.toFixed(1)} ${cp2y.toFixed(1)}, ${p2.x.toFixed(1)} ${p2.y.toFixed(1)}`;
  }
  const area = `${d} L ${pts[pts.length - 1].x.toFixed(1)} ${baselineY.toFixed(1)} L ${pts[0].x.toFixed(1)} ${baselineY.toFixed(1)} Z`;
  return { line: d, area };
}

function buildRibbonPath(topPts: { x: number; y: number }[], botPts: { x: number; y: number }[]) {
  if (!topPts.length) return "";
  const top = buildSmoothSplinePath(topPts, 9999).line;
  const revBot = [...botPts].reverse();
  const bot = buildSmoothSplinePath(revBot, 9999).line.replace(/^M/, "L");
  return `${top} ${bot} Z`;
}

function InfoTip({ text }: { text: string }) {
  const [open, setOpen] = useState(false);

  return (
    <span
      className="relative inline-flex items-center"
      onMouseEnter={() => setOpen(true)}
      onMouseLeave={() => setOpen(false)}
    >
      <span
        role="button"
        tabIndex={0}
        aria-label={text}
        onClick={(e) => {
          e.stopPropagation();
          setOpen((v) => !v);
        }}
        onKeyDown={(e) => {
          if (e.key === "Enter" || e.key === " ") {
            e.preventDefault();
            e.stopPropagation();
            setOpen((v) => !v);
          }
        }}
        onFocus={() => setOpen(true)}
        onBlur={() => setOpen(false)}
        className="inline-flex h-4 w-4 cursor-help items-center justify-center rounded-full border border-[#11161a]/20 bg-white font-mono text-[10px] leading-none font-bold text-[#5a6670] transition-colors hover:border-[#1f4be6] hover:text-[#1f4be6]"
      >
        i
      </span>
      {open && (
        <span
          role="tooltip"
          className="pointer-events-none absolute bottom-full left-1/2 z-30 mb-2 w-56 -translate-x-1/2 rounded-xl border border-[#11161a]/12 bg-[#11161a] px-3 py-2 text-[11.5px] leading-[1.45] font-normal text-white normal-case shadow-[var(--shadow-md)]"
        >
          {text}
        </span>
      )}
    </span>
  );
}

function buildVelocitySparkline(values: number[], width = 104, height = 30): string {
  if (!values.length) return "";
  if (values.length === 1) return `M 2 ${height / 2} L ${width - 2} ${height / 2}`;
  const min = Math.min(...values);
  const max = Math.max(...values);
  const span = Math.max(1, max - min);
  return values
    .map((v, i) => {
      const x = 3 + (i / (values.length - 1)) * (width - 6);
      const y = height - 4 - ((v - min) / span) * (height - 8);
      return `${i === 0 ? "M" : "L"} ${x.toFixed(1)} ${y.toFixed(1)}`;
    })
    .join(" ");
}

function normalizeByDomainTotals(
  items: CategoriesResponse["items"],
  domainTotals: Record<DomainFilter, number>
): CategoriesResponse["items"] {
  const byDomain: Record<"cs" | "math" | "stat", CategoriesResponse["items"]> = {
    cs: items.filter((i) => i.domain === "cs"),
    math: items.filter((i) => i.domain === "math"),
    stat: items.filter((i) => i.domain === "stat"),
  };

  const normalized: CategoriesResponse["items"] = [];
  for (const d of ["cs", "math", "stat"] as const) {
    const group = byDomain[d];
    if (!group.length) continue;
    const target = domainTotals[d] ?? 0;
    const rawSum = group.reduce((s, i) => s + i.paper_count, 0);
    if (rawSum <= 0 || target <= 0) {
      normalized.push(...group);
      continue;
    }

    // Largest-remainder apportionment so sum matches target exactly
    const scaled = group.map((item) => {
      const exact = (item.paper_count / rawSum) * target;
      const floored = Math.floor(exact);
      return { item, floored, rem: exact - floored };
    });
    let remainder = target - scaled.reduce((s, x) => s + x.floored, 0);
    const byRem = [...scaled].sort((a, b) => b.rem - a.rem);
    for (let i = 0; i < byRem.length && remainder > 0; i++) {
      byRem[i].floored += 1;
      remainder -= 1;
    }
    for (const entry of scaled) {
      normalized.push({ ...entry.item, paper_count: entry.floored });
    }
  }

  return normalized.sort((a, b) => b.paper_count - a.paper_count);
}

export function TrendsSuite({
  lang,
  overview,
  domain,
  chartType,
  granularity,
  startYear,
  endYear,
  monthYear,
  startMonth,
  endMonth,
  isolatedSeries,
  weeklyData,
  scopePeriodTotals,
  categoriesData,
  subcategoriesRange,
  keywordsData,
  onSelectDomain,
  onChangeChartType,
  onChangeGranularity,
  onChangeYearRange,
  onChangeMonthYear,
  onChangeMonthRange,
  onToggleIsolatedSeries,
  onSelectCategory,
  onSearchTopic,
}: {
  lang: UILang;
  overview: OverviewResponse | null;
  domain: DomainFilter;
  groupBy: TrendGroupBy;
  chartType: ChartType;
  granularity: "year" | "month";
  startYear: number;
  endYear: number;
  monthYear: number;
  startMonth: number;
  endMonth: number;
  isolatedSeries: string | null;
  weeklyData: WeeklyTrendsResponse | null;
  scopePeriodTotals: Record<DomainFilter, number>;
  categoriesData: CategoriesResponse | null;
  subcategoriesRange: SubcategoriesRangeResponse | null;
  keywordsData: KeywordsResponse | null;
  onSelectDomain: (d: DomainFilter) => void;
  onChangeChartType: (t: ChartType) => void;
  onChangeGranularity: (g: "year" | "month") => void;
  onChangeYearRange: (start: number, end: number) => void;
  onChangeMonthYear: (y: number) => void;
  onChangeMonthRange: (startM: number, endM: number) => void;
  onToggleIsolatedSeries: (key: string) => void;
  onSelectCategory: (cat: string) => void;
  onSearchTopic: (kw: string) => void;
}) {
  const dict = I18N[lang];

  // Hover states for interactive charts
  const [hoveredWeek, setHoveredWeek] = useState<number | null>(null);
  const [hoveredLegend, setHoveredLegend] = useState<string | null>(null);
  const [hoveredSlice, setHoveredSlice] = useState<string | null>(null);

  const timelineStageRef = useRef<HTMLDivElement | null>(null);
  const timelineSvgRef = useRef<SVGSVGElement | null>(null);
  const catCarouselRef = useRef<HTMLDivElement | null>(null);

  const scopePills: { key: DomainFilter; label: string; count: number; dotClass?: string }[] = [
    { key: "all", label: dict.scope.all, count: scopePeriodTotals.all },
    { key: "cs", label: dict.domains.cs, count: scopePeriodTotals.cs, dotClass: "bg-[#1f4be6]" },
    { key: "math", label: dict.domains.math, count: scopePeriodTotals.math, dotClass: "bg-[#b8610a]" },
    {
      key: "stat",
      label: dict.domains.stat,
      count: scopePeriodTotals.stat,
      dotClass: "bg-[#0b7a67]",
    },
  ];

  // 1. Timeline Geometry
  const weeks = useMemo(() => weeklyData?.weeks ?? [], [weeklyData]);
  const rawSeries = useMemo(() => weeklyData?.series ?? [], [weeklyData]);
  const series = useMemo(
    () =>
      rawSeries.map((s, idx) => ({
        ...s,
        displayLabel: domainLabel(s.domain, lang),
        color: DOMAIN_COLORS[s.domain] || SERIES_PALETTE[idx % SERIES_PALETTE.length],
      })),
    [rawSeries, lang]
  );

  const W = 920;
  const H = 330;
  const pad = { top: 24, right: 26, bottom: 42, left: 46 };
  const plotW = W - pad.left - pad.right;
  const plotH = H - pad.top - pad.bottom;
  const baseY = pad.top + plotH;

  const isStream = chartType === "stream";
  const isBar = chartType === "bar";

  const yMax = useMemo(() => {
    if (!weeks.length || !series.length) return 4;
    if (isStream) {
      const totals = weeks.map((_, wi) => series.reduce((sum, s) => sum + (s.values[wi] || 0), 0));
      const rawPeak = Math.max(4, Math.ceil(Math.max(...totals) * 1.15));
      return Math.ceil(rawPeak / 4) * 4;
    }
    const peak = Math.max(1, ...series.flatMap((s) => s.values));
    const rawPeak = Math.max(4, Math.ceil(peak * 1.16));
    return Math.ceil(rawPeak / 4) * 4;
  }, [weeks, series, isStream]);

  const xFor = (i: number) =>
    weeks.length <= 1 ? pad.left + plotW / 2 : pad.left + (i / (weeks.length - 1)) * plotW;
  const yFor = (v: number) => baseY - (v / yMax) * plotH;

  const activeFocusSeries = isolatedSeries ?? hoveredLegend;

  // Always show grand total across all categories for the user's selected time range
  const dynamicPeriodTotal = scopePeriodTotals.all;

  const dynamicSubfieldCount = useMemo(
    () => getSubcategoriesByDomain(domain).length,
    [domain]
  );

  const dynamicTopConcept = keywordsData?.items?.[0] ?? overview?.top_topic ?? null;

  const periodRangeTag =
    granularity === "month"
      ? `${formatMonthName(startMonth, lang)}–${formatMonthName(endMonth, lang)} ${monthYear}`
      : startYear === endYear
      ? String(startYear)
      : `${startYear}–${endYear}`;

  // Build marker coordinates for crosshair
  const markerCoords = useMemo(() => {
    const map: { x: number; y: number; color: string; key: string }[][] = weeks.map(() => []);
    if (!weeks.length || !series.length) return map;

    if (isStream) {
      const acc = weeks.map(() => 0);
      series.forEach((s) => {
        weeks.forEach((_, wi) => {
          const nextVal = acc[wi] + (s.values[wi] || 0);
          acc[wi] = nextVal;
          map[wi].push({ x: xFor(wi), y: yFor(nextVal), color: s.color, key: s.key });
        });
      });
    } else if (isBar) {
      const groupW = Math.min(64, (plotW / Math.max(1, weeks.length)) * 0.72);
      const barGap = 3;
      const singleW = Math.max(5, (groupW - barGap * (series.length - 1)) / series.length);
      series.forEach((s, sIdx) => {
        weeks.forEach((_, wi) => {
          const bx = xFor(wi) - groupW / 2 + sIdx * (singleW + barGap);
          map[wi].push({
            x: bx + singleW / 2,
            y: yFor(s.values[wi] || 0),
            color: s.color,
            key: s.key,
          });
        });
      });
    } else {
      series.forEach((s) => {
        weeks.forEach((_, wi) => {
          map[wi].push({
            x: xFor(wi),
            y: yFor(s.values[wi] || 0),
            color: s.color,
            key: s.key,
          });
        });
      });
    }
    return map;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [weeks, series, isStream, isBar, yMax]);

  // 2. Category Balance Geometry (normalized to Publication timeline totals when ready)
  const catItems = useMemo(() => {
    if (subcategoriesRange && subcategoriesRange.items.length > 0) {
      if (subcategoriesRange.status === "ready") {
        return normalizeByDomainTotals(subcategoriesRange.items, scopePeriodTotals);
      }
      return subcategoriesRange.items;
    }
    return categoriesData?.items ?? [];
  }, [subcategoriesRange, categoriesData, scopePeriodTotals]);

  const totalCats = Math.max(1, catItems.reduce((sum, c) => sum + c.paper_count, 0));

  const slices = catItems.map((c, idx) => {
    const rawPct = (c.paper_count / totalCats) * 100;
    const pctLabel = rawPct > 0 && rawPct < 1 ? rawPct.toFixed(1) : String(Math.round(rawPct));
    return {
      key: c.primary_category,
      label: c.primary_category,
      count: c.paper_count,
      pct: pctLabel,
      color: SERIES_PALETTE[idx % SERIES_PALETTE.length],
      clickable: true,
    };
  });

  const activeSliceObj = hoveredSlice ? slices.find((s) => s.key === hoveredSlice) : null;

  // 3. Growth & Velocity Metrics (100% derived from Publication timeline)
  const velocityMetrics = useMemo(() => {
    if (!weeks.length || !series.length) {
      return {
        overallChangePct: null as number | null,
        avgPerPeriod: 0,
        peakLabel: "-",
        peakCount: 0,
        rows: [] as {
          domain: "cs" | "math" | "stat";
          label: string;
          color: string;
          values: number[];
          total: number;
          avg: number;
          changePct: number | null;
          peakLabel: string;
          peakVal: number;
        }[],
      };
    }

    const periodTotals = weeks.map((_, wi) =>
      series.reduce((sum, s) => sum + (s.values[wi] || 0), 0)
    );
    const grandTotal = periodTotals.reduce((a, b) => a + b, 0);
    const avgPerPeriod = Math.round(grandTotal / weeks.length);

    let peakIdx = 0;
    for (let i = 1; i < periodTotals.length; i++) {
      if (periodTotals[i] > periodTotals[peakIdx]) peakIdx = i;
    }

    const firstTotal = periodTotals[0] || 0;
    const lastTotal = periodTotals[periodTotals.length - 1] || 0;
    const overallChangePct =
      weeks.length > 1 && firstTotal > 0
        ? ((lastTotal - firstTotal) / firstTotal) * 100
        : null;

    const rows = series.map((s) => {
      const total = s.values.reduce((a, b) => a + b, 0);
      const avg = Math.round(total / Math.max(1, s.values.length));
      const firstVal = s.values[0] || 0;
      const lastVal = s.values[s.values.length - 1] || 0;
      const changePct =
        s.values.length > 1 && firstVal > 0 ? ((lastVal - firstVal) / firstVal) * 100 : null;

      let sPeakIdx = 0;
      for (let i = 1; i < s.values.length; i++) {
        if ((s.values[i] || 0) > (s.values[sPeakIdx] || 0)) sPeakIdx = i;
      }

      return {
        domain: s.domain,
        label: s.displayLabel,
        color: s.color,
        values: s.values,
        total,
        avg,
        changePct,
        peakLabel: formatTimelinePeriod(weeks[sPeakIdx], lang),
        peakVal: s.values[sPeakIdx] || 0,
      };
    });

    return {
      overallChangePct,
      avgPerPeriod,
      peakLabel: formatTimelinePeriod(weeks[peakIdx], lang),
      peakCount: periodTotals[peakIdx] || 0,
      rows,
    };
  }, [weeks, series, lang]);

  // Timeline tooltip positioning
  const timelineTooltipStyle = useMemo(() => {
    if (hoveredWeek === null || !timelineStageRef.current || !timelineSvgRef.current) {
      return { transform: "translate3d(0px, 6px, 0)" };
    }
    const stageW = timelineStageRef.current.clientWidth || 700;
    const svgRect = timelineSvgRef.current.getBoundingClientRect();
    const pxX = (xFor(hoveredWeek) / W) * svgRect.width;
    const ttW = 215;
    const left =
      pxX > stageW * 0.56 ? Math.max(10, pxX - ttW - 18) : Math.min(stageW - ttW - 10, pxX + 18);
    return { transform: `translate3d(${Math.round(left)}px, 6px, 0)` };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [hoveredWeek, weeks.length]);

  return (
    <section id="trends" className="border-b border-[#11161a]/10 py-[clamp(64px,8vw,108px)]">
      <div className="mx-auto w-full max-w-[1320px] px-[clamp(16px,3vw,40px)]">
        {/* Header & KPIs */}
        <div className="mb-7 flex flex-wrap items-end justify-between gap-6">
          <div>
            <span className="mb-2 inline-block font-mono text-[11px] font-semibold tracking-[0.12em] text-[#1f4be6] uppercase">
              {dict.trends.kicker}
            </span>
            <h2 className="m-0 font-serif text-[clamp(1.9rem,1.2rem+2vw,3rem)] leading-[1.1] font-normal tracking-[-0.025em] text-balance text-[#11161a]">
              {dict.trends.title}
            </h2>
            <p className="mt-2.5 mb-0 max-w-[60ch] text-[15px] text-pretty text-[#3f4b54]">
              {dict.trends.subtitle}
            </p>
          </div>

          <div className="flex flex-wrap gap-2.5">
            <div className="flex flex-col rounded-2xl border border-[#11161a]/10 bg-white px-4 py-2.5 shadow-[var(--shadow-sm)]">
              <span className="font-mono text-[10.5px] font-semibold tracking-[0.06em] text-[#5a6670] uppercase">
                Total ({periodRangeTag})
              </span>
              <strong className="tabular font-serif text-[1.45rem] leading-tight font-medium text-[#11161a]">
                {formatNumber(dynamicPeriodTotal, lang)}
              </strong>
            </div>

            <div className="flex flex-col rounded-2xl border border-[#11161a]/10 bg-white px-4 py-2.5 shadow-[var(--shadow-sm)]">
              <span className="font-mono text-[10.5px] font-semibold tracking-[0.06em] text-[#5a6670] uppercase">
                {dict.trends.kpiCats} ({domain === "all" ? dict.scope.all : domain.toUpperCase()})
              </span>
              <strong className="tabular font-serif text-[1.45rem] leading-tight font-medium text-[#11161a]">
                {formatNumber(dynamicSubfieldCount, lang)}
              </strong>
            </div>

            <button
              type="button"
              onClick={() => {
                const kw = dynamicTopConcept?.keyword;
                if (kw) onSearchTopic(kw);
              }}
              className="flex cursor-pointer flex-col rounded-2xl border border-[#11161a]/10 bg-white px-4 py-2.5 text-left shadow-[var(--shadow-sm)] transition-all hover:-translate-y-0.5 hover:border-[#1f4be6]"
            >
              <span className="font-mono text-[10.5px] font-semibold tracking-[0.06em] text-[#5a6670] uppercase">
                {dict.trends.kpiTopTopic}
              </span>
              <strong className="font-serif text-[1.35rem] leading-tight font-medium text-[#1f4be6]">
                {dynamicTopConcept?.keyword ?? "..."}
              </strong>
              {dynamicTopConcept && (
                <small className="tabular font-mono text-[10.5px] text-[#5a6670]">
                  {formatNumber(dynamicTopConcept.doc_freq, lang)} {dict.common.papersUnit} ·{" "}
                  {formatNumber(dynamicTopConcept.mention_count, lang)} {dict.common.mentionsUnit}
                </small>
              )}
            </button>
          </div>
        </div>

        {/* Discipline Scope Selector */}
        <div className="mb-6">
          <div
            className="flex flex-wrap gap-2"
            role="tablist"
            aria-label={dict.a11y.scopeFilter}
          >
            {scopePills.map((p) => {
              const active = domain === p.key;
              return (
                <button
                  key={p.key}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => onSelectDomain(p.key)}
                  className={`inline-flex cursor-pointer items-center gap-2 rounded-full border px-4 py-2 text-[13px] font-semibold transition-all ${
                    active
                      ? "border-[#11161a] bg-[#11161a] text-white shadow-[var(--shadow-sm)]"
                      : "border-[#11161a]/12 bg-white text-[#3f4b54] hover:border-[#11161a]/30 hover:text-[#11161a]"
                  }`}
                >
                  {p.dotClass && (
                    <i className={`inline-block h-2 w-2 rounded-full ${p.dotClass}`} aria-hidden="true" />
                  )}
                  <span>{p.label}</span>
                  <em
                    className={`tabular rounded-full px-2 py-0.5 font-mono text-[11px] not-italic ${
                      active ? "bg-white/15 text-white" : "bg-[#f4f5f1] text-[#5a6670]"
                    }`}
                  >
                    {formatNumber(p.count, lang)}
                  </em>
                </button>
              );
            })}
          </div>
        </div>

        {/* VIZ 1: FLUID PUBLICATION TIMELINE */}
        <article className="mb-5 rounded-[22px] border border-[#11161a]/10 bg-white p-6 shadow-[var(--shadow-sm)]">
          <div className="mb-4 flex flex-wrap items-start justify-between gap-4">
            <div>
              <span className="mb-1 inline-block font-mono text-[11px] font-semibold tracking-[0.12em] text-[#1f4be6] uppercase">
                {dict.charts.timelineKicker}
              </span>
              <h3 className="m-0 font-serif text-[1.45rem] font-normal text-[#11161a]">
                {granularity === "month"
                  ? `${dict.charts.timelineMonthly} (${monthYear})`
                  : `${dict.charts.timelineDomains} (${startYear}–${endYear})`}
              </h3>
              <p className="mt-1 mb-0 text-[13px] text-[#5a6670]">{dict.charts.timelineHint}</p>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              {/* Granularity Toggle: Yearly | Monthly */}
              <div
                className="inline-flex rounded-full border border-[#11161a]/10 bg-[#f4f5f1] p-[3px]"
                role="group"
                aria-label="Timeline granularity"
              >
                {(["year", "month"] as const).map((g) => (
                  <button
                    key={g}
                    type="button"
                    onClick={() => onChangeGranularity(g)}
                    className={`cursor-pointer rounded-full px-3 py-1 text-[12px] font-semibold transition-all ${
                      granularity === g
                        ? "bg-white text-[#11161a] shadow-xs"
                        : "bg-transparent text-[#5a6670] hover:text-[#11161a]"
                    }`}
                  >
                    {g === "year" ? dict.charts.granularityYear : dict.charts.granularityMonth}
                  </button>
                ))}
              </div>

              {/* Dynamic Range Picker */}
              {granularity === "year" ? (
                <div className="inline-flex items-center gap-1.5 rounded-full border border-[#11161a]/12 bg-[#f4f5f1] px-2.5 py-1">
                  <select
                    value={startYear}
                    onChange={(e) => {
                      const nextStart = Number(e.target.value);
                      onChangeYearRange(nextStart, Math.max(nextStart, endYear));
                    }}
                    aria-label="Start year"
                    className="tabular cursor-pointer border-none bg-transparent font-mono text-[12px] font-semibold text-[#11161a] focus:outline-none"
                  >
                    {YEAR_OPTIONS.map((y) => (
                      <option key={y} value={y}>
                        {y}
                      </option>
                    ))}
                  </select>
                  <span className="font-mono text-[11px] text-[#5a6670]">
                    {dict.charts.rangeTo}
                  </span>
                  <select
                    value={endYear}
                    onChange={(e) => {
                      const nextEnd = Number(e.target.value);
                      onChangeYearRange(Math.min(startYear, nextEnd), nextEnd);
                    }}
                    aria-label="End year"
                    className="tabular cursor-pointer border-none bg-transparent font-mono text-[12px] font-semibold text-[#11161a] focus:outline-none"
                  >
                    {YEAR_OPTIONS.map((y) => (
                      <option key={y} value={y}>
                        {y}
                      </option>
                    ))}
                  </select>
                </div>
              ) : (
                <div className="inline-flex flex-wrap items-center gap-1.5 rounded-full border border-[#11161a]/12 bg-[#f4f5f1] px-2.5 py-1">
                  <select
                    value={monthYear}
                    onChange={(e) => onChangeMonthYear(Number(e.target.value))}
                    aria-label="Year for monthly view"
                    className="tabular cursor-pointer border-none bg-transparent pr-1 font-mono text-[12px] font-semibold text-[#1f4be6] focus:outline-none"
                  >
                    {YEAR_OPTIONS.map((y) => (
                      <option key={y} value={y}>
                        {y}
                      </option>
                    ))}
                  </select>
                  <span className="text-[#11161a]/20" aria-hidden="true">
                    |
                  </span>
                  <select
                    value={startMonth}
                    onChange={(e) => {
                      const nextStart = Number(e.target.value);
                      onChangeMonthRange(nextStart, Math.max(nextStart, endMonth));
                    }}
                    aria-label="Start month"
                    className="cursor-pointer border-none bg-transparent font-mono text-[12px] font-semibold text-[#11161a] focus:outline-none"
                  >
                    {MONTH_OPTIONS.map((m) => (
                      <option key={m} value={m}>
                        {formatMonthName(m, lang)}
                      </option>
                    ))}
                  </select>
                  <span className="font-mono text-[11px] text-[#5a6670]">
                    {dict.charts.rangeTo}
                  </span>
                  <select
                    value={endMonth}
                    onChange={(e) => {
                      const nextEnd = Number(e.target.value);
                      onChangeMonthRange(Math.min(startMonth, nextEnd), nextEnd);
                    }}
                    aria-label="End month"
                    className="cursor-pointer border-none bg-transparent font-mono text-[12px] font-semibold text-[#11161a] focus:outline-none"
                  >
                    {MONTH_OPTIONS.map((m) => (
                      <option key={m} value={m}>
                        {formatMonthName(m, lang)}
                      </option>
                    ))}
                  </select>
                </div>
              )}

              <div
                className="inline-flex rounded-full border border-[#11161a]/10 bg-[#f4f5f1] p-[3px]"
                role="group"
                aria-label="Chart style"
              >
                {(["spline", "stream", "bar"] as ChartType[]).map((ct) => (
                  <button
                    key={ct}
                    type="button"
                    onClick={() => onChangeChartType(ct)}
                    className={`cursor-pointer rounded-full px-3 py-1 text-[12px] font-semibold transition-all ${
                      chartType === ct
                        ? "bg-white text-[#11161a] shadow-xs"
                        : "bg-transparent text-[#5a6670] hover:text-[#11161a]"
                    }`}
                  >
                    {ct === "spline"
                      ? dict.charts.modeSpline
                      : ct === "stream"
                      ? dict.charts.modeStream
                      : dict.charts.modeBar}
                  </button>
                ))}
              </div>
            </div>
          </div>

          <div ref={timelineStageRef} className="relative w-full">
            <svg
              ref={timelineSvgRef}
              className="block h-auto w-full overflow-visible"
              viewBox={`0 0 ${W} ${H}`}
              preserveAspectRatio="xMidYMid meet"
              role="img"
              aria-label="Weekly publication timeline chart"
            >
              {!weeks.length || !series.length ? (
                <text x={W / 2} y={H / 2} textAnchor="middle" fill="#5a6670" fontSize="13">
                  {dict.common.noData}
                </text>
              ) : (
                <>
                  <defs>
                    <filter id="lineGlow" x="-15%" y="-15%" width="130%" height="130%">
                      <feGaussianBlur stdDeviation="2.4" result="blur" />
                      <feMerge>
                        <feMergeNode in="blur" />
                        <feMergeNode in="SourceGraphic" />
                      </feMerge>
                    </filter>
                    {series.map((s, idx) => (
                      <linearGradient key={s.key} id={`tlGrad${idx}`} x1="0" y1="0" x2="0" y2="1">
                        <stop
                          offset="0%"
                          stopColor={s.color}
                          stopOpacity={isStream ? "0.68" : "0.24"}
                        />
                        <stop
                          offset="100%"
                          stopColor={s.color}
                          stopOpacity={isStream ? "0.26" : "0.0"}
                        />
                      </linearGradient>
                    ))}
                  </defs>

                  {/* Gridlines + Y ticks */}
                  {[0, 1, 2, 3, 4].map((i) => {
                    const val = Math.round((yMax / 4) * i);
                    const y = yFor(val);
                    return (
                      <g key={i}>
                        <line
                          x1={pad.left}
                          y1={y.toFixed(1)}
                          x2={W - pad.right}
                          y2={y.toFixed(1)}
                          stroke={`rgba(17,22,26,${i === 0 ? "0.14" : "0.06"})`}
                          strokeDasharray={i === 0 ? undefined : "3 5"}
                        />
                        <text
                          x={pad.left - 10}
                          y={(y + 4).toFixed(1)}
                          textAnchor="end"
                          fill="#5a6670"
                          fontSize="11"
                        >
                          {formatNumber(val, lang)}
                        </text>
                      </g>
                    );
                  })}

                  {/* X Axis labels */}
                  {weeks.map((w, i) => {
                    const step = weeks.length > 10 ? Math.ceil(weeks.length / 7) : 1;
                    if (i % step !== 0 && i !== weeks.length - 1) return null;
                    return (
                      <text
                        key={w}
                        x={xFor(i).toFixed(1)}
                        y={H - 14}
                        textAnchor="middle"
                        fill="#5a6670"
                        fontSize="11"
                      >
                        {formatTimelinePeriod(w, lang)}
                      </text>
                    );
                  })}

                  {/* Series Geometry */}
                  {isStream &&
                    (() => {
                      const acc = weeks.map(() => 0);
                      return series.map((s, idx) => {
                        const botPts = weeks.map((_, wi) => ({ x: xFor(wi), y: yFor(acc[wi]) }));
                        const topPts = weeks.map((_, wi) => ({
                          x: xFor(wi),
                          y: yFor(acc[wi] + (s.values[wi] || 0)),
                        }));
                        weeks.forEach((_, wi) => {
                          acc[wi] += s.values[wi] || 0;
                        });
                        const muted = activeFocusSeries && activeFocusSeries !== s.key;
                        return (
                          <g key={s.key} opacity={muted ? 0.15 : 1}>
                            <path
                              d={buildRibbonPath(topPts, botPts)}
                              fill={`url(#tlGrad${idx})`}
                              className="chart-path-anim"
                            />
                            <path
                              d={buildSmoothSplinePath(topPts, baseY).line}
                              fill="none"
                              stroke={s.color}
                              strokeWidth="1.8"
                              strokeLinecap="round"
                            />
                          </g>
                        );
                      });
                    })()}

                  {isBar &&
                    (() => {
                      const groupW = Math.min(64, (plotW / Math.max(1, weeks.length)) * 0.72);
                      const barGap = 3;
                      const singleW = Math.max(
                        5,
                        (groupW - barGap * (series.length - 1)) / series.length
                      );
                      return series.map((s, sIdx) => {
                        const muted = activeFocusSeries && activeFocusSeries !== s.key;
                        return (
                          <g key={s.key} opacity={muted ? 0.14 : 1}>
                            {weeks.map((w, wi) => {
                              const bx = xFor(wi) - groupW / 2 + sIdx * (singleW + barGap);
                              const by = yFor(s.values[wi] || 0);
                              const bh = Math.max(0, baseY - by);
                              const rx = Math.min(6, singleW / 2);
                              return (
                                <rect
                                  key={w}
                                  x={bx.toFixed(1)}
                                  y={by.toFixed(1)}
                                  width={singleW.toFixed(1)}
                                  height={bh.toFixed(1)}
                                  rx={rx.toFixed(1)}
                                  fill={s.color}
                                  fillOpacity="0.88"
                                />
                              );
                            })}
                          </g>
                        );
                      });
                    })()}

                  {!isStream &&
                    !isBar &&
                    series.map((s, idx) => {
                      const pts = weeks.map((_, wi) => ({
                        x: xFor(wi),
                        y: yFor(s.values[wi] || 0),
                      }));
                      const { line, area } = buildSmoothSplinePath(pts, baseY);
                      const muted = activeFocusSeries && activeFocusSeries !== s.key;
                      const showArea = series.length <= 4 || activeFocusSeries === s.key;
                      return (
                        <g key={s.key} opacity={muted ? 0.14 : 1}>
                          {showArea && (
                            <path d={area} fill={`url(#tlGrad${idx})`} className="chart-path-anim" />
                          )}
                          <path
                            d={line}
                            fill="none"
                            stroke={s.color}
                            strokeWidth={activeFocusSeries === s.key ? "3.2" : "2.4"}
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            filter="url(#lineGlow)"
                            className="chart-path-anim"
                          />
                          {pts.map((pt, wi) => (
                            <circle
                              key={weeks[wi]}
                              cx={pt.x.toFixed(1)}
                              cy={pt.y.toFixed(1)}
                              r="3.4"
                              fill="#ffffff"
                              stroke={s.color}
                              strokeWidth="2"
                            />
                          ))}
                        </g>
                      );
                    })}

                  {/* Magnetic Crosshair */}
                  {hoveredWeek !== null && (
                    <g pointerEvents="none">
                      <line
                        x1={xFor(hoveredWeek).toFixed(1)}
                        y1={pad.top}
                        x2={xFor(hoveredWeek).toFixed(1)}
                        y2={baseY}
                        stroke="#11161a"
                        strokeOpacity="0.32"
                        strokeWidth="1.2"
                        strokeDasharray="4 4"
                      />
                      {(markerCoords[hoveredWeek] ?? [])
                        .filter((m) => !isolatedSeries || isolatedSeries === m.key)
                        .map((m) => (
                          <circle
                            key={m.key}
                            cx={m.x.toFixed(1)}
                            cy={m.y.toFixed(1)}
                            r="5.5"
                            fill="#ffffff"
                            stroke={m.color}
                            strokeWidth="2.6"
                          />
                        ))}
                    </g>
                  )}

                  {/* Full Interactive Hitbox */}
                  <rect
                    x={pad.left}
                    y={pad.top}
                    width={plotW}
                    height={plotH}
                    fill="transparent"
                    style={{ cursor: "crosshair" }}
                    onPointerMove={(e) => {
                      const svgEl = timelineSvgRef.current;
                      if (!svgEl) return;
                      const rect = svgEl.getBoundingClientRect();
                      const relX = ((e.clientX - rect.left) / rect.width) * W;
                      let bestIdx = 0;
                      let bestDist = Infinity;
                      for (let i = 0; i < weeks.length; i++) {
                        const dist = Math.abs(xFor(i) - relX);
                        if (dist < bestDist) {
                          bestDist = dist;
                          bestIdx = i;
                        }
                      }
                      setHoveredWeek(bestIdx);
                    }}
                    onPointerLeave={() => setHoveredWeek(null)}
                  />
                </>
              )}
            </svg>

            {/* Floating Tooltip */}
            {hoveredWeek !== null && weeks[hoveredWeek] && (
              <div
                style={timelineTooltipStyle}
                className="pointer-events-none absolute top-0 left-0 z-10 min-w-[200px] rounded-2xl border border-[#11161a]/12 bg-white/95 p-3 text-[12px] shadow-[var(--shadow-md)] backdrop-blur-md"
                role="status"
                aria-live="polite"
              >
                <div className="mb-1.5 flex items-center justify-between gap-3 border-b border-[#11161a]/10 pb-1.5 text-[11.5px]">
                  <span className="font-mono text-[#5a6670]">
                    {formatTimelinePeriod(weeks[hoveredWeek], lang)}
                  </span>
                  <strong className="tabular text-[#11161a]">
                    {dict.charts.weekTotal}:{" "}
                    {formatNumber(
                      series
                        .filter((s) => !isolatedSeries || isolatedSeries === s.key)
                        .reduce((sum, s) => sum + (s.values[hoveredWeek] || 0), 0),
                      lang
                    )}
                  </strong>
                </div>
                {series
                  .filter((s) => !isolatedSeries || isolatedSeries === s.key)
                  .map((s) => ({
                    key: s.key,
                    label: s.displayLabel,
                    color: s.color,
                    value: s.values[hoveredWeek] || 0,
                  }))
                  .sort((a, b) => b.value - a.value)
                  .map((r) => (
                    <div key={r.key} className="flex items-center justify-between gap-3 py-0.5">
                      <span className="inline-flex items-center gap-1.5 text-[#3f4b54]">
                        <i
                          className="inline-block h-2 w-2 rounded-full"
                          style={{ background: r.color }}
                        />
                        {r.label}
                      </span>
                      <span className="tabular font-mono font-semibold text-[#11161a]">
                        {formatNumber(r.value, lang)}
                      </span>
                    </div>
                  ))}
              </div>
            )}
          </div>

          {/* Interactive Legend */}
          <div className="mt-4 flex flex-wrap gap-2" aria-label="Chart series legend">
            {series.map((s) => {
              const sum = s.values.reduce((a, b) => a + b, 0);
              const isolated = isolatedSeries === s.key;
              const muted = isolatedSeries && !isolated;
              return (
                <button
                  key={s.key}
                  type="button"
                  onMouseEnter={() => {
                    if (!isolatedSeries) setHoveredLegend(s.key);
                  }}
                  onMouseLeave={() => setHoveredLegend(null)}
                  onClick={() => onToggleIsolatedSeries(s.key)}
                  className={`inline-flex cursor-pointer items-center gap-2 rounded-full border px-3 py-1.5 text-[12px] transition-all ${
                    isolated
                      ? "border-[#11161a] bg-[#11161a] text-white"
                      : muted
                      ? "border-[#11161a]/10 bg-[#f4f5f1] opacity-45"
                      : "border-[#11161a]/10 bg-[#f4f5f1] text-[#11161a] hover:border-[#11161a]/30"
                  }`}
                >
                  <i className="inline-block h-2 w-2 rounded-full" style={{ background: s.color }} />
                  <span>{s.displayLabel}</span>
                  <strong className="tabular font-mono text-[11px]">{formatNumber(sum, lang)}</strong>
                </button>
              );
            })}
          </div>
        </article>

        {/* VIZ 2 & 3 SPLIT GRID */}
        <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
          {/* Sub-field Distribution Ribbon + Ring */}
          <article className="flex flex-col justify-between rounded-[22px] border border-[#11161a]/10 bg-white p-6 shadow-[var(--shadow-sm)]">
            <div className="mb-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="mb-1 inline-block font-mono text-[11px] font-semibold tracking-[0.12em] text-[#1f4be6] uppercase">
                  {dict.charts.distKicker} ({periodRangeTag})
                </span>
                {subcategoriesRange && subcategoriesRange.status === "preparing" && (
                  <span
                    className="inline-flex items-center gap-1.5 rounded-full border border-[#1f4be6]/20 bg-[#1f4be6]/8 px-2.5 py-0.5 font-mono text-[10.5px] font-semibold text-[#1f4be6]"
                    role="status"
                    aria-live="polite"
                  >
                    <span className="h-1.5 w-1.5 animate-ping rounded-full bg-[#1f4be6]" />
                    <span>
                      {formatMessage(dict.charts.preparingSubcats, {
                        done: subcategoriesRange.readyCount,
                        total: subcategoriesRange.totalCount,
                      })}
                    </span>
                  </span>
                )}
              </div>
              <h3 className="m-0 font-serif text-[1.45rem] font-normal text-[#11161a]">
                {dict.charts.distTitle}
              </h3>
              <p className="mt-1 mb-0 text-[13px] text-[#5a6670]">{dict.charts.distHint}</p>
              {subcategoriesRange?.rateLimited && (
                <p className="mt-1.5 mb-0 font-mono text-[11px] text-[#b8610a]">
                  {dict.charts.rateLimitedNote}
                </p>
              )}
            </div>

            {/* Proportional Ribbon */}
            <div
              className="mb-5 flex h-3.5 w-full gap-[3px] overflow-hidden rounded-full bg-[#f4f5f1] p-0.5"
              role="list"
              aria-label="Category share bar"
            >
              {slices.map((s) => (
                <button
                  key={s.key}
                  type="button"
                  style={{ flex: `${s.count} 1 0`, background: s.color }}
                  title={`${s.label}: ${formatNumber(s.count, lang)} (${s.pct}%)`}
                  aria-label={`${s.label} ${s.pct}%`}
                  onMouseEnter={() => setHoveredSlice(s.key)}
                  onMouseLeave={() => setHoveredSlice(null)}
                  onClick={() => {
                    if (s.clickable) onSelectCategory(s.key);
                  }}
                  className={`h-full rounded-full border-none transition-opacity ${
                    s.clickable ? "cursor-pointer" : "cursor-default"
                  } ${hoveredSlice && hoveredSlice !== s.key ? "opacity-35" : "opacity-100"}`}
                />
              ))}
            </div>

            <div className="grid grid-cols-1 items-center gap-5 sm:grid-cols-[200px_1fr]">
              <div className="relative mx-auto h-[200px] w-[200px]">
                <svg className="h-full w-full" viewBox="0 0 240 240" role="img" aria-label="Sub-field distribution ring">
                  <circle
                    cx="120"
                    cy="120"
                    r="88"
                    fill="none"
                    stroke="rgba(17,22,26,0.06)"
                    strokeWidth="18"
                  />
                  {(() => {
                    const r = 88;
                    const circ = 2 * Math.PI * r;
                    const gap = slices.length > 10 ? 2.5 : 6;
                    let cursor = 0;
                    return slices.map((s) => {
                      const rawLen = (s.count / totalCats) * circ;
                      const dashLen = Math.max(2, rawLen - gap);
                      const offset = -(cursor + gap / 2);
                      cursor += rawLen;
                      const match = !hoveredSlice || hoveredSlice === s.key;
                      return (
                        <circle
                          key={s.key}
                          className="ring-arc"
                          cx="120"
                          cy="120"
                          r={r}
                          fill="none"
                          stroke={s.color}
                          strokeWidth={hoveredSlice === s.key ? 24 : 18}
                          strokeLinecap="round"
                          strokeDasharray={`${dashLen.toFixed(2)} ${(circ - dashLen).toFixed(2)}`}
                          strokeDashoffset={offset.toFixed(2)}
                          transform="rotate(-90 120 120)"
                          opacity={match ? 1 : 0.26}
                          onMouseEnter={() => setHoveredSlice(s.key)}
                          onMouseLeave={() => setHoveredSlice(null)}
                          onClick={() => {
                            if (s.clickable) onSelectCategory(s.key);
                          }}
                        />
                      );
                    });
                  })()}
                </svg>
                <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center px-4 text-center">
                  <strong className="tabular font-serif text-[1.9rem] leading-none font-medium text-[#11161a]">
                    {formatNumber(activeSliceObj ? activeSliceObj.count : totalCats, lang)}
                  </strong>
                  <span className="mt-1 font-mono text-[11px] text-[#5a6670]">
                    {activeSliceObj
                      ? `${activeSliceObj.label} · ${activeSliceObj.pct}%`
                      : dict.common.papersUnit}
                  </span>
                </div>
              </div>

              <div className="min-w-0">
                <div className="mb-2 flex items-center justify-between gap-2">
                  <span className="tabular font-mono text-[11px] font-semibold text-[#5a6670]">
                    {slices.length} {dict.common.subfieldsUnit}
                  </span>
                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() =>
                        catCarouselRef.current?.scrollBy({ left: -210, behavior: "smooth" })
                      }
                      aria-label={dict.a11y.prevSlide}
                      className="inline-flex h-7 w-7 cursor-pointer items-center justify-center rounded-full border border-[#11161a]/15 bg-[#f4f5f1] text-[#11161a] transition-colors hover:border-[#11161a] hover:bg-[#11161a] hover:text-white"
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
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        catCarouselRef.current?.scrollBy({ left: 210, behavior: "smooth" })
                      }
                      aria-label={dict.a11y.nextSlide}
                      className="inline-flex h-7 w-7 cursor-pointer items-center justify-center rounded-full border border-[#11161a]/15 bg-[#f4f5f1] text-[#11161a] transition-colors hover:border-[#11161a] hover:bg-[#11161a] hover:text-white"
                    >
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
                </div>

                <div
                  ref={catCarouselRef}
                  className="no-scrollbar grid snap-x snap-mandatory grid-flow-col auto-cols-[minmax(195px,1fr)] grid-rows-4 gap-1.5 overflow-x-auto pb-1"
                >
                  {slices.map((s) => {
                    const active = hoveredSlice === s.key;
                    return (
                      <button
                        key={s.key}
                        type="button"
                        onMouseEnter={() => setHoveredSlice(s.key)}
                        onMouseLeave={() => setHoveredSlice(null)}
                        onClick={() => onSelectCategory(s.key)}
                        className={`flex snap-start cursor-pointer items-center justify-between gap-2 rounded-xl border px-3 py-2 text-[12px] transition-all ${
                          active
                            ? "border-[#11161a]/30 bg-[#f4f5f1]"
                            : "border-[#11161a]/8 bg-white hover:bg-[#f4f5f1]"
                        }`}
                      >
                        <span className="inline-flex min-w-0 items-center gap-2 font-mono font-semibold text-[#11161a]">
                          <i
                            className="inline-block h-2 w-2 shrink-0 rounded-full"
                            style={{ background: s.color }}
                          />
                          <span className="truncate">{s.label}</span>
                        </span>
                        <span className="tabular shrink-0 font-mono text-[#3f4b54]">
                          <strong>{formatNumber(s.count, lang)}</strong>{" "}
                          <span className="ml-1 text-[#5a6670]">{s.pct}%</span>
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>
          </article>

          {/* Growth & Velocity Index (Derived 100% from Publication Timeline) */}
          <article className="flex flex-col justify-between rounded-[22px] border border-[#11161a]/10 bg-white p-6 shadow-[var(--shadow-sm)]">
            <div className="mb-4">
              <span className="mb-1 inline-block font-mono text-[11px] font-semibold tracking-[0.12em] text-[#1f4be6] uppercase">
                {dict.charts.velocityKicker} ({periodRangeTag})
              </span>
              <h3 className="m-0 font-serif text-[1.45rem] font-normal text-[#11161a]">
                {dict.charts.velocityTitle}
              </h3>
              <p className="mt-1 mb-0 text-[13px] text-[#5a6670]">{dict.charts.velocityHint}</p>
            </div>

            {!velocityMetrics.rows.length ? (
              <div className="rounded-2xl border border-dashed border-[#11161a]/15 p-8 text-center text-sm text-[#5a6670]">
                {dict.common.noData}
              </div>
            ) : (
              <div className="flex flex-col gap-4">
                {/* Summary Strip */}
                <div className="grid grid-cols-3 gap-2.5">
                  <div className="rounded-2xl border border-[#11161a]/8 bg-[#f4f5f1] px-3.5 py-2.5">
                    <span className="flex items-center justify-between gap-1 font-mono text-[10px] font-semibold tracking-[0.05em] text-[#5a6670] uppercase">
                      <span>{dict.charts.velocityChange}</span>
                      <InfoTip text={dict.charts.velocityChangeInfo} />
                    </span>
                    <strong
                      className={`tabular font-serif text-[1.25rem] font-medium ${
                        velocityMetrics.overallChangePct === null
                          ? "text-[#11161a]"
                          : velocityMetrics.overallChangePct >= 0
                          ? "text-[#0b7a67]"
                          : "text-[#b91c1c]"
                      }`}
                    >
                      {velocityMetrics.overallChangePct === null
                        ? "—"
                        : `${velocityMetrics.overallChangePct >= 0 ? "+" : ""}${velocityMetrics.overallChangePct.toFixed(1)}%`}
                    </strong>
                  </div>

                  <div className="rounded-2xl border border-[#11161a]/8 bg-[#f4f5f1] px-3.5 py-2.5">
                    <span className="flex items-center justify-between gap-1 font-mono text-[10px] font-semibold tracking-[0.05em] text-[#5a6670] uppercase">
                      <span>{dict.charts.velocityAvg}</span>
                      <InfoTip text={dict.charts.velocityAvgInfo} />
                    </span>
                    <strong className="tabular font-serif text-[1.25rem] font-medium text-[#11161a]">
                      {formatNumber(velocityMetrics.avgPerPeriod, lang)}
                      <small className="ml-1 font-mono text-[10.5px] font-normal text-[#5a6670]">
                        {granularity === "month"
                          ? dict.charts.velocityPerMonth
                          : dict.charts.velocityPerYear}
                      </small>
                    </strong>
                  </div>

                  <div className="rounded-2xl border border-[#11161a]/8 bg-[#f4f5f1] px-3.5 py-2.5">
                    <span className="flex items-center justify-between gap-1 font-mono text-[10px] font-semibold tracking-[0.05em] text-[#5a6670] uppercase">
                      <span>{dict.charts.velocityPeak}</span>
                      <InfoTip text={dict.charts.velocityPeakInfo} />
                    </span>
                    <strong className="tabular block truncate font-serif text-[1.15rem] font-medium text-[#11161a]">
                      {velocityMetrics.peakLabel}
                    </strong>
                    <span className="tabular font-mono text-[10.5px] text-[#5a6670]">
                      {formatNumber(velocityMetrics.peakCount, lang)} {dict.common.papersUnit}
                    </span>
                  </div>
                </div>

                {/* Per-Discipline Velocity Cards */}
                <div className="flex flex-col gap-2.5">
                  {velocityMetrics.rows.map((r) => {
                    const selected = domain === r.domain;
                    const deltaPositive = (r.changePct ?? 0) >= 0;
                    const sparkD = buildVelocitySparkline(r.values);
                    return (
                      <button
                        key={r.domain}
                        type="button"
                        onClick={() => onSelectDomain(selected ? "all" : r.domain)}
                        className={`flex w-full cursor-pointer items-center justify-between gap-3 rounded-2xl border p-3.5 text-left transition-all ${
                          selected
                            ? "border-[#11161a] bg-[#f8f9f6] shadow-[var(--shadow-sm)]"
                            : "border-[#11161a]/10 bg-white hover:border-[#11161a]/25 hover:bg-[#f4f5f1]/65"
                        }`}
                      >
                        <div className="min-w-0 flex-1">
                          <div className="flex items-center gap-2">
                            <i
                              className="inline-block h-2.5 w-2.5 shrink-0 rounded-full"
                              style={{ background: r.color }}
                            />
                            <span className="truncate font-serif text-[1.1rem] font-medium text-[#11161a]">
                              {r.label}
                            </span>
                            <InfoTip text={dict.charts.velocityDisciplineInfo} />
                            {r.changePct !== null && (
                              <span
                                className={`tabular rounded-full px-2 py-0.5 font-mono text-[10.5px] font-semibold ${
                                  deltaPositive
                                    ? "bg-[#0b7a67]/12 text-[#0b7a67]"
                                    : "bg-[#b91c1c]/12 text-[#b91c1c]"
                                }`}
                              >
                                {deltaPositive ? "+" : ""}
                                {r.changePct.toFixed(1)}%
                              </span>
                            )}
                          </div>

                          <div className="mt-1.5 flex flex-wrap items-center gap-x-3 gap-y-0.5 font-mono text-[11px] text-[#5a6670]">
                            <span className="tabular">
                              Avg: <strong className="text-[#11161a]">{formatNumber(r.avg, lang)}</strong>
                              {granularity === "month"
                                ? dict.charts.velocityPerMonth
                                : dict.charts.velocityPerYear}
                            </span>
                            <span className="tabular">
                              Peak: <strong className="text-[#11161a]">{r.peakLabel}</strong> (
                              {formatNumber(r.peakVal, lang)})
                            </span>
                          </div>
                        </div>

                        <svg
                          viewBox="0 0 104 30"
                          className="hidden h-[30px] w-[104px] shrink-0 sm:block"
                          aria-hidden="true"
                        >
                          <path
                            d={sparkD}
                            fill="none"
                            stroke={r.color}
                            strokeWidth="2.2"
                            strokeLinecap="round"
                            strokeLinejoin="round"
                          />
                        </svg>
                      </button>
                    );
                  })}
                </div>
              </div>
            )}
          </article>
        </div>
      </div>
    </section>
  );
}
