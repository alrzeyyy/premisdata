"use client";

import { I18N } from "@/lib/i18n";
import type { UILang } from "@/lib/types";
import { BrandEmblem } from "./BrandMark";

export type SectionId = "home" | "spotlight" | "trends" | "catalog";

export function FloatingNav({
  lang,
  activeSection,
  isScrolled,
  scrollProgress,
  isTranslatingBatch,
  onNavigate,
  onToggleLang,
  onQuickSearch,
}: {
  lang: UILang;
  activeSection: SectionId;
  isScrolled: boolean;
  scrollProgress: number;
  isTranslatingBatch: boolean;
  onNavigate: (hash: string) => void;
  onToggleLang: () => void;
  onQuickSearch: () => void;
}) {
  const dict = I18N[lang];
  const isId = lang === "id";

  const navItems: { id: SectionId; label: string }[] = [
    { id: "home", label: dict.nav.overview },
    { id: "spotlight", label: dict.nav.highlights },
    { id: "trends", label: dict.nav.trends },
    { id: "catalog", label: dict.nav.catalog },
  ];

  const dockTarget = activeSection === "spotlight" ? "trends" : activeSection;

  return (
    <>
      {/* Hairline Reading Progress */}
      <div className="pointer-events-none fixed inset-x-0 top-0 z-[60] h-[3px]" aria-hidden="true">
        <div
          className="h-full w-full origin-left bg-gradient-to-r from-[#1f4be6] to-[#0b7a67]"
          style={{ transform: `scaleX(${Math.min(1, Math.max(0, scrollProgress))})` }}
        />
      </div>

      {/* Desktop / Tablet Floating Pill Navbar */}
      <header
        className={`pointer-events-none fixed inset-x-0 z-50 flex justify-center px-3 transition-[top] duration-250 md:px-4 ${
          isScrolled ? "top-2.5" : "top-2.5 md:top-4"
        }`}
      >
        <div
          className={`pointer-events-auto flex w-full max-w-[1060px] items-center justify-between gap-3.5 rounded-full border border-[#11161a]/11 py-1.5 pr-2 pl-3 backdrop-blur-xl backdrop-saturate-150 transition-all duration-250 md:pl-3.5 ${
            isScrolled
              ? "bg-white/92 shadow-[0_14px_36px_rgba(17,22,26,0.12),0_2px_4px_rgba(17,22,26,0.05),inset_0_1px_0_rgba(255,255,255,0.95)]"
              : "bg-white/80 shadow-[0_10px_30px_rgba(17,22,26,0.08),0_1px_2px_rgba(17,22,26,0.05),inset_0_1px_0_rgba(255,255,255,0.88)]"
          }`}
        >
          <a
            href="#home"
            onClick={(e) => {
              e.preventDefault();
              onNavigate("#home");
            }}
            className="inline-flex shrink-0 items-center gap-2.5 text-[#11161a] no-underline"
            aria-label="PREMISDATA Home"
          >
            <BrandEmblem />
            <span className="font-mono text-[12.5px] font-semibold tracking-[0.14em]">
              PREMISDATA
            </span>
          </a>

          <nav
            className="hidden items-center gap-1 rounded-full bg-[#11161a]/[0.04] p-[3px] md:flex"
            aria-label={dict.a11y.mainNav}
          >
            {navItems.map((item) => {
              const active = activeSection === item.id;
              return (
                <a
                  key={item.id}
                  href={`#${item.id}`}
                  onClick={(e) => {
                    e.preventDefault();
                    onNavigate(`#${item.id}`);
                  }}
                  className={`rounded-full px-3.5 py-[7px] text-[13px] font-semibold whitespace-nowrap no-underline transition-all duration-200 ${
                    active
                      ? "bg-[#11161a] text-white shadow-[0_2px_8px_rgba(17,22,26,0.18)]"
                      : "text-[#3f4b54] hover:bg-white/75 hover:text-[#11161a]"
                  }`}
                >
                  {item.label}
                </a>
              );
            })}
          </nav>

          <div className="flex shrink-0 items-center gap-1.5">
            <button
              type="button"
              onClick={onToggleLang}
              aria-pressed={isId}
              aria-label={dict.a11y.translateToggle}
              className={`inline-flex h-9 items-center gap-[7px] rounded-full border pr-3 pl-2.5 text-[12.5px] font-semibold whitespace-nowrap transition-all duration-200 ${
                isTranslatingBatch ? "cursor-progress opacity-85" : "cursor-pointer"
              } ${
                isId
                  ? "border-[#11161a] bg-[#11161a] text-white"
                  : "border-[#1f4be6]/25 bg-[#1f4be6]/10 text-[#1f4be6] hover:-translate-y-px hover:border-[#1f4be6] hover:bg-[#1f4be6] hover:text-white"
              }`}
            >
              <svg viewBox="0 0 20 20" fill="none" className="h-[15px] w-[15px] shrink-0" aria-hidden="true">
                <circle cx="10" cy="10" r="7.2" stroke="currentColor" strokeWidth="1.45" />
                <path
                  d="M3 10h14M10 2.8c2.1 2 3.2 4.5 3.2 7.2S12.1 15.2 10 17.2M10 2.8C7.9 4.8 6.8 7.3 6.8 10s1.1 5.2 3.2 7.2"
                  stroke="currentColor"
                  strokeWidth="1.35"
                />
              </svg>
              <span
                className={`rounded-full px-1.5 py-0.5 font-mono text-[10.5px] font-semibold ${
                  isId ? "bg-white/20 text-white" : "bg-[#1f4be6]/15"
                }`}
              >
                {isId ? "EN" : "ID"}
              </span>
              <span>{dict.nav.translateBtn}</span>
            </button>

            <button
              type="button"
              onClick={onQuickSearch}
              aria-label={dict.a11y.searchBtn}
              className="inline-flex h-9 min-w-9 cursor-pointer items-center justify-center gap-1.5 rounded-full border border-[#11161a]/10 bg-white px-2.5 text-[#11161a] transition-all duration-200 hover:-translate-y-px hover:border-[#11161a] hover:bg-[#e9ece5]"
            >
              <svg viewBox="0 0 20 20" fill="none" className="h-[15px] w-[15px]" aria-hidden="true">
                <circle cx="9" cy="9" r="5.5" stroke="currentColor" strokeWidth="1.6" />
                <path d="M13.5 13.5L17 17" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
              </svg>
              <kbd className="hidden rounded-[5px] border border-[#11161a]/10 bg-[#f4f5f1] px-1.5 py-px font-mono text-[10.5px] text-[#5a6670] md:inline-block">
                /
              </kbd>
            </button>
          </div>
        </div>
      </header>

      {/* Mobile Floating Pill Dock */}
      <nav
        className="fixed right-3.5 bottom-[calc(12px+env(safe-area-inset-bottom))] left-3.5 z-[55] grid grid-cols-4 rounded-full border border-[#11161a]/12 bg-white/90 p-[5px] shadow-[0_24px_64px_rgba(17,22,26,0.13),0_6px_18px_rgba(17,22,26,0.06)] backdrop-blur-xl backdrop-saturate-150 md:hidden"
        aria-label={dict.a11y.mobileNav}
      >
        <a
          href="#home"
          onClick={(e) => {
            e.preventDefault();
            onNavigate("#home");
          }}
          className={`flex min-h-12 flex-col items-center justify-center gap-[3px] rounded-full text-[10.5px] font-semibold no-underline ${
            dockTarget === "home" ? "bg-[#11161a] text-white" : "text-[#3f4b54]"
          }`}
        >
          <svg viewBox="0 0 20 20" fill="none" className="h-[18px] w-[18px]" aria-hidden="true">
            <path
              d="M3.5 9.5L10 3.5l6.5 6V16.5h-4.5v-4.2h-4v4.2H3.5V9.5Z"
              stroke="currentColor"
              strokeWidth="1.5"
              strokeLinejoin="round"
            />
          </svg>
          <span>{dict.nav.overview}</span>
        </a>

        <a
          href="#trends"
          onClick={(e) => {
            e.preventDefault();
            onNavigate("#trends");
          }}
          className={`flex min-h-12 flex-col items-center justify-center gap-[3px] rounded-full text-[10.5px] font-semibold no-underline ${
            dockTarget === "trends" ? "bg-[#11161a] text-white" : "text-[#3f4b54]"
          }`}
        >
          <svg viewBox="0 0 20 20" fill="none" className="h-[18px] w-[18px]" aria-hidden="true">
            <path
              d="M3 14.5l4.2-4.6 3.3 2.8L16.5 5"
              stroke="currentColor"
              strokeWidth="1.6"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
          <span>{dict.nav.trends}</span>
        </a>

        <a
          href="#catalog"
          onClick={(e) => {
            e.preventDefault();
            onNavigate("#catalog");
          }}
          className={`flex min-h-12 flex-col items-center justify-center gap-[3px] rounded-full text-[10.5px] font-semibold no-underline ${
            dockTarget === "catalog" ? "bg-[#11161a] text-white" : "text-[#3f4b54]"
          }`}
        >
          <svg viewBox="0 0 20 20" fill="none" className="h-[18px] w-[18px]" aria-hidden="true">
            <path
              d="M4 5.5h12M4 10h12M4 14.5h8"
              stroke="currentColor"
              strokeWidth="1.5"
              strokeLinecap="round"
            />
          </svg>
          <span>{dict.nav.catalog}</span>
        </a>

        <button
          type="button"
          onClick={onQuickSearch}
          className="flex min-h-12 cursor-pointer flex-col items-center justify-center gap-[3px] rounded-full border-none bg-transparent text-[10.5px] font-semibold text-[#3f4b54]"
        >
          <svg viewBox="0 0 20 20" fill="none" className="h-[18px] w-[18px]" aria-hidden="true">
            <circle cx="9" cy="9" r="5.2" stroke="currentColor" strokeWidth="1.5" />
            <path d="M13.5 13.5L17 17" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
          </svg>
          <span>{dict.nav.search}</span>
        </button>
      </nav>
    </>
  );
}
