"use client";

import { useEffect, useState } from "react";
import { translatePaperRequest } from "@/lib/api";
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
}: {
  paper: PaperItem | null;
  uiLang: UILang;
  translations: Map<string, TranslateResponse>;
  onCachedTranslation: (cacheKey: string, res: TranslateResponse) => void;
  onClose: () => void;
  onCopyCite: (paper: PaperItem) => void;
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
    <>
      <div
        onClick={onClose}
        className="fixed inset-0 z-[70] bg-[#11161a]/45 backdrop-blur-xs"
        aria-hidden="true"
      />
      <aside
        role="dialog"
        aria-modal="true"
        aria-labelledby="readerTitle"
        className="animate-drawer-responsive fixed inset-x-0 bottom-0 z-[80] flex max-h-[88dvh] w-full flex-col overflow-hidden rounded-t-[22px] border border-[#11161a]/12 bg-white shadow-[var(--shadow-lg)] md:inset-y-0 md:right-0 md:left-auto md:max-h-none md:w-[min(640px,100vw)] md:rounded-none md:border-l"
      >
        <div
          className="mx-auto mt-2.5 mb-0.5 block h-1 w-11 rounded-full bg-[#11161a]/22 md:hidden"
          aria-hidden="true"
        />

        <div className="flex items-center justify-between gap-3 border-b border-[#11161a]/10 px-6 py-[18px]">
          <div className="flex flex-wrap items-center gap-2 font-mono text-[11px] text-[#5a6670]">
            <DomainPill domain={paper.domain} lang={uiLang} />
            <span className="rounded-full border border-[#11161a]/10 bg-[#f4f5f1] px-2.5 py-0.5 font-semibold text-[#3f4b54]">
              {paper.primary_category}
            </span>
            <span>{formatDate(paper.published_at, uiLang)}</span>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="h-[34px] cursor-pointer rounded-full border border-[#11161a]/22 bg-white px-[13px] font-mono text-[12px] font-semibold text-[#11161a] transition-colors hover:border-[#11161a] hover:bg-[#11161a] hover:text-white"
          >
            {dict.reader.close}
          </button>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#11161a]/10 bg-[#f4f5f1] px-6 py-3">
          <span className="font-mono text-[11.5px] font-medium tracking-[0.04em] text-[#5a6670]">
            {dict.reader.translateLabel}
          </span>
          <div className="flex items-center gap-2.5">
            <select
              value={targetLang}
              onChange={(e) => {
                setFailed(false);
                setTargetLang(e.target.value as LanguageCode);
              }}
              aria-label="Paper translation language"
              className="h-8 cursor-pointer rounded-full border border-[#11161a]/15 bg-white px-3 text-[12.5px] font-medium text-[#11161a]"
            >
              {READER_LANGUAGES.map((l) => (
                <option key={l.code} value={l.code}>
                  {l.label}
                </option>
              ))}
            </select>
            {statusText && (
              <span className="font-mono text-[11px] font-semibold text-[#1f4be6]">
                {statusText}
              </span>
            )}
          </div>
        </div>

        <div className="flex-1 overflow-y-auto px-6 pt-6 pb-8">
          <MathText
            as="h2"
            text={displayTitle}
            dir={dir}
            className="m-0 mb-3 font-serif text-[clamp(1.38rem,2vw,1.8rem)] leading-[1.24] font-medium text-[#11161a]"
          />

          <div className="mb-3.5 text-[13.5px] text-[#3f4b54]">{paper.authors.join(", ")}</div>

          <div className="mb-[22px] flex flex-wrap gap-1.5">
            {paper.categories.map((c) => (
              <span
                key={c}
                className="rounded-full border border-[#11161a]/10 bg-[#f4f5f1] px-2.5 py-0.5 font-mono text-[11px] font-semibold text-[#3f4b54]"
              >
                {c}
              </span>
            ))}
          </div>

          <div className="mb-2 font-mono text-[11px] font-semibold tracking-[0.1em] text-[#1f4be6] uppercase">
            {dict.reader.abstract}
          </div>

          <MathText
            as="p"
            text={displayAbstract}
            dir={dir}
            className="m-0 mb-7 text-[15px] leading-[1.78] text-[#11161a]"
          />

          <div className="flex flex-wrap gap-2.5 border-t border-[#11161a]/10 pt-5">
            <a
              href={paper.pdf_url}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex h-11 items-center justify-center gap-2 rounded-full border border-[#11161a] bg-[#11161a] px-5 text-[14px] font-semibold text-white no-underline transition-colors hover:border-[#1f4be6] hover:bg-[#1f4be6]"
            >
              <span>{dict.reader.openPdf}</span>
              <span aria-hidden="true">↗</span>
            </a>
            <a
              href={paper.abs_url}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex h-11 items-center justify-center rounded-full border border-[#11161a]/22 bg-white px-5 text-[14px] font-semibold text-[#11161a] no-underline transition-colors hover:border-[#11161a] hover:bg-[#e9ece5]"
            >
              {dict.reader.sourcePage}
            </a>
            <button
              type="button"
              onClick={() => onCopyCite(paper)}
              className="inline-flex h-11 cursor-pointer items-center justify-center rounded-full border border-[#11161a]/22 bg-white px-5 text-[14px] font-semibold text-[#11161a] transition-colors hover:border-[#11161a] hover:bg-[#e9ece5]"
            >
              {dict.reader.copyCite}
            </button>
          </div>
        </div>
      </aside>
    </>
  );
}
