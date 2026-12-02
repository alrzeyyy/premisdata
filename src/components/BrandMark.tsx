"use client";

import { useEffect, useRef } from "react";
import { domainLabel } from "@/lib/i18n";
import { typesetMath } from "@/lib/katex";
import type { DomainKey, UILang } from "@/lib/types";

export function BrandEmblem() {
  return (
    <span className="inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-[9px] bg-[#11161a] text-white">
      <svg viewBox="0 0 24 24" fill="none" className="h-[19px] w-[19px]">
        <path
          d="M6.5 7.5L17.5 8.5L12 18L6.5 7.5Z"
          stroke="currentColor"
          strokeWidth="1.5"
          strokeLinejoin="round"
          opacity="0.45"
        />
        <circle cx="6.5" cy="7.5" r="2.6" fill="var(--cs)" />
        <circle cx="17.5" cy="8.5" r="2.2" fill="var(--physics)" />
        <circle cx="12" cy="18" r="2.4" fill="var(--math)" />
      </svg>
    </span>
  );
}

const DOMAIN_PILL_STYLES: Record<DomainKey, string> = {
  cs: "bg-[#1f4be6]/11 text-[#1f4be6]",
  math: "bg-[#b8610a]/12 text-[#b8610a]",
  stat: "bg-[#0b7a67]/11 text-[#0b7a67]",
};

export function DomainPill({
  domain,
  lang,
  labelOverride,
  withShape = false,
}: {
  domain: DomainKey;
  lang: UILang;
  labelOverride?: string;
  withShape?: boolean;
}) {
  return (
    <span
      className={`inline-flex items-center gap-[7px] rounded-full px-2.5 py-1 font-mono text-[11px] font-semibold tracking-[0.05em] ${DOMAIN_PILL_STYLES[domain]}`}
    >
      {withShape && domain === "cs" && (
        <i className="inline-block h-[7px] w-[7px] rounded-full bg-current" aria-hidden="true" />
      )}
      {withShape && domain === "math" && (
        <i
          className="inline-block h-0 w-0 border-x-[4px] border-b-[7px] border-x-transparent border-b-current"
          aria-hidden="true"
        />
      )}
      {withShape && domain === "stat" && (
        <i className="inline-block h-[7px] w-[7px] rotate-45 bg-current" aria-hidden="true" />
      )}
      <span>{labelOverride ?? domainLabel(domain, lang)}</span>
    </span>
  );
}

/**
 * Renders plain text or highlighted snippet HTML and runs KaTeX auto-render on updates.
 */
export function MathText({
  text,
  highlightedSnippet,
  className = "",
  dir,
  as = "span",
}: {
  text?: string;
  highlightedSnippet?: string;
  className?: string;
  dir?: "rtl" | "ltr";
  as?: "span" | "p" | "h2" | "h3";
}) {
  const ref = useRef<HTMLElement | null>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (highlightedSnippet !== undefined) {
      const escaped = highlightedSnippet
        .replaceAll("&", "&amp;")
        .replaceAll("<", "&lt;")
        .replaceAll(">", "&gt;")
        .replaceAll('"', "&quot;")
        .replaceAll("'", "&#39;")
        .replaceAll("[[H]]", "<mark>")
        .replaceAll("[[/H]]", "</mark>");
      el.innerHTML = escaped;
    } else {
      el.textContent = text ?? "";
    }
    typesetMath(el);
  }, [text, highlightedSnippet]);

  const Tag = as;
  return (
    <Tag
      ref={ref as React.RefObject<never>}
      className={className}
      dir={dir}
    />
  );
}
