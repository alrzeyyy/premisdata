"use client";

import { I18N, formatMessage, formatNumber } from "@/lib/i18n";
import type { KeywordItem, OverviewResponse, UILang } from "@/lib/types";

export function ExitDigestModal({
  open,
  lang,
  overview,
  keywords,
  onClose,
  onExploreTopic,
}: {
  open: boolean;
  lang: UILang;
  overview: OverviewResponse | null;
  keywords: KeywordItem[];
  onClose: () => void;
  onExploreTopic: (topic: string) => void;
}) {
  if (!open) return null;

  const dict = I18N[lang];
  const topTopic = overview?.top_topic?.keyword || keywords[0]?.keyword || "";

  const desc =
    overview && topTopic
      ? formatMessage(dict.exit.descLive, {
          count: formatNumber(overview.total_papers, lang),
          topic: topTopic,
        })
      : dict.exit.descDefault;

  return (
    <>
      <div
        onClick={onClose}
        className="fixed inset-0 z-[70] bg-[#11161a]/45 backdrop-blur-xs"
        aria-hidden="true"
      />
      <section
        role="dialog"
        aria-modal="true"
        aria-labelledby="exitModalTitle"
        className="animate-modal-pop fixed top-1/2 left-1/2 z-[80] w-[min(540px,calc(100vw-32px))] -translate-x-1/2 -translate-y-1/2 rounded-[26px] border border-[#11161a]/10 bg-white p-[clamp(24px,3.5vw,34px)] shadow-[var(--shadow-lg)]"
      >
        <button
          type="button"
          onClick={onClose}
          aria-label={dict.a11y.closePopup}
          className="absolute top-[18px] right-[18px] h-9 w-9 cursor-pointer rounded-full border border-[#11161a]/10 bg-[#f4f5f1] text-[20px] leading-none text-[#11161a] transition-colors hover:bg-[#11161a] hover:text-white"
        >
          ×
        </button>

        <div className="mb-3.5 inline-flex items-center gap-2 rounded-full bg-[#f4f5f1] px-3 py-1 font-mono text-[11px] font-semibold tracking-[0.08em] text-[#3f4b54] uppercase">
          <span
            className="h-[7px] w-[7px] rounded-full bg-[#0b7a67] shadow-[0_0_0_4px_rgba(11,122,103,0.16)]"
            aria-hidden="true"
          />
          <span>{dict.exit.kicker}</span>
        </div>

        <h2
          id="exitModalTitle"
          className="m-0 mb-2.5 pr-7 font-serif text-[clamp(1.55rem,2.2vw,2rem)] leading-[1.15] font-medium text-[#11161a]"
        >
          {dict.exit.title}
        </h2>
        <p className="m-0 mb-[18px] text-[14.5px] leading-[1.62] text-[#3f4b54]">{desc}</p>

        {keywords.length > 0 && (
          <div className="mb-[18px] flex flex-wrap gap-2">
            {keywords.slice(0, 4).map((it) => (
              <button
                key={it.keyword}
                type="button"
                onClick={() => {
                  onClose();
                  onExploreTopic(it.keyword);
                }}
                className="inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-[#11161a]/22 bg-[#f4f5f1] px-[13px] py-[7px] font-mono text-[12px] font-semibold text-[#11161a] transition-colors hover:border-[#1f4be6] hover:bg-[#1f4be6] hover:text-white"
              >
                <span>{it.keyword}</span>
                <span className="tabular opacity-65">({formatNumber(it.doc_freq, lang)})</span>
              </button>
            ))}
          </div>
        )}

        <div className="mb-[22px] grid grid-cols-1 gap-2.5 rounded-2xl border border-[#11161a]/10 bg-[#f4f5f1] p-4 sm:grid-cols-3">
          <div>
            <span className="block font-mono text-[10px] tracking-[0.06em] text-[#5a6670] uppercase">
              {dict.exit.statPapers}
            </span>
            <strong className="tabular font-serif text-[1.35rem] font-medium text-[#11161a]">
              {formatNumber(overview?.total_papers, lang)}
            </strong>
          </div>
          <div>
            <span className="block font-mono text-[10px] tracking-[0.06em] text-[#5a6670] uppercase">
              {dict.exit.statCats}
            </span>
            <strong className="tabular font-serif text-[1.35rem] font-medium text-[#11161a]">
              {formatNumber(overview?.total_categories, lang)}
            </strong>
          </div>
          <div>
            <span className="block font-mono text-[10px] tracking-[0.06em] text-[#5a6670] uppercase">
              {dict.exit.statTop}
            </span>
            <strong className="font-serif text-[1.35rem] font-medium text-[#11161a]">
              {topTopic || "-"}
            </strong>
          </div>
        </div>

        <div className="flex flex-wrap gap-2.5">
          <button
            type="button"
            onClick={() => {
              onClose();
              onExploreTopic(topTopic);
            }}
            className="inline-flex h-11 cursor-pointer items-center justify-center rounded-full border border-[#11161a] bg-[#11161a] px-5 text-[14px] font-semibold text-white transition-colors hover:border-[#1f4be6] hover:bg-[#1f4be6]"
          >
            {topTopic
              ? formatMessage(dict.exit.primaryCta, { topic: topTopic })
              : dict.exit.primaryCtaFallback}
          </button>
          <button
            type="button"
            onClick={onClose}
            className="inline-flex h-11 cursor-pointer items-center justify-center rounded-full border border-[#11161a]/22 bg-white px-5 text-[14px] font-semibold text-[#11161a] transition-colors hover:border-[#11161a] hover:bg-[#e9ece5]"
          >
            {dict.exit.stayBtn}
          </button>
        </div>
      </section>
    </>
  );
}
