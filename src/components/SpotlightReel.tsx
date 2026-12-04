"use client";

import { ARXIV_SUBCATEGORIES } from "@/lib/arxiv-categories";
import { I18N, domainLabel, formatDate, formatDateRange } from "@/lib/i18n";
import type { OverviewResponse, PaperItem, TranslateResponse, UILang } from "@/lib/types";
import { MathText } from "./BrandMark";

function subfieldLabel(paper: PaperItem, lang: UILang) {
  const category = ARXIV_SUBCATEGORIES.find(({ code }) => code === paper.primary_category);
  return (lang === "id" ? category?.nameId : category?.nameEn) ?? domainLabel(paper.domain, lang);
}

const coverThemes = {
  cs: { panel: "bg-[#153d32]", art: "bg-[#a9e9bc]", label: "text-[#196449]" },
  math: { panel: "bg-[#f1c392]", art: "bg-[#7b3e27]", label: "text-[#824820]" },
  stat: { panel: "bg-[#b8dddf]", art: "bg-[#235f6c]", label: "text-[#276c79]" },
};

function CoverArt({ domain }: { domain: PaperItem["domain"] }) {
  const theme = coverThemes[domain];
  return (
    <div aria-hidden="true" className={`relative grid aspect-[16/10] place-items-center overflow-hidden ${theme.panel}`}>
      <div className="absolute inset-0 opacity-20 [background-image:radial-gradient(currentColor_1px,transparent_1px)] [background-size:16px_16px]" />
      {domain === "cs" && (
        <div className="relative grid w-[68%] -rotate-6 grid-cols-7 gap-1.5 transition-transform duration-300 group-hover:rotate-0 motion-reduce:transition-none">
          {["1011101", "0110111", "1101010", "0111101"].flatMap((row, y) => [...row].map((bit, x) =>
            <span key={`${y}-${x}`} className={`aspect-[3/2] rounded-[2px] ${theme.art} ${bit === "0" ? "opacity-20" : ""}`} />
          ))}
        </div>
      )}
      {domain === "math" && (
        <div className="relative grid w-[48%] rotate-6 grid-cols-4 gap-1.5 transition-transform duration-300 group-hover:rotate-0 motion-reduce:transition-none">
          {[1, 3, 0, 2].flatMap((column, y) => Array.from({ length: 4 }, (_, x) => (
            <span key={`${y}-${x}`} className={`aspect-square border border-[#7b3e27]/35 ${column === x ? `rounded-full ${theme.art}` : "rounded-sm bg-white/20"}`} />
          )))}
        </div>
      )}
      {domain === "stat" && (
        <div className="relative flex h-[59%] w-[68%] items-end gap-[3%] border-b border-[#235f6c]/45 pb-px">
          {[12, 26, 48, 72, 96, 83, 57, 34, 18, 8].map((height, index) => (
            <span key={height} className={`flex-1 origin-bottom rounded-t-sm transition-transform duration-300 group-hover:scale-y-105 motion-reduce:transition-none ${theme.art}`} style={{ height: `${height}%`, opacity: index < 4 ? 0.55 : 0.95 }} />
          ))}
        </div>
      )}
    </div>
  );
}

export function SpotlightReel({
  lang,
  papers,
  overview,
  translations,
  onOpenPaper,
}: {
  lang: UILang;
  papers: PaperItem[];
  overview: OverviewResponse | null;
  translations: Map<string, TranslateResponse>;
  onOpenPaper: (paper: PaperItem) => void;
}) {
  const dict = I18N[lang];
  const covers = (["cs", "math", "stat"] as const).flatMap((domain) => {
    const paper = papers.find((item) => item.domain === domain);
    return paper ? [paper] : [];
  });
  const windowMeta = overview?.date_range_start && overview.date_range_end
    ? formatDateRange(overview.date_range_start, overview.date_range_end, lang)
    : null;

  return (
    <section id="spotlight" className="border-b border-ink/10 bg-[#f7f9f4]">
      <div className="mx-auto max-w-[1320px] px-[clamp(16px,3vw,40px)] py-12 md:py-16">
        <header className="flex flex-wrap items-baseline justify-between gap-x-6 gap-y-2 border-b-2 border-ink pb-4">
          <h2 className="font-heading text-[clamp(2.25rem,1.6rem+2.6vw,3.8rem)] font-normal text-ink">
            {dict.spotlight.title}
          </h2>
          {windowMeta && <p className="text-xs font-medium text-ink-muted">{windowMeta}</p>}
        </header>

        {covers.length ? (
          <div className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {covers.map((paper) => {
              const translation = lang === "id" ? translations.get(`${paper.arxiv_id}::id`) : undefined;
              const theme = coverThemes[paper.domain];
              return (
                <article key={paper.arxiv_id} className="min-w-0">
                  <button
                    type="button"
                    onClick={() => onOpenPaper(paper)}
                    className="group flex h-full w-full min-w-0 cursor-pointer flex-col overflow-hidden rounded-xl border border-ink/15 bg-white text-left transition-colors hover:border-accent focus-visible:rounded-xl"
                  >
                    <div className="w-full"><CoverArt domain={paper.domain} /></div>
                    <div className="flex w-full flex-1 flex-col gap-2 p-4 sm:p-5">
                      <span className={`text-xs font-semibold ${theme.label}`}>{subfieldLabel(paper, lang)}</span>
                      <MathText
                        text={translation?.title ?? paper.title}
                        dir={translation?.rtl ? "rtl" : undefined}
                        className="line-clamp-3 font-heading text-[clamp(1.2rem,1rem+0.65vw,1.7rem)] leading-tight tracking-[-0.025em] text-ink [overflow-wrap:anywhere]"
                      />
                      <span className="mt-auto flex items-center justify-between gap-2 border-t border-ink/10 pt-3 text-xs text-ink-muted">
                        <span className="truncate">{paper.authors[0] || formatDate(paper.published_at, lang)}</span>
                        <span aria-hidden="true" className="shrink-0 text-base leading-none font-semibold text-accent">&#8599;</span>
                      </span>
                    </div>
                  </button>
                </article>
              );
            })}
          </div>
        ) : (
          <p role="status" className="border-b border-ink/15 py-8 text-sm text-ink-muted">{dict.spotlight.empty}</p>
        )}
      </div>
    </section>
  );
}
