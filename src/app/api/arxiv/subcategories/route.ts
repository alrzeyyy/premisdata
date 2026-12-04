import { NextRequest, NextResponse } from "next/server";
import { ARXIV_SUBCATEGORIES, getSubcategoriesByDomain } from "@/lib/arxiv-categories";
import { fetchArxivQuery, isArxivQueryRateLimited } from "@/lib/arxiv-query";
import type { CategoryStat, DomainFilter, DomainKey } from "@/lib/types";

interface CachedSubcat {
  fetchedAt: number;
  count: number;
}

const subcatCache = new Map<string, CachedSubcat>();
const activeJobs = new Map<string, Promise<void>>();

function lastDayOfMonth(year: number, month: number): number {
  return new Date(Date.UTC(year, month, 0)).getUTCDate();
}

function buildDateRange(
  granularity: "year" | "month",
  startYear: number,
  endYear: number,
  year: number,
  startMonth: number,
  endMonth: number
): { fromStr: string; toStr: string; includesCurrentYear: boolean } {
  const currentYear = new Date().getFullYear();
  if (granularity === "month") {
    const mm1 = String(startMonth).padStart(2, "0");
    const mm2 = String(endMonth).padStart(2, "0");
    const dd2 = String(lastDayOfMonth(year, endMonth)).padStart(2, "0");
    return {
      fromStr: `${year}${mm1}010000`,
      toStr: `${year}${mm2}${dd2}2359`,
      includesCurrentYear: year >= currentYear,
    };
  }
  return {
    fromStr: `${startYear}01010000`,
    toStr: `${endYear}12312359`,
    includesCurrentYear: endYear >= currentYear,
  };
}

function isCacheValid(entry: CachedSubcat | undefined, includesCurrentYear: boolean): boolean {
  if (!entry) return false;
  const ttl = includesCurrentYear ? 60 * 60 * 1000 : 24 * 60 * 60 * 1000;
  return Date.now() - entry.fetchedAt < ttl;
}

async function scheduleRateLimitedFetch(
  code: string,
  fromStr: string,
  toStr: string
): Promise<{ ok: boolean; count: number; rateLimited: boolean }> {
  try {
    const { status, xml } = await fetchArxivQuery(new URLSearchParams({
      search_query: `cat:${code} AND submittedDate:[${fromStr} TO ${toStr}]`,
      start: "0",
      max_results: "1",
    }));
    const match = xml.match(/<opensearch:totalResults[^>]*>(\d+)<\/opensearch:totalResults>/i);
    return {
      ok: Boolean(match),
      count: match ? Number.parseInt(match[1], 10) : 0,
      rateLimited: status === 429 || status === 503,
    };
  } catch {
    return { ok: false, count: 0, rateLimited: false };
  }
}

function startBackgroundPrefetch(
  jobKey: string,
  codes: { code: string; domain: DomainKey }[],
  fromStr: string,
  toStr: string,
  includesCurrentYear: boolean
) {
  if (activeJobs.has(jobKey)) return;

  const job = (async () => {
    for (const { code } of codes) {
      const cKey = `${code}:${fromStr}:${toStr}`;
      if (isCacheValid(subcatCache.get(cKey), includesCurrentYear)) continue;

      let res = await scheduleRateLimitedFetch(code, fromStr, toStr);
      if (res.rateLimited) {
        // One safe retry after cooldown; if still rate-limited, stop job gently
        res = await scheduleRateLimitedFetch(code, fromStr, toStr);
        if (res.rateLimited) break;
      }

      if (res.ok) {
        subcatCache.set(cKey, { fetchedAt: Date.now(), count: res.count });
      }
    }
  })().finally(() => {
    activeJobs.delete(jobKey);
  });

  activeJobs.set(jobKey, job);
}

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const rawDomain = searchParams.get("domain") || "all";
  const domain: DomainFilter =
    rawDomain === "cs" || rawDomain === "math" || rawDomain === "stat" ? rawDomain : "all";
  const granularity = searchParams.get("granularity") === "month" ? "month" : "year";

  const rawStartY = Math.max(2015, Number.parseInt(searchParams.get("startYear") || "2021", 10) || 2021);
  const rawEndY = Math.min(2030, Number.parseInt(searchParams.get("endYear") || "2026", 10) || 2026);
  const startYear = Math.min(rawStartY, rawEndY);
  const endYear = Math.max(rawStartY, rawEndY);

  const year = Math.min(2030, Math.max(2015, Number.parseInt(searchParams.get("year") || "2026", 10) || 2026));
  const rawStartM = Math.min(12, Math.max(1, Number.parseInt(searchParams.get("startMonth") || "1", 10) || 1));
  const rawEndM = Math.min(12, Math.max(1, Number.parseInt(searchParams.get("endMonth") || "12", 10) || 12));
  const startMonth = Math.min(rawStartM, rawEndM);
  const endMonth = Math.max(rawStartM, rawEndM);

  const { fromStr, toStr, includesCurrentYear } = buildDateRange(
    granularity,
    startYear,
    endYear,
    year,
    startMonth,
    endMonth
  );

  const targetSubs = getSubcategoriesByDomain(domain);
  const items: CategoryStat[] = [];
  let readyCount = 0;

  for (const sub of targetSubs) {
    const cKey = `${sub.code}:${fromStr}:${toStr}`;
    const cached = subcatCache.get(cKey);
    if (isCacheValid(cached, includesCurrentYear) && cached) {
      readyCount += 1;
      items.push({
        primary_category: sub.code,
        domain: sub.domain,
        paper_count: cached.count,
      });
    }
  }

  items.sort((a, b) => b.paper_count - a.paper_count);

  const totalCount = targetSubs.length;
  const allReady = readyCount >= totalCount;

  if (!allReady) {
    const jobKey = `${domain}:${fromStr}:${toStr}`;
    // Prioritize current domain's subcategories
    const ordered = [
      ...targetSubs,
      ...ARXIV_SUBCATEGORIES.filter((s) => s.domain !== domain),
    ];
    startBackgroundPrefetch(jobKey, ordered, fromStr, toStr, includesCurrentYear);
  }

  return NextResponse.json({
    domain,
    status: allReady ? "ready" : "preparing",
    readyCount,
    totalCount,
    rateLimited: isArxivQueryRateLimited(),
    items,
  });
}
