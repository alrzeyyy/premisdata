"use client";

import renderMathInElement from "katex/contrib/auto-render";

export function typesetMath(el: HTMLElement | null) {
  if (!el) return;
  try {
    renderMathInElement(el, {
      delimiters: [
        { left: "$$", right: "$$", display: false },
        { left: "$", right: "$", display: false },
        { left: "\\(", right: "\\)", display: false },
      ],
      macros: {
        "\\eV": "\\text{eV}",
        "\\meV": "\\text{meV}",
        "\\keV": "\\text{keV}",
        "\\MeV": "\\text{MeV}",
        "\\GeV": "\\text{GeV}",
        "\\TeV": "\\text{TeV}",
        "\\R": "\\mathbb{R}",
        "\\N": "\\mathbb{N}",
        "\\Z": "\\mathbb{Z}",
        "\\C": "\\mathbb{C}",
        "\\E": "\\mathbb{E}",
      },
      errorColor: "currentColor",
      throwOnError: false,
      strict: "ignore",
    });
  } catch {
    // Keep readable source text if formula syntax is incomplete
  }
}
