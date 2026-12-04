"use client";

import { I18N } from "@/lib/i18n";
import type { UILang } from "@/lib/types";
import { BrandLogo } from "./BrandMark";

export type SectionId = "home" | "spotlight" | "trends" | "catalog";

const mobileIcons: Record<SectionId, string> = {
  home: "M3.5 9.5L10 3.5l6.5 6v7h-4.5v-4.2h-4v4.2H3.5z",
  spotlight: "M10 3v14M3 10h14M5.5 5.5l9 9m0-9-9 9",
  trends: "M3 14.5l4.2-4.6 3.3 2.8L16.5 5",
  catalog: "M4 5.5h12M4 10h12M4 14.5h8",
};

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

  return (
    <>
      {/* Hairline Reading Progress */}
      <div className="pointer-events-none fixed inset-x-0 top-0 z-[60] h-0.5" aria-hidden="true">
        <div
          className="h-full w-full origin-left bg-accent"
          style={{ transform: `scaleX(${Math.min(1, Math.max(0, scrollProgress))})` }}
        />
      </div>

      {/* Desktop / Tablet Floating Pill Navbar */}
      <header
        className={`pointer-events-none fixed inset-x-0 z-50 flex justify-center px-3 transition-[top] duration-250 md:px-4 ${
          isScrolled ? "top-2.5" : "top-2.5 md:top-5"
        }`}
      >
        <div
          className={`pointer-events-auto flex w-full max-w-[1160px] items-center justify-between gap-3 rounded-lg border border-ink/15 px-3 py-2 backdrop-blur-xl backdrop-saturate-150 transition-all duration-250 md:px-4 ${
            isScrolled
              ? "bg-white/95 shadow-[var(--shadow-md)]"
              : "bg-white/88 shadow-[var(--shadow-sm)]"
          }`}
        >
          <a
            href="#home"
            onClick={(e) => {
              e.preventDefault();
              onNavigate("#home");
            }}
            className="block w-[136px] min-w-0 sm:w-[150px]"
            aria-label={isId ? "Beranda Premisdata" : "Premisdata home"}
          >
            <BrandLogo />
          </a>

          <nav
            className="hidden items-center gap-1 md:flex"
            aria-label={dict.a11y.mainNav}
          >
            {navItems.map((item) => {
              const active = activeSection === item.id;
              return (
                <a
                  key={item.id}
                  href={`#${item.id}`}
                  aria-current={active ? "location" : undefined}
                  onClick={(e) => {
                    e.preventDefault();
                    onNavigate(`#${item.id}`);
                  }}
                  className={`rounded-lg px-2.5 py-2 lg:px-3.5 text-[13px] font-semibold whitespace-nowrap no-underline transition-all duration-200 ${
                    active
                      ? "bg-mineral-subtle text-accent"
                      : "text-[#344b42] hover:bg-white/75 hover:text-[#152922]"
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
              className={`inline-flex min-h-10 items-center gap-2 rounded-lg border px-2.5 text-[12.5px] font-semibold whitespace-nowrap transition-all duration-200 ${
                isTranslatingBatch ? "cursor-progress opacity-85" : "cursor-pointer"
              } ${
                isId
                  ? "border-[#152922] bg-[#152922] text-white"
                  : "border-[#196449]/25 bg-[#196449]/10 text-[#196449] hover:-translate-y-px hover:border-[#196449] hover:bg-[#196449] hover:text-white"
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
                className={`rounded-md px-1.5 py-0.5 font-mono text-[10.5px] font-semibold ${
                  isId ? "bg-white/20 text-white" : "bg-[#196449]/15"
                }`}
              >
                {isId ? "EN" : "ID"}
              </span>
              <span className="hidden lg:inline">{dict.nav.translateBtn}</span>
            </button>

            <button
              type="button"
              onClick={onQuickSearch}
              aria-label={dict.a11y.searchBtn}
              className="hidden h-10 min-w-10 cursor-pointer items-center justify-center gap-1.5 rounded-lg md:inline-flex border border-[#152922]/10 bg-white px-2.5 text-[#152922] transition-all duration-200 hover:-translate-y-px hover:border-[#152922] hover:bg-[#e2ebe2]"
            >
              <svg viewBox="0 0 20 20" fill="none" className="h-[15px] w-[15px]" aria-hidden="true">
                <circle cx="9" cy="9" r="5.5" stroke="currentColor" strokeWidth="1.6" />
                <path d="M13.5 13.5L17 17" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
              </svg>
              <kbd className="hidden rounded-[5px] border border-[#152922]/10 bg-[#f1f4ee] px-1.5 py-px font-mono text-[10.5px] text-[#4c6259] md:inline-block">
                /
              </kbd>
            </button>
          </div>
        </div>
      </header>

      <nav
        className="fixed inset-x-0 bottom-0 z-[55] grid grid-cols-5 border-t border-ink/12 bg-white/95 px-1 pt-1 pb-[calc(4px+env(safe-area-inset-bottom))] shadow-[0_-6px_22px_#1529220c] backdrop-blur-xl md:hidden"
        aria-label={dict.a11y.mobileNav}
      >
        {navItems.map(({ id, label }) => (
          <a
            key={id}
            href={`#${id}`}
            aria-current={activeSection === id ? "location" : undefined}
            onClick={(event) => {
              event.preventDefault();
              onNavigate(`#${id}`);
            }}
            className={`flex min-h-12 min-w-0 flex-col items-center justify-center gap-1 rounded-lg px-0.5 text-center text-[11px] leading-tight font-semibold ${activeSection === id ? "bg-mineral-subtle text-accent" : "text-ink-secondary"}`}
          >
            <svg viewBox="0 0 20 20" fill="none" className="h-[19px] w-[19px]" aria-hidden="true">
              <path d={mobileIcons[id]} stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
            {label}
          </a>
        ))}
        <button
          type="button"
          onClick={onQuickSearch}
          className="flex min-h-12 cursor-pointer flex-col items-center justify-center gap-1 rounded-lg text-[11px] leading-tight font-semibold text-ink-secondary"
        >
          <svg viewBox="0 0 20 20" fill="none" className="h-[19px] w-[19px]" aria-hidden="true">
            <circle cx="9" cy="9" r="5.2" stroke="currentColor" strokeWidth="1.5" />
            <path d="M13.5 13.5L17 17" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
          </svg>
          {dict.nav.search}
        </button>
      </nav>
    </>
  );
}
