"use client";

import { Modal } from "./Modal";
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
    <Modal
      labelledBy="exitModalTitle"
      onClose={onClose}
      className="fixed border border-ink/12 bg-white text-ink shadow-[var(--shadow-lg)] animate-modal-pop inset-0 m-auto h-fit max-h-[calc(100dvh-2rem)] w-[min(520px,calc(100vw-32px))] max-w-none overflow-y-auto rounded-xl p-5 sm:p-8"
    >
        <button
          type="button"
          onClick={onClose}
          aria-label={dict.a11y.closePopup}
          className="absolute top-[18px] right-[18px] h-11 w-11 cursor-pointer rounded-md border border-[#152922]/10 bg-[#f1f4ee] text-[20px] leading-none text-[#152922] transition-colors hover:bg-[#152922] hover:text-white"
        >
          ×
        </button>

        <h2
          id="exitModalTitle"
          className="m-0 mb-2.5 pr-12 font-heading text-[clamp(2.2rem,1.6rem+2.2vw,3rem)] leading-[1.15] font-medium text-[#152922]"
        >
          {dict.exit.title}
        </h2>
        <p className="m-0 mb-[18px] text-[14.5px] leading-[1.62] text-[#344b42]">{desc}</p>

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
                className="inline-flex cursor-pointer items-center gap-1.5 rounded-md border border-[#152922]/22 bg-[#f1f4ee] px-[13px] py-[7px] font-mono text-[12px] font-semibold text-[#152922] transition-colors hover:border-[#196449] hover:bg-[#196449] hover:text-white"
              >
                <span>{it.keyword}</span>
                <span className="tabular opacity-65">({formatNumber(it.doc_freq, lang)})</span>
              </button>
            ))}
          </div>
        )}

        <div className="mb-[22px] grid grid-cols-2 gap-2.5 rounded-2xl border border-[#152922]/10 bg-[#f1f4ee] p-4 sm:grid-cols-3">
          <div>
            <span className="block font-mono text-[10px] tracking-[0.06em] text-[#4c6259] uppercase">
              {dict.exit.statPapers}
            </span>
            <strong className="tabular font-heading text-[1.35rem] font-medium text-[#152922]">
              {formatNumber(overview?.total_papers, lang)}
            </strong>
          </div>
          <div>
            <span className="block font-mono text-[10px] tracking-[0.06em] text-[#4c6259] uppercase">
              {dict.exit.statCats}
            </span>
            <strong className="tabular font-heading text-[1.35rem] font-medium text-[#152922]">
              {formatNumber(overview?.total_categories, lang)}
            </strong>
          </div>
          <div>
            <span className="block font-mono text-[10px] tracking-[0.06em] text-[#4c6259] uppercase">
              {dict.exit.statTop}
            </span>
            <strong className="font-heading text-[1.35rem] font-medium text-[#152922]">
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
            className="inline-flex h-11 cursor-pointer items-center justify-center rounded-md border border-[#152922] bg-[#152922] px-5 text-[14px] font-semibold text-white transition-colors hover:border-[#196449] hover:bg-[#196449]"
          >
            {topTopic
              ? formatMessage(dict.exit.primaryCta, { topic: topTopic })
              : dict.exit.primaryCtaFallback}
          </button>
          <button
            type="button"
            onClick={onClose}
            className="inline-flex h-11 cursor-pointer items-center justify-center rounded-md border border-[#152922]/22 bg-white px-5 text-[14px] font-semibold text-[#152922] transition-colors hover:border-[#152922] hover:bg-[#e2ebe2]"
          >
            {dict.exit.stayBtn}
          </button>
        </div>
    </Modal>
  );
}
