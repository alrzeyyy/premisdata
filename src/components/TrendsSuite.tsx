"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import type { SubcategoriesRangeResponse } from "@/lib/api";
import { ARXIV_SUBCATEGORIES, getSubcategoriesByDomain } from "@/lib/arxiv-categories";
import { SubfieldGuide } from "./SubfieldGuide";
import { I18N, domainLabel, formatDate, formatNumber, getLocale } from "@/lib/i18n";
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

const chartModes = ["spline", "stream", "bar"] as const satisfies readonly ChartType[];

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

function periodChange(previous: number | undefined, current: number | undefined) {
  return previous && current !== undefined ? (current - previous) / previous : null;
}

function momentumTone(change: number | null) {
  if (change === null || Math.abs(change) < 0.0005) return "bg-[#edf0e9] text-ink-muted";
  if (change < -0.2) return "bg-[#9a4d24] text-white";
  if (change < 0) return "bg-[#f6ddca] text-[#713819]";
  if (change >= 0.2) return "bg-[#196449] text-white";
  return "bg-[#d6ecdc] text-[#174f3b]";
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
  const chartModeLabels = [dict.charts.modeSpline, dict.charts.modeStream, dict.charts.modeBar];
  const chartModeIndex = chartModes.indexOf(chartType);

  // Hover states for interactive charts
  const [hoveredPeriod, setHoveredPeriod] = useState<string | null>(null);
  const [momentumCell, setMomentumCell] = useState<{ field: DomainFilter; period: string } | null>(null);
  const [selectedPeriod, setSelectedPeriod] = useState<string | null>(null);
  const [timelineWidth, setTimelineWidth] = useState(920);
  const [hoveredLegend, setHoveredLegend] = useState<string | null>(null);
  const [hoveredSlice, setHoveredSlice] = useState<string | null>(null);

  const timelineStageRef = useRef<HTMLDivElement | null>(null);
  const chartGesture = useRef<{ pointerId: number; x: number; y: number; inspect: boolean; switched: boolean } | null>(null);
  const chartWheel = useRef({ lastAt: -Infinity, distance: 0, switched: false });
  const timelineSvgRef = useRef<SVGSVGElement | null>(null);
  const catCarouselRef = useRef<HTMLDivElement | null>(null);

  const scopePills: { key: DomainFilter; label: string; count: number; dotClass?: string }[] = [
    { key: "all", label: dict.scope.all, count: scopePeriodTotals.all },
    { key: "cs", label: dict.domains.cs, count: scopePeriodTotals.cs, dotClass: "bg-[#196449]" },
    { key: "math", label: dict.domains.math, count: scopePeriodTotals.math, dotClass: "bg-[#9a4d24]" },
    {
      key: "stat",
      label: dict.domains.stat,
      count: scopePeriodTotals.stat,
      dotClass: "bg-[#276c79]",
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

  useEffect(() => {
    const stage = timelineStageRef.current;
    if (!stage) return;
    const observer = new ResizeObserver(([entry]) => {
      setTimelineWidth(Math.max(240, Math.floor(entry.contentRect.width)));
    });
    observer.observe(stage);
    return () => observer.disconnect();
  }, []);

  const W = timelineWidth;
  const H = W < 520 ? 230 : 330;
  const pad = { top: 20, right: 27, bottom: 36, left: W < 520 ? 56 : 66 };
  const periodIndex = weeks.indexOf(hoveredPeriod ?? selectedPeriod ?? "");
  const hoveredWeek = periodIndex < 0 ? null : periodIndex;
  const labelCount = Math.min(weeks.length, 10, Math.max(2, Math.floor((W - pad.left - pad.right) / 62) + 1));
  const xTicks = new Set(Array.from(
    { length: labelCount },
    (_, index) => labelCount <= 1 ? 0 : Math.round(index * (weeks.length - 1) / (labelCount - 1)),
  ));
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

  const barSlotW = plotW / Math.max(1, weeks.length);
  const groupW = Math.min(66, barSlotW * 0.72);
  const barGap = Math.min(4, groupW * 0.12);
  const singleW = (groupW - barGap * (series.length - 1)) / Math.max(1, series.length);
  const xFor = (i: number) => {
    if (isBar) return pad.left + (i + 0.5) * barSlotW;
    return weeks.length <= 1 ? pad.left + plotW / 2 : pad.left + (i / (weeks.length - 1)) * plotW;
  };
  const barX = (period: number, seriesIndex: number) =>
    xFor(period) - groupW / 2 + seriesIndex * (singleW + barGap);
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
    if (isBar || !weeks.length || !series.length) return map;

    if (isStream) {
      const acc = weeks.map(() => 0);
      series.forEach((s) => {
        weeks.forEach((_, wi) => {
          const nextVal = acc[wi] + (s.values[wi] || 0);
          acc[wi] = nextVal;
          map[wi].push({ x: xFor(wi), y: yFor(nextVal), color: s.color, key: s.key });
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
  }, [weeks, series, isStream, isBar, yMax, plotW, plotH]);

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

  const totalCats = catItems.reduce((sum, c) => sum + c.paper_count, 0);
  const categoryDenominator = Math.max(1, totalCats);

  const slices = catItems.map((c, idx) => {
    const rawPct = (c.paper_count / categoryDenominator) * 100;
    const pctLabel = rawPct > 0 && rawPct < 1 ? rawPct.toFixed(1) : String(Math.round(rawPct));
    const category = ARXIV_SUBCATEGORIES.find(({ code }) => code === c.primary_category);
    return {
      key: c.primary_category,
      label: (lang === "id" ? category?.nameId : category?.nameEn) ?? c.primary_category,
      count: c.paper_count,
      pct: pctLabel,
      color: SERIES_PALETTE[idx % SERIES_PALETTE.length],
      clickable: true,
    };
  });

  const activeSliceObj = hoveredSlice ? slices.find((s) => s.key === hoveredSlice) : null;

  const periodTotals = weeks.map((_, index) =>
    series.reduce((total, row) => total + (row.values[index] ?? 0), 0)
  );
  const peakIndex = periodTotals.indexOf(Math.max(...periodTotals));
  const avgPerPeriod = periodTotals.length
    ? Math.round(periodTotals.reduce((sum, total) => sum + total, 0) / periodTotals.length)
    : 0;
  const rangeChange = weeks.length > 1 ? periodChange(periodTotals[0], periodTotals.at(-1)) : null;
  const momentumRow = series.find((row) => row.domain === momentumCell?.field) ?? series[0];
  const chosenIndex = momentumCell && momentumRow?.domain === momentumCell.field ? weeks.indexOf(momentumCell.period) : -1;
  const momentumIndex = chosenIndex >= 0 ? chosenIndex : weeks.length - 1;
  const momentumPeriod = weeks[momentumIndex];
  const momentumValues = momentumRow?.values;
  const isId = lang === "id";
  const percent = new Intl.NumberFormat(getLocale(lang), {
    style: "percent",
    maximumFractionDigits: 1,
    signDisplay: "exceptZero",
  });
  const labelPeriod = (period: string) => formatTimelinePeriod(period, lang);

  const tooltipX = hoveredWeek === null ? 0 : xFor(hoveredWeek);
  const tooltipLeft = Math.max(0, tooltipX > W / 2 ? tooltipX - 232 : Math.min(W - 215, tooltipX + 17));

  const stepChartMode = useCallback((direction: -1 | 1) => {
    const nextIndex = (chartModeIndex + direction + chartModes.length) % chartModes.length;
    setHoveredPeriod(null);
    onChangeChartType(chartModes[nextIndex]);
  }, [chartModeIndex, onChangeChartType]);

  useEffect(() => {
    const stage = timelineStageRef.current;
    if (!stage) return;

    const onWheel = (event: WheelEvent) => {
      if (event.ctrlKey || (!event.shiftKey && Math.abs(event.deltaX) <= Math.abs(event.deltaY))) return;
      const delta = event.deltaX || event.deltaY;
      if (!delta) return;
      event.preventDefault();

      const gesture = chartWheel.current;
      if (event.timeStamp - gesture.lastAt > 180) {
        gesture.distance = 0;
        gesture.switched = false;
      }
      gesture.lastAt = event.timeStamp;
      if (gesture.switched) return;

      gesture.distance += delta * (event.deltaMode === 0 ? 1 : 40);
      if (Math.abs(gesture.distance) >= 36) {
        gesture.switched = true;
        stepChartMode(gesture.distance > 0 ? 1 : -1);
      }
    };
    stage.addEventListener("wheel", onWheel, { passive: false });
    return () => stage.removeEventListener("wheel", onWheel);
  }, [stepChartMode]);

  const periodAt = (clientX: number) => {
    const rect = timelineSvgRef.current?.getBoundingClientRect();
    if (!rect?.width || !weeks.length) return null;
    const ratio = (((clientX - rect.left) / rect.width) * W - pad.left) / plotW;
    const position = Math.min(1, Math.max(0, ratio));
    const index = isBar
      ? Math.min(weeks.length - 1, Math.floor(position * weeks.length))
      : Math.round(position * (weeks.length - 1));
    return weeks[index];
  };

  return (
    <section id="trends" className="bg-white border-b border-[#152922]/10 py-[clamp(48px,6vw,86px)]">
      <div className="mx-auto w-full max-w-[1320px] px-[clamp(16px,3vw,40px)]">
        {/* Header & KPIs */}
        <div className="mb-7 flex flex-wrap items-end justify-between gap-6">
          <div>
            <h2 className="m-0 font-heading text-[clamp(2.25rem,1.6rem+2.6vw,3.8rem)] leading-[1.1] font-normal tracking-[-0.025em] text-balance text-[#152922]">
              {dict.trends.title}
            </h2>
            <p className="mt-2.5 mb-0 max-w-[60ch] text-[15px] text-pretty text-[#344b42]">
              {dict.trends.subtitle}
            </p>
          </div>

          <div className="flex flex-wrap gap-2.5">
            <div className="flex flex-col rounded-2xl border border-[#152922]/10 bg-white px-4 py-2.5 shadow-[var(--shadow-sm)]">
              <span className="font-mono text-[10.5px] font-semibold tracking-[0.06em] text-[#4c6259] uppercase">
                Total ({periodRangeTag})
              </span>
              <strong className="tabular font-heading text-[1.85rem] leading-tight font-medium text-[#152922]">
                {formatNumber(dynamicPeriodTotal, lang)}
              </strong>
            </div>

            <div className="flex flex-col rounded-2xl border border-[#152922]/10 bg-white px-4 py-2.5 shadow-[var(--shadow-sm)]">
              <span className="font-mono text-[10.5px] font-semibold tracking-[0.06em] text-[#4c6259] uppercase">
                {dict.trends.kpiCats} ({domain === "all" ? dict.scope.all : domain.toUpperCase()})
              </span>
              <strong className="tabular font-heading text-[1.85rem] leading-tight font-medium text-[#152922]">
                {formatNumber(dynamicSubfieldCount, lang)}
              </strong>
            </div>

            <button
              type="button"
              onClick={() => {
                const kw = dynamicTopConcept?.keyword;
                if (kw) onSearchTopic(kw);
              }}
              className="flex cursor-pointer flex-col rounded-2xl border border-[#152922]/10 bg-white px-4 py-2.5 text-left shadow-[var(--shadow-sm)] transition-all hover:-translate-y-0.5 hover:border-[#196449]"
            >
              <span className="font-mono text-[10.5px] font-semibold tracking-[0.06em] text-[#4c6259] uppercase">
                {dict.trends.kpiTopTopic}
              </span>
              <strong className="font-heading text-[1.35rem] leading-tight font-medium text-[#196449]">
                {dynamicTopConcept?.keyword ?? "..."}
              </strong>
              {dynamicTopConcept && (
                <small className="tabular font-mono text-[10.5px] text-[#4c6259]">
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
                  className={`inline-flex cursor-pointer items-center gap-2 rounded-md border px-4 py-2 text-[13px] font-semibold transition-all ${
                    active
                      ? "border-[#152922] bg-[#152922] text-white shadow-[var(--shadow-sm)]"
                      : "border-[#152922]/12 bg-white text-[#344b42] hover:border-[#152922]/30 hover:text-[#152922]"
                  }`}
                >
                  {p.dotClass && (
                    <i className={`inline-block h-2 w-2 rounded-md ${p.dotClass}`} aria-hidden="true" />
                  )}
                  <span>{p.label}</span>
                  <em
                    className={`tabular rounded-md px-2 py-0.5 font-mono text-[11px] not-italic ${
                      active ? "bg-white/15 text-white" : "bg-[#f1f4ee] text-[#4c6259]"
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
        <article className="mb-5 min-w-0 rounded-[8px] border border-ink/12 bg-white p-3 sm:p-6 shadow-[var(--shadow-sm)]">
          <div className="mb-4 flex flex-wrap items-start justify-between gap-4">
            <div>
              <h3 className="m-0 font-heading text-[1.85rem] font-normal text-[#152922]">
                {granularity === "month"
                  ? `${dict.charts.timelineMonthly} (${monthYear})`
                  : `${dict.charts.timelineDomains} (${startYear}–${endYear})`}
              </h3>
              <p className="mt-1 mb-0 text-[13px] text-[#4c6259]">{dict.charts.timelineHint}</p>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              {/* Granularity Toggle: Yearly | Monthly */}
              <div
                className="inline-flex rounded-md border border-[#152922]/10 bg-[#f1f4ee] p-[3px]"
                role="group"
                aria-label="Timeline granularity"
              >
                {(["year", "month"] as const).map((g) => (
                  <button
                    key={g}
                    type="button"
                    onClick={() => onChangeGranularity(g)}
                    className={`cursor-pointer rounded-md px-3 py-1 text-[12px] font-semibold transition-all ${
                      granularity === g
                        ? "bg-white text-[#152922] shadow-xs"
                        : "bg-transparent text-[#4c6259] hover:text-[#152922]"
                    }`}
                  >
                    {g === "year" ? dict.charts.granularityYear : dict.charts.granularityMonth}
                  </button>
                ))}
              </div>

              {/* Dynamic Range Picker */}
              {granularity === "year" ? (
                <div className="inline-flex items-center gap-1.5 rounded-md border border-[#152922]/12 bg-[#f1f4ee] px-2.5 py-1">
                  <select
                    value={startYear}
                    onChange={(e) => {
                      const nextStart = Number(e.target.value);
                      onChangeYearRange(nextStart, Math.max(nextStart, endYear));
                    }}
                    aria-label="Start year"
                    className="tabular cursor-pointer border-none bg-transparent font-mono text-[12px] font-semibold text-[#152922] focus:outline-none"
                  >
                    {YEAR_OPTIONS.map((y) => (
                      <option key={y} value={y}>
                        {y}
                      </option>
                    ))}
                  </select>
                  <span className="font-mono text-[11px] text-[#4c6259]">
                    {dict.charts.rangeTo}
                  </span>
                  <select
                    value={endYear}
                    onChange={(e) => {
                      const nextEnd = Number(e.target.value);
                      onChangeYearRange(Math.min(startYear, nextEnd), nextEnd);
                    }}
                    aria-label="End year"
                    className="tabular cursor-pointer border-none bg-transparent font-mono text-[12px] font-semibold text-[#152922] focus:outline-none"
                  >
                    {YEAR_OPTIONS.map((y) => (
                      <option key={y} value={y}>
                        {y}
                      </option>
                    ))}
                  </select>
                </div>
              ) : (
                <div className="inline-flex flex-wrap items-center gap-1.5 rounded-md border border-[#152922]/12 bg-[#f1f4ee] px-2.5 py-1">
                  <select
                    value={monthYear}
                    onChange={(e) => onChangeMonthYear(Number(e.target.value))}
                    aria-label="Year for monthly view"
                    className="tabular cursor-pointer border-none bg-transparent pr-1 font-mono text-[12px] font-semibold text-[#196449] focus:outline-none"
                  >
                    {YEAR_OPTIONS.map((y) => (
                      <option key={y} value={y}>
                        {y}
                      </option>
                    ))}
                  </select>
                  <span className="text-[#152922]/20" aria-hidden="true">
                    |
                  </span>
                  <select
                    value={startMonth}
                    onChange={(e) => {
                      const nextStart = Number(e.target.value);
                      onChangeMonthRange(nextStart, Math.max(nextStart, endMonth));
                    }}
                    aria-label="Start month"
                    className="cursor-pointer border-none bg-transparent font-mono text-[12px] font-semibold text-[#152922] focus:outline-none"
                  >
                    {MONTH_OPTIONS.map((m) => (
                      <option key={m} value={m}>
                        {formatMonthName(m, lang)}
                      </option>
                    ))}
                  </select>
                  <span className="font-mono text-[11px] text-[#4c6259]">
                    {dict.charts.rangeTo}
                  </span>
                  <select
                    value={endMonth}
                    onChange={(e) => {
                      const nextEnd = Number(e.target.value);
                      onChangeMonthRange(Math.min(startMonth, nextEnd), nextEnd);
                    }}
                    aria-label="End month"
                    className="cursor-pointer border-none bg-transparent font-mono text-[12px] font-semibold text-[#152922] focus:outline-none"
                  >
                    {MONTH_OPTIONS.map((m) => (
                      <option key={m} value={m}>
                        {formatMonthName(m, lang)}
                      </option>
                    ))}
                  </select>
                </div>
              )}


            </div>
          </div>

          <div className="mb-1 flex flex-wrap items-center justify-between gap-x-3 gap-y-1 text-xs text-ink-muted">
            <span id="chart-swipe-hint">{lang === "id" ? "Geser grafik ke kiri atau kanan" : "Swipe the chart left or right"}</span>
            <span role="status" className="font-semibold text-accent">{chartModeLabels[chartModeIndex]}</span>
          </div>

          <div
            ref={timelineStageRef}
            tabIndex={0}
            role="group"
            aria-label={lang === "id" ? "Jenis grafik" : "Chart style"}
            aria-describedby="chart-swipe-hint"
            onKeyDown={(event) => {
              if (event.target !== event.currentTarget || (event.key !== "ArrowLeft" && event.key !== "ArrowRight")) return;
              event.preventDefault();
              stepChartMode(event.key === "ArrowRight" ? 1 : -1);
            }}
            onPointerDown={(event) => {
              if (!event.isPrimary || event.button !== 0) return;
              const inspect = event.target instanceof Element && event.target.hasAttribute("data-chart-plot");
              chartGesture.current = { pointerId: event.pointerId, x: event.clientX, y: event.clientY, inspect, switched: false };
              event.currentTarget.setPointerCapture(event.pointerId);
            }}
            onPointerMove={(event) => {
              const start = chartGesture.current;
              if (!start || start.switched || start.pointerId !== event.pointerId) return;
              const dx = event.clientX - start.x;
              const dy = event.clientY - start.y;
              if (Math.abs(dx) >= 24 && Math.abs(dx) > Math.abs(dy) * 1.25) {
                start.switched = true;
                stepChartMode(dx < 0 ? 1 : -1);
              }
            }}
            onPointerUp={(event) => {
              const start = chartGesture.current;
              if (!start || start.pointerId !== event.pointerId) return;
              chartGesture.current = null;
              const dx = event.clientX - start.x;
              const dy = event.clientY - start.y;
              if (start.switched) return;
              if (Math.abs(dx) >= 24 && Math.abs(dx) > Math.abs(dy) * 1.25) {
                stepChartMode(dx < 0 ? 1 : -1);
              } else if (start.inspect && Math.hypot(dx, dy) <= 8) {
                const period = periodAt(event.clientX);
                setSelectedPeriod((previous) => previous === period ? null : period);
              }
            }}
            onLostPointerCapture={(event) => {
              if (chartGesture.current?.pointerId === event.pointerId) chartGesture.current = null;
            }}
            className="relative w-full cursor-grab touch-pan-y select-none rounded-sm active:cursor-grabbing"
          >
            <svg
              ref={timelineSvgRef}
              className="block h-auto w-full"
              viewBox={`0 0 ${W} ${H}`}
              preserveAspectRatio="xMidYMid meet"
              role="img"
              aria-label={dict.charts.timelineLabel}
            >
              {!weeks.length || !series.length ? (
                <text x={W / 2} y={H / 2} textAnchor="middle" fill="#4c6259" fontSize={W < 520 ? 10 : 13}>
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

                  {isBar && hoveredWeek !== null && (
                    <rect
                      x={xFor(hoveredWeek) - barSlotW * 0.44}
                      y={pad.top}
                      width={barSlotW * 0.88}
                      height={plotH}
                      rx={Math.min(10, barSlotW * 0.12)}
                      fill="#edf5ee"
                      aria-hidden="true"
                      pointerEvents="none"
                    />
                  )}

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
                          stroke={`rgba(21,41,34,${i === 0 ? "0.14" : "0.06"})`}
                          strokeDasharray={i === 0 || isBar ? undefined : "3 5"}
                        />
                        <text
                          x={pad.left - 10}
                          y={(y + 4).toFixed(1)}
                          textAnchor="end"
                          fill="#4c6259"
                          fontSize={W < 520 ? 10 : 12}
                        >
                          {formatNumber(val, lang)}
                        </text>
                      </g>
                    );
                  })}

                  {/* X Axis labels */}
                  {weeks.map((w, i) => {
                    if (!xTicks.has(i)) return null;
                    return (
                      <text
                        key={w}
                        x={xFor(i).toFixed(1)}
                        y={H - 14}
                        textAnchor="middle"
                        fill="#4c6259"
                        fontSize={W < 520 ? 10 : 12}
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
                      return series.map((s, sIdx) => {
                        const muted = activeFocusSeries && activeFocusSeries !== s.key;
                        return (
                          <g key={s.key} opacity={muted ? 0.14 : 1}>
                            {weeks.map((w, wi) => {
                              const bx = barX(wi, sIdx);
                              const by = yFor(s.values[wi] || 0);
                              const bh = Math.max(0, baseY - by);
                              const rx = Math.min(5, singleW / 2, bh / 2);
                              return (
                                <rect
                                  key={w}
                                  x={bx.toFixed(1)}
                                  y={by.toFixed(1)}
                                  width={singleW.toFixed(1)}
                                  height={bh.toFixed(1)}
                                  rx={rx.toFixed(1)}
                                  fill={s.color}
                                  fillOpacity={hoveredWeek === null || hoveredWeek === wi ? 1 : 0.65}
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
                  {!isBar && hoveredWeek !== null && (
                    <g pointerEvents="none">
                      <line
                        x1={xFor(hoveredWeek).toFixed(1)}
                        y1={pad.top}
                        x2={xFor(hoveredWeek).toFixed(1)}
                        y2={baseY}
                        stroke="#152922"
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
                    data-chart-plot
                    onPointerMove={(event) => {
                      if (!chartGesture.current && event.pointerType !== "touch") setHoveredPeriod(periodAt(event.clientX));
                    }}
                    onPointerLeave={() => setHoveredPeriod(null)}
                  />
                </>
              )}
            </svg>

            {/* Floating Tooltip */}
            {hoveredWeek !== null && weeks[hoveredWeek] && (
              <div
                style={{ left: tooltipLeft }}
                className={`pointer-events-none absolute top-1 z-10 w-[215px] max-w-full rounded-xl border border-ink/12 bg-white/95 p-3 text-xs shadow-[var(--shadow-md)] backdrop-blur-md ${isBar ? "border-t-2 border-t-accent/70 max-sm:static max-sm:mt-2 max-sm:w-full max-sm:shadow-none" : ""}`}
                role="status"
                aria-live="polite"
              >
                <div className="mb-1.5 flex items-center justify-between gap-3 border-b border-[#152922]/10 pb-1.5 text-[11.5px]">
                  <span className="font-mono text-[#4c6259]">
                    {formatTimelinePeriod(weeks[hoveredWeek], lang)}
                  </span>
                  <strong className="tabular text-[#152922]">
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
                      <span className="inline-flex items-center gap-1.5 text-[#344b42]">
                        <i
                          className="inline-block h-2 w-2 rounded-md"
                          style={{ background: r.color }}
                        />
                        {r.label}
                      </span>
                      <span className="tabular font-mono font-semibold text-[#152922]">
                        {formatNumber(r.value, lang)}
                      </span>
                    </div>
                  ))}
              </div>
            )}
          </div>

          {weeks.length > 0 && (
            <label className="mt-3 flex flex-wrap items-center gap-2 text-sm font-medium text-ink-secondary">
              {dict.charts.periodLabel}
              <select
                value={selectedPeriod && weeks.includes(selectedPeriod) ? selectedPeriod : ""}
                onChange={(event) => setSelectedPeriod(event.target.value || null)}
                className="min-h-11 max-w-full rounded-lg border border-ink/15 bg-mineral px-2.5 text-[16px] text-ink sm:text-sm"
              >
                <option value="">–</option>
                {weeks.map((period) => <option key={period} value={period}>{formatTimelinePeriod(period, lang)}</option>)}
              </select>
            </label>
          )}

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
                  className={`inline-flex cursor-pointer items-center gap-2 rounded-md border px-3 py-1.5 text-[12px] transition-all ${
                    isolated
                      ? "border-[#152922] bg-[#152922] text-white"
                      : muted
                      ? "border-[#152922]/10 bg-[#f1f4ee] opacity-45"
                      : "border-[#152922]/10 bg-[#f1f4ee] text-[#152922] hover:border-[#152922]/30"
                  }`}
                >
                  <i className="inline-block h-2 w-2 rounded-md" style={{ background: s.color }} />
                  <span>{s.displayLabel}</span>
                  <strong className="tabular font-mono text-[11px]">{formatNumber(sum, lang)}</strong>
                </button>
              );
            })}
          </div>
        </article>

        {/* VIZ 2 & 3 SPLIT GRID */}
        <div className="grid grid-cols-[minmax(0,1fr)] gap-4 xl:grid-cols-2">
          {/* Sub-field Distribution Ribbon + Ring */}
          <article className="flex flex-col justify-between rounded-[8px] border border-[#152922]/10 bg-white p-6 shadow-[var(--shadow-sm)]">
            <div className="mb-4">
              <p className="mb-1 font-mono text-[11px] font-semibold tracking-[0.06em] text-accent uppercase">
                {dict.charts.distKicker} ({periodRangeTag})
              </p>
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h3 className="m-0 font-heading text-[1.85rem] font-normal text-[#152922]">
                  {dict.charts.distTitle}
                </h3>
                <SubfieldGuide lang={lang} />
              </div>
              <p className="mt-1 mb-0 text-[13px] text-[#4c6259]">{dict.charts.distHint}</p>
              {subcategoriesRange?.status === "preparing" ? (
                <div className="mt-4 max-w-xs">
                  <div role="status" className="mb-1.5 flex items-baseline justify-between gap-2 text-xs text-ink-muted">
                    <span>{subcategoriesRange.rateLimited ? dict.charts.rateLimitedNote : dict.charts.preparingSubcats}</span>
                    <span className="tabular shrink-0 text-accent">
                      {formatNumber(subcategoriesRange.readyCount, lang)} / {formatNumber(subcategoriesRange.totalCount, lang)}
                    </span>
                  </div>
                  <progress
                    aria-label={dict.charts.preparingSubcats}
                    max={Math.max(1, subcategoriesRange.totalCount)}
                    value={subcategoriesRange.readyCount}
                    className="block h-1 w-full appearance-none overflow-hidden rounded-full bg-mineral-subtle [&::-moz-progress-bar]:bg-accent [&::-webkit-progress-bar]:bg-mineral-subtle [&::-webkit-progress-value]:rounded-full [&::-webkit-progress-value]:bg-accent"
                  />
                </div>
              ) : subcategoriesRange?.rateLimited && (
                <p className="mt-2 text-xs text-ink-muted">{dict.charts.rateLimitedNote}</p>
              )}
            </div>

            {/* Proportional Ribbon */}
            <div
              className="mb-5 flex h-3.5 w-full gap-[3px] overflow-hidden rounded-md bg-[#f1f4ee] p-0.5"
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
                  className={`h-full rounded-md border-none transition-opacity ${
                    s.clickable ? "cursor-pointer" : "cursor-default"
                  } ${hoveredSlice && hoveredSlice !== s.key ? "opacity-35" : "opacity-100"}`}
                />
              ))}
            </div>

            <div className="grid grid-cols-1 items-center gap-5 sm:grid-cols-[200px_1fr]">
              <figure className="mx-auto w-[200px]">
                <div className="relative h-[200px] w-[200px]">
                  <svg className="h-full w-full" viewBox="0 0 240 240" role="img" aria-label={dict.charts.distLabel}>
                    <circle
                      cx="120"
                      cy="120"
                      r="88"
                      fill="none"
                      stroke="rgba(21,41,34,0.06)"
                      strokeWidth="18"
                    />
                    {(() => {
                      const r = 88;
                      const circ = 2 * Math.PI * r;
                      const gap = slices.length > 10 ? 2.5 : 6;
                      let cursor = 0;
                      return slices.map((s) => {
                        const rawLen = (s.count / categoryDenominator) * circ;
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
                  <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center gap-1.5 text-center">
                    <strong className="tabular font-heading text-[1.9rem] leading-none font-medium text-ink">
                      {activeSliceObj ? `${activeSliceObj.pct}%` : formatNumber(totalCats, lang)}
                    </strong>
                    <span className="tabular text-xs text-ink-muted">
                      {activeSliceObj && `${formatNumber(activeSliceObj.count, lang)} `}
                      {dict.common.papersUnit}
                    </span>
                  </div>
                </div>
                <figcaption className="flex min-h-12 items-center justify-center px-2 text-center text-sm leading-tight font-semibold text-ink-secondary">
                  {activeSliceObj?.label ?? dict.charts.distLabel}
                </figcaption>
              </figure>

              <div className="min-w-0">
                <div className="mb-2 flex items-center justify-between gap-2">
                  <span className="tabular font-mono text-[11px] font-semibold text-[#4c6259]">
                    {slices.length} {dict.common.subfieldsUnit}
                  </span>
                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() =>
                        catCarouselRef.current?.scrollBy({ left: -210, behavior: "smooth" })
                      }
                      aria-label={dict.a11y.prevSlide}
                      className="inline-flex h-7 w-7 cursor-pointer items-center justify-center rounded-md border border-[#152922]/15 bg-[#f1f4ee] text-[#152922] transition-colors hover:border-[#152922] hover:bg-[#152922] hover:text-white"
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
                      className="inline-flex h-7 w-7 cursor-pointer items-center justify-center rounded-md border border-[#152922]/15 bg-[#f1f4ee] text-[#152922] transition-colors hover:border-[#152922] hover:bg-[#152922] hover:text-white"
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
                  className="no-scrollbar grid snap-x snap-mandatory grid-flow-col auto-cols-[minmax(230px,1fr)] grid-rows-4 gap-1.5 overflow-x-auto pb-1"
                >
                  {slices.map((s) => {
                    const active = hoveredSlice === s.key;
                    return (
                      <button
                        key={s.key}
                        type="button"
                        onMouseEnter={() => setHoveredSlice(s.key)}
                        onMouseLeave={() => setHoveredSlice(null)}
                        onFocus={() => setHoveredSlice(s.key)}
                        onBlur={() => setHoveredSlice(null)}
                        onClick={() => onSelectCategory(s.key)}
                        className={`flex snap-start cursor-pointer items-center justify-between gap-2 rounded-xl border px-3 py-2 text-[12px] transition-all ${
                          active
                            ? "border-[#152922]/30 bg-[#f1f4ee]"
                            : "border-[#152922]/8 bg-white hover:bg-[#f1f4ee]"
                        }`}
                      >
                        <span className="inline-flex min-w-0 items-center gap-2 text-left font-semibold text-[#152922]">
                          <i
                            className="inline-block h-2 w-2 shrink-0 rounded-md"
                            style={{ background: s.color }}
                          />
                          <span className="leading-snug [overflow-wrap:anywhere]">{s.label}</span>
                        </span>
                        <span className="tabular shrink-0 font-mono text-[#344b42]">
                          <strong>{formatNumber(s.count, lang)}</strong>{" "}
                          <span className="ml-1 text-[#4c6259]">{s.pct}%</span>
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>
          </article>

          <article className="min-w-0 overflow-hidden rounded-xl border border-ink/12 bg-white shadow-[var(--shadow-sm)] xl:col-span-2">
            <header className="border-b border-ink/10 px-4 py-5 sm:px-6">
              <p className="mb-1 font-mono text-xs font-semibold text-accent">{periodRangeTag}</p>
              <h3 className="font-heading text-3xl tracking-tight text-ink">{dict.charts.velocityTitle}</h3>
              <p className="mt-1 text-sm text-ink-muted">
                {isId ? "Lihat perubahan dari satu periode ke periode berikutnya." : "See how publication counts changed from one period to the next."}
              </p>
            </header>

            {series.length && weeks.length ? (
              <div className="grid min-w-0 lg:grid-cols-[minmax(220px,0.75fr)_minmax(0,2fr)]">
                <aside className="bg-ink p-5 text-white sm:p-6">
                  <p className="text-sm text-white/75">{dict.charts.velocityChange}</p>
                  <p className="mt-1 font-heading text-[clamp(2.6rem,4.5vw,4.5rem)] leading-none tracking-tight text-[#bbebc8] tabular-nums">
                    {rangeChange === null ? "—" : percent.format(rangeChange)}
                  </p>
                  <p className="mt-2 text-xs text-white/70">{labelPeriod(weeks[0])} → {labelPeriod(weeks[weeks.length - 1])}</p>
                  <dl className="mt-5 grid gap-3 border-t border-white/20 pt-4 sm:grid-cols-2 lg:grid-cols-1">
                    <div>
                      <dt className="text-xs text-white/70">{dict.charts.velocityAvg}</dt>
                      <dd className="mt-1 text-lg font-semibold tabular-nums">
                        {formatNumber(avgPerPeriod, lang)} <span className="text-xs font-normal text-white/75">{granularity === "month" ? dict.charts.velocityPerMonth : dict.charts.velocityPerYear}</span>
                      </dd>
                    </div>
                    <div>
                      <dt className="text-xs text-white/70">{dict.charts.velocityPeak}</dt>
                      <dd className="mt-1 text-lg font-semibold tabular-nums">{labelPeriod(weeks[peakIndex])}</dd>
                      <dd className="text-xs text-white/75">{formatNumber(periodTotals[peakIndex], lang)} {dict.common.papersUnit}</dd>
                    </div>
                  </dl>
                </aside>
                <div className="min-w-0 p-4 sm:p-6">
                  <div className="scroll-strip overflow-x-auto pb-2">
                    <table className="w-full border-separate border-spacing-1 text-left text-xs">
                      <thead>
                        <tr>
                          <th scope="col" className="sticky left-0 z-10 bg-white px-2 text-ink-muted">{isId ? "Bidang" : "Field"}</th>
                          {weeks.map((period) => <th key={period} scope="col" className="min-w-[4.25rem] whitespace-nowrap px-1 py-2 text-center text-ink-muted">{labelPeriod(period)}</th>)}
                        </tr>
                      </thead>
                      <tbody>
                        {series.map((row) => (
                          <tr key={row.domain}>
                            <th scope="row" className="sticky left-0 z-10 min-w-24 bg-white px-2 text-ink sm:min-w-32">
                              <span className="mr-1.5 inline-block size-2 rounded-full" style={{ backgroundColor: row.color }} aria-hidden="true" />
                              {row.displayLabel}
                            </th>
                            {weeks.map((period, index) => {
                              const change = periodChange(row.values[index - 1], row.values[index]);
                              const selected = momentumRow?.domain === row.domain && momentumIndex === index;
                              const value = index === 0 ? (isId ? "Awal" : "Start") : change === null ? "—" : percent.format(change);
                              return (
                                <td key={period}>
                                  <button
                                    type="button"
                                    aria-pressed={selected}
                                    aria-label={`${row.displayLabel}, ${labelPeriod(period)}, ${value}`}
                                    onClick={() => setMomentumCell({ field: row.domain, period })}
                                    className={`min-h-12 w-full cursor-pointer rounded-md px-2 font-semibold tabular-nums transition-shadow hover:ring-2 hover:ring-inset hover:ring-ink/35 ${momentumTone(change)} ${selected ? "ring-2 ring-inset ring-ink" : ""}`}
                                  >
                                    {value}
                                  </button>
                                </td>
                              );
                            })}
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                  <div className="mt-2 flex flex-wrap gap-x-4 gap-y-2 text-xs text-ink-muted">
                    <span><i aria-hidden="true" className="mr-1 inline-block size-2 rounded-sm bg-[#196449]" />{isId ? "Naik" : "Increase"}</span>
                    <span><i aria-hidden="true" className="mr-1 inline-block size-2 rounded-sm bg-[#9a4d24]" />{isId ? "Turun" : "Decrease"}</span>
                  </div>
                  {momentumRow && momentumValues && momentumPeriod && (
                    <div role="status" className="mt-4 rounded-lg border border-ink/10 bg-mineral p-3 sm:p-4">
                      <p className="font-semibold text-ink">
                        {momentumRow.displayLabel} <span className="ml-1 text-sm font-normal text-ink-muted">· {labelPeriod(momentumPeriod)}</span>
                      </p>
                      <p className="mt-1 flex flex-wrap items-baseline gap-x-2 text-sm text-ink-muted tabular-nums">
                        {momentumIndex > 0 && <span>{labelPeriod(weeks[momentumIndex - 1])}: {formatNumber(momentumValues[momentumIndex - 1], lang)} <span aria-hidden="true">→</span></span>}
                        <span><strong className="text-ink">{formatNumber(momentumValues[momentumIndex], lang)}</strong> {dict.common.papersUnit}</span>
                      </p>
                    </div>
                  )}
                </div>
              </div>
            ) : (
              <p className="px-6 py-8 text-center text-sm text-ink-muted">{dict.common.noData}</p>
            )}
          </article>
        </div>
      </div>
    </section>
  );
}
