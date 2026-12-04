"use client";

import { useState } from "react";
import type { UILang } from "@/lib/types";

const papers = [
  { left: "10%", top: "28%", paper: "#f3efe2", accent: "#196449", tag: "#bbebc8", en: "Computer Science", id: "Ilmu Komputer" },
  { left: "34%", top: "19%", paper: "#faf1df", accent: "#9a4d24", tag: "#f3d2ad", en: "Mathematics", id: "Matematika" },
  { left: "58%", top: "10%", paper: "#eaf2ec", accent: "#276c79", tag: "#c0e6eb", en: "Statistics", id: "Statistika" },
];

export function PaperPreview({ lang }: { lang: UILang }) {
  const [position, setPosition] = useState(54);
  const isId = lang === "id";

  return (
    <figure className="m-0 min-w-0">
      <div className="relative isolate aspect-[4/3] overflow-hidden rounded-xl border border-white/25 bg-[#28453d] ring-offset-4 ring-offset-ink has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-[#bbebc8]">
        <div aria-hidden="true" className="absolute inset-0 bg-[radial-gradient(ellipse_at_70%_20%,#537566,transparent_75%)]">
          <div className="absolute inset-0 opacity-35 [background-image:radial-gradient(#cbe6d2_1px,transparent_1px)] [background-size:16px_16px] [mask-image:linear-gradient(145deg,#000,transparent_55%,#000)]" />
          <div className="absolute -top-[36%] -right-[19%] aspect-square w-[74%] rounded-full border border-[#bbebc8]/25 shadow-[0_0_0_18px_#bbebc815,0_0_0_36px_#bbebc811,0_0_0_54px_#bbebc80a]" />
          <div className="absolute bottom-[17%] left-[4%] h-px w-[92%] origin-left -rotate-[24deg] border-t border-dashed border-[#bbebc8]/55" />
          <div className="absolute top-3 left-3 size-4 border-t border-l border-[#bbebc8]/55 sm:top-4 sm:left-4" />
          <div className="absolute right-3 bottom-3 size-4 border-r border-b border-[#bbebc8]/55 sm:right-4 sm:bottom-4" />
          {papers.map(({ left, top, paper, accent }, index) => (
            <div key={left} className="absolute h-[62%] w-[32%] overflow-hidden rounded-sm shadow-[0_7px_18px_#10262088]" style={{ left, top, backgroundColor: paper }}>
              <div className="absolute inset-x-0 top-0 h-[3%]" style={{ backgroundColor: accent }} />
              <div className="absolute inset-x-[12%] top-[16%] h-[2%] bg-current" style={{ color: accent }} />
              <div className="absolute top-[8%] right-[12%] size-[9%] rounded-full border" style={{ color: accent }} />
              <div className="absolute inset-x-[12%] top-[25%] h-[4%] w-[70%] rounded-[1px] bg-ink/80" />
              <div className="absolute inset-x-[12%] top-[32%] h-[4%] w-[49%] rounded-[1px] bg-ink/65" />
              <div className="absolute inset-x-[12%] top-[39%] h-[1%] w-[40%] rounded-full bg-ink/35" />
              <div className="absolute inset-x-[12%] top-[45%] grid h-[24%] grid-cols-2 gap-x-[8%]">
                {[[100, 87, 100, 73, 94, 100, 62], [92, 100, 80, 100, 89, 70, 85]].map((lines, column) => (
                  <div key={column} className="grid h-full grid-rows-7 items-center">
                    {lines.map((width, line) => (
                      <span key={line} className="h-px bg-ink/40" style={{ width: `${width}%` }} />
                    ))}
                  </div>
                ))}
              </div>
              <div className="absolute inset-x-[12%] bottom-[9%] h-[20%] rounded-[2px] border border-ink/15 bg-white/35" />
              {index === 0 && (
                <div className="absolute inset-x-[12%] bottom-[12%] grid h-[16%] grid-cols-4 gap-px opacity-80">
                  {[70, 30, 65, 25, 45, 85, 40, 75].map((opacity) => (
                    <div key={opacity} style={{ opacity: opacity / 100, backgroundColor: accent }} />
                  ))}
                </div>
              )}
              {index === 1 && (
                <div
                  className="absolute inset-x-[12%] bottom-[12%] h-[16%] [clip-path:polygon(0_95%,24%_43%,48%_69%,70%_19%,100%_0,100%_17%,71%_35%,49%_86%,25%_61%,0_100%)]"
                  style={{ backgroundColor: accent }}
                />
              )}
              {index === 2 && (
                <div className="absolute inset-x-[12%] bottom-[12%] flex h-[16%] items-end gap-[8%]">
                  {[35, 58, 45, 90].map((height) => (
                    <div key={height} className="flex-1 rounded-t-[1px]" style={{ height: `${height}%`, backgroundColor: accent }} />
                  ))}
                </div>
              )}
              <div className="absolute inset-x-[12%] bottom-[4%] flex items-center justify-between gap-1">
                <span className="h-px w-[44%] bg-ink/35" />
                <span className="h-px w-[18%] bg-ink/25" />
              </div>
            </div>
          ))}
        </div>
        <div aria-hidden="true" className="absolute inset-0 bg-ink/10" style={{ clipPath: `inset(0 0 0 ${position}%)` }}>
          {papers.map(({ left, top, tag, en, id }, index) => (
            <div
              key={left}
              className="absolute flex h-[62%] items-start border border-white/65"
              style={{ left, top, width: index === papers.length - 1 ? "32%" : "24%" }}
            >
              <span className="absolute -right-px -bottom-px size-3 border-r-2 border-b-2" style={{ borderColor: tag }} />
              <span className="max-w-full px-1.5 py-1 text-[9px] leading-tight font-bold text-ink sm:text-[11px]" style={{ backgroundColor: tag }}>
                {isId ? id : en}
              </span>
            </div>
          ))}
        </div>
        <div aria-hidden="true" className="pointer-events-none absolute inset-y-0 w-px bg-white" style={{ left: `${position}%` }}>
          <span className="absolute top-1/2 left-1/2 grid size-10 -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full border border-white/80 bg-[#bbebc8] text-xl font-bold text-ink shadow-[0_0_0_4px_#15292255]">↔</span>
        </div>
        <input
          type="range"
          min={3}
          max={97}
          value={position}
          onChange={(event) => setPosition(Number(event.target.value))}
          aria-label={isId ? "Tampilkan bidang pada lembar makalah" : "Reveal the research fields on the papers"}
          aria-valuetext={isId ? `${100 - position}% area berlabel` : `${100 - position}% of image annotated`}
          className="absolute inset-0 m-0 h-full w-full cursor-ew-resize appearance-none bg-transparent focus:outline-none! [&::-moz-range-thumb]:size-px [&::-moz-range-thumb]:border-0 [&::-moz-range-thumb]:bg-transparent [&::-webkit-slider-thumb]:size-px [&::-webkit-slider-thumb]:appearance-none"
        />
      </div>
    </figure>
  );
}
