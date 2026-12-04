"use client";

import { useEffect, useRef } from "react";
import Image from "next/image";
import { domainLabel } from "@/lib/i18n";
import { typesetMath } from "@/lib/katex";
import type { DomainKey, UILang } from "@/lib/types";

export function BrandLogo() {
  return (
    <Image
      src="/premisdata.svg"
      alt="Premisdata"
      width={161}
      height={34}
      loading="eager"
      className="block h-auto w-full"
    />
  );
}

const DOMAIN_PILL_STYLES: Record<DomainKey, string> = {
  cs: "bg-[#196449]/11 text-[#196449]",
  math: "bg-[#9a4d24]/12 text-[#9a4d24]",
  stat: "bg-[#276c79]/11 text-[#276c79]",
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
      className={`inline-flex items-center gap-[7px] rounded-md px-2.5 py-1 font-mono text-[11px] font-semibold tracking-[0.05em] ${DOMAIN_PILL_STYLES[domain]}`}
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
  id,
  dir,
  as = "span",
}: {
  text?: string;
  highlightedSnippet?: string;
  className?: string;
  id?: string;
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
      id={id}
      dir={dir}
    />
  );
}
