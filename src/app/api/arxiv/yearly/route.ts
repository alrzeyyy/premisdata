import { NextRequest, NextResponse } from "next/server";
import { DOMAIN_COLORS, type DomainFilter, type DomainKey, type TrendSeries } from "@/lib/types";

const DOMAIN_KEYS: readonly DomainKey[] = ["cs", "math", "stat"];
const ARXIV_YEAR_BASE = "https://arxiv.org/year";

const MONTH_MAP: Record<string, number> = {
  jan: 1,
  feb: 2,
  mar: 3,
  apr: 4,
  may: 5,
  jun: 6,
  jul: 7,
  aug: 8,
  sep: 9,
  oct: 10,
  nov: 11,
  dec: 12,
};

interface CachedYearData {
  fetchedAt: number;
  total: number;
  byMonth: Record<number, number>;
}

const yearCache = new Map<string, CachedYearData>();

async function fetchYearStats(domain: DomainKey, year: number): Promise<CachedYearData> {
  const key = `${domain}:${year}`;
  const ttlMs = year < new Date().getFullYear() ? 24 * 60 * 60 * 1000 : 60 * 60 * 1000;
  const cached = yearCache.get(key);
  if (cached && Date.now() - cached.fetchedAt < ttlMs) {
    return cached;
  }

  const url = `${ARXIV_YEAR_BASE}/${domain}/${year}`;
  const res = await fetch(url, {
    headers: {
      "User-Agent": "PREMISDATA-ArXivRadar/1.0 (Yearly Archive Totals)",
    },
    cache: "no-store",
  });

  if (!res.ok) {
    throw new Error(`arXiv year archive HTTP ${res.status}`);
  }

  const html = await res.text();
  const matches = [
    ...html.matchAll(/<b>(\d+)<\/b>\s*(?:\+\s*\d+)?\s*\(([A-Za-z]+)\s+\d{4}\)/g),
  ];

  const byMonth: Record<number, number> = {};
  let total = 0;
  for (const m of matches) {
    const count = Number.parseInt(m[1], 10) || 0;
    const monthNum = MONTH_MAP[m[2].slice(0, 3).toLowerCase()];
    if (monthNum) {
      byMonth[monthNum] = count;
    }
    total += count;
  }

  const entry: CachedYearData = { fetchedAt: Date.now(), total, byMonth };
  yearCache.set(key, entry);
  return entry;
}

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const rawDomain = searchParams.get("domain") || "all";
  const domain: DomainFilter =
    rawDomain === "cs" || rawDomain === "math" || rawDomain === "stat" ? rawDomain : "all";

  const granularity = searchParams.get("granularity") === "month" ? "month" : "year";
  const targetDomains: DomainKey[] = domain === "all" ? [...DOMAIN_KEYS] : [domain];

  try {
    if (granularity === "month") {
      const year = Math.min(
        2030,
        Math.max(2015, Number.parseInt(searchParams.get("year") || "2026", 10) || 2026)
      );
      const rawStartM = Math.min(
        12,
        Math.max(1, Number.parseInt(searchParams.get("startMonth") || "1", 10) || 1)
      );
      const rawEndM = Math.min(
        12,
        Math.max(1, Number.parseInt(searchParams.get("endMonth") || "12", 10) || 12)
      );
      const startMonth = Math.min(rawStartM, rawEndM);
      const endMonth = Math.max(rawStartM, rawEndM);

      const months: number[] = [];
      for (let m = startMonth; m <= endMonth; m++) {
        months.push(m);
      }

      const labels = months.map((m) => `${year}-${String(m).padStart(2, "0")}`);
      const series: TrendSeries[] = await Promise.all(
        targetDomains.map(async (d) => {
          const stats = await fetchYearStats(d, year).catch(() => ({
            fetchedAt: 0,
            total: 0,
            byMonth: {} as Record<number, number>,
          }));
          return {
            key: d,
            label: d.toUpperCase(),
            domain: d,
            color: DOMAIN_COLORS[d],
            values: months.map((m) => stats.byMonth[m] ?? 0),
          };
        })
      );

      return NextResponse.json({
        group_by: "domain",
        domain,
        weeks: labels,
        series,
      });
    }

    // Yearly mode
    const rawStartY = Math.max(
      2015,
      Number.parseInt(searchParams.get("startYear") || "2021", 10) || 2021
    );
    const rawEndY = Math.min(
      2030,
      Number.parseInt(searchParams.get("endYear") || "2026", 10) || 2026
    );
    const startYear = Math.min(rawStartY, rawEndY);
    const endYear = Math.max(rawStartY, rawEndY);

    const years: string[] = [];
    for (let y = startYear; y <= endYear; y++) {
      years.push(String(y));
    }

    const series: TrendSeries[] = await Promise.all(
      targetDomains.map(async (d) => {
        const values = await Promise.all(
          years.map((yStr) =>
            fetchYearStats(d, Number(yStr))
              .then((s) => s.total)
              .catch(() => 0)
          )
        );
        return {
          key: d,
          label: d.toUpperCase(),
          domain: d,
          color: DOMAIN_COLORS[d],
          values,
        };
      })
    );

    return NextResponse.json({
      group_by: "domain",
      domain,
      weeks: years,
      series,
    });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Failed to load arXiv timeline";
    return NextResponse.json(
      { error: { code: "ARXIV_YEARLY_ERROR", message } },
      { status: 502 }
    );
  }
}
