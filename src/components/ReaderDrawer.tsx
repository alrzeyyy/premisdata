"use client";

import { useEffect, useState } from "react";
import { translatePaperRequest } from "@/lib/api";
import { Modal } from "./Modal";
import { I18N, formatDate, formatMessage } from "@/lib/i18n";
import type { LanguageCode, PaperItem, TranslateResponse, UILang } from "@/lib/types";
import { DomainPill, MathText } from "./BrandMark";

const READER_LANGUAGES: { code: LanguageCode; label: string }[] = [
  { code: "en", label: "English (Original)" },
  { code: "id", label: "Bahasa Indonesia" },
  { code: "ja", label: "日本語" },
  { code: "zh-CN", label: "中文" },
  { code: "ko", label: "한국어" },
  { code: "ar", label: "العربية" },
  { code: "de", label: "Deutsch" },
  { code: "fr", label: "Français" },
  { code: "es", label: "Español" },
  { code: "ru", label: "Русский" },
];

export function ReaderDrawer({
  paper,
  uiLang,
  translations,
  onCachedTranslation,
  onClose,
  onCopyCite,
  notice,
}: {
  paper: PaperItem | null;
  uiLang: UILang;
  translations: Map<string, TranslateResponse>;
  onCachedTranslation: (cacheKey: string, res: TranslateResponse) => void;
  onClose: () => void;
  onCopyCite: (paper: PaperItem) => void;
  notice: string;
}) {
  const dict = I18N[uiLang];
  const [targetLang, setTargetLang] = useState<LanguageCode>(uiLang);
  const [failed, setFailed] = useState(false);

  const cacheKey = paper ? `${paper.arxiv_id}::${targetLang}` : "";
  const translated = targetLang !== "en" && cacheKey ? translations.get(cacheKey) ?? null : null;

  useEffect(() => {
    if (!paper || targetLang === "en" || translated) return;
    let cancelled = false;

    const localCache = new Map(translations);
    translatePaperRequest(paper, targetLang, localCache)
      .then((res) => {
        if (cancelled) return;
        onCachedTranslation(`${paper.arxiv_id}::${targetLang}`, res);
      })
      .catch(() => {
        if (!cancelled) setFailed(true);
      });

    return () => {
      cancelled = true;
    };
  }, [paper, targetLang, translated, translations, onCachedTranslation]);

  if (!paper) return null;

  const statusText =
    targetLang === "en"
      ? ""
      : translated
      ? formatMessage(dict.reader.translated, { lang: targetLang.toUpperCase() })
      : failed
      ? dict.reader.failed
      : dict.reader.translating;

  const displayTitle = targetLang !== "en" && translated ? translated.title : paper.title;
  const displayAbstract = targetLang !== "en" && translated ? translated.abstract : paper.abstract;
  const dir = targetLang !== "en" && translated?.rtl ? "rtl" : undefined;

  return (
    <Modal
      labelledBy="readerTitle"
      onClose={onClose}
      className="fixed border border-ink/12 bg-white text-ink shadow-[var(--shadow-lg)] animate-drawer-responsive inset-x-0 top-auto bottom-0 m-0 max-h-[92dvh] w-full max-w-none flex-col overflow-hidden rounded-t-[18px] open:flex md:inset-y-0 md:right-0 md:left-auto md:h-dvh md:max-h-none md:w-[min(620px,100vw)] md:rounded-none"
    >
        <div
          className="mx-auto mt-2.5 mb-0.5 block h-1 w-11 rounded-md bg-[#152922]/22 md:hidden"
          aria-hidden="true"
        />

        <div className="flex items-center justify-between gap-3 border-b border-[#152922]/10 px-4 py-2.5 sm:px-6 sm:py-4">
          <div className="flex flex-wrap items-center gap-2 font-mono text-[11px] text-[#4c6259]">
            <DomainPill domain={paper.domain} lang={uiLang} />
            <span className="rounded-md border border-[#152922]/10 bg-[#f1f4ee] px-2.5 py-0.5 font-semibold text-[#344b42]">
              {paper.primary_category}
            </span>
            <span>{formatDate(paper.published_at, uiLang)}</span>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="min-h-11 shrink-0 cursor-pointer rounded-md border border-[#152922]/22 bg-white px-[13px] font-mono text-[12px] font-semibold text-[#152922] transition-colors hover:border-[#152922] hover:bg-[#152922] hover:text-white"
          >
            {dict.reader.close}
          </button>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#152922]/10 bg-[#f1f4ee] px-4 py-2 sm:px-6">
          <span className="font-mono text-[11.5px] font-medium tracking-[0.04em] text-[#4c6259]">
            {dict.reader.translateLabel}
          </span>
          <div className="flex items-center gap-2.5">
            <select
              value={targetLang}
              onChange={(e) => {
                setFailed(false);
                setTargetLang(e.target.value as LanguageCode);
              }}
              aria-label={dict.reader.translateLabel}
              className="h-10 cursor-pointer rounded-md border border-[#152922]/15 bg-white px-3 text-[12.5px] font-medium text-[#152922]"
            >
              {READER_LANGUAGES.map((l) => (
                <option key={l.code} value={l.code}>
                  {l.label}
                </option>
              ))}
            </select>
            {statusText && (
              <span role="status" className="text-[12px] font-semibold text-accent">
                {statusText}
              </span>
            )}
          </div>
        </div>

        <div
          role="region"
          aria-label={dict.reader.abstract}
          tabIndex={0}
          className="min-h-0 flex-1 overflow-y-auto overscroll-contain px-4 pt-5 pb-6 sm:px-6 focus-visible:outline-offset-[-2px]"
        >
          <MathText
            as="h2"
            id="readerTitle"
            text={displayTitle}
            dir={dir}
            className="m-0 mb-3 font-heading text-[clamp(2rem,1.5rem+1.5vw,2.8rem)] leading-[1.04] [overflow-wrap:anywhere] font-medium text-[#152922]"
          />

          <div className="mb-3.5 text-[13.5px] text-[#344b42]">{paper.authors.join(", ")}</div>

          <div className="mb-[22px] flex flex-wrap gap-1.5">
            {paper.categories.map((c) => (
              <span
                key={c}
                className="rounded-md border border-[#152922]/10 bg-[#f1f4ee] px-2.5 py-0.5 font-mono text-[11px] font-semibold text-[#344b42]"
              >
                {c}
              </span>
            ))}
          </div>

          <div className="mb-2 font-mono text-[11px] font-semibold tracking-[0.1em] text-[#196449] uppercase">
            {dict.reader.abstract}
          </div>

          <MathText
            as="p"
            text={displayAbstract}
            dir={dir}
            className="m-0 mb-7 text-[15px] leading-[1.78] text-[#152922]"
          />

        </div>
        <div className="flex flex-wrap gap-2 border-t border-ink/12 bg-mineral px-4 pt-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] sm:px-6">
            {notice && <p role="status" className="m-0 basis-full text-sm font-medium text-ink-secondary">{notice}</p>}
            <a
              href={paper.pdf_url}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex h-11 items-center justify-center gap-2 rounded-md border border-[#152922] bg-[#152922] px-3 text-[13px] sm:px-5 font-semibold text-white no-underline transition-colors hover:border-[#196449] hover:bg-[#196449]"
            >
              <span>{dict.reader.openPdf}</span>
              <span aria-hidden="true">↗</span>
            </a>
            <a
              href={paper.abs_url}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex h-11 items-center justify-center rounded-md border border-[#152922]/22 bg-white px-3 text-[13px] sm:px-5 font-semibold text-[#152922] no-underline transition-colors hover:border-[#152922] hover:bg-[#e2ebe2]"
            >
              {dict.reader.sourcePage}
            </a>
            <button
              type="button"
              onClick={() => onCopyCite(paper)}
              className="inline-flex h-11 cursor-pointer items-center justify-center rounded-md border border-[#152922]/22 bg-white px-3 text-[13px] sm:px-5 font-semibold text-[#152922] transition-colors hover:border-[#152922] hover:bg-[#e2ebe2]"
            >
              {dict.reader.copyCite}
            </button>
        </div>
    </Modal>
  );
}
