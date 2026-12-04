"use client";

import { useState } from "react";
import { ARXIV_SUBCATEGORIES } from "@/lib/arxiv-categories";
import { domainLabel } from "@/lib/i18n";
import type { DomainKey, UILang } from "@/lib/types";
import { Modal } from "./Modal";

const descriptions: Record<string, [english: string, indonesian: string]> = {
  "cs.AI": ["Reasoning, planning, and representing knowledge in AI systems.", "Penalaran, perencanaan, dan representasi pengetahuan dalam sistem AI."],
  "cs.LG": ["Methods that learn from data or feedback, including how to evaluate and improve them.", "Metode yang belajar dari data atau umpan balik, termasuk cara menguji dan memperbaikinya."],
  "cs.CL": ["How computers process human language, including text and speech.", "Cara komputer mengolah bahasa manusia, termasuk teks dan ujaran."],
  "cs.CV": ["Recognizing objects, scenes, and patterns in images or video.", "Cara mengenali objek, adegan, dan pola dalam gambar atau video."],
  "cs.CR": ["Protecting information and systems, including encryption and authentication.", "Perlindungan informasi dan sistem, termasuk enkripsi dan autentikasi."],
  "cs.RO": ["How robots sense their surroundings, plan actions, and move.", "Cara robot membaca lingkungan, merencanakan tindakan, dan bergerak."],
  "cs.SE": ["Tools and methods for designing, testing, and maintaining software.", "Alat dan metode untuk merancang, menguji, dan merawat perangkat lunak."],
  "cs.DC": ["Splitting computation across machines or processors.", "Pembagian pekerjaan komputasi ke beberapa mesin atau prosesor."],
  "math.OC": ["Finding optimal solutions and controlling how systems change.", "Mencari solusi optimal dan mengendalikan perubahan sistem."],
  "math.ST": ["Mathematical foundations of statistical inference.", "Dasar matematika untuk menarik kesimpulan dari data."],
  "math.NA": ["Numerical approximations, their accuracy, and their stability.", "Pendekatan numerik serta ketepatan dan kestabilannya."],
  "math.PR": ["Mathematics of randomness, distributions, and stochastic processes.", "Matematika tentang keacakan, distribusi, dan proses stokastik."],
  "math.CO": ["Counting and studying discrete structures such as graphs.", "Pencacahan dan kajian struktur diskret seperti graf."],
  "math.NT": ["Properties of numbers, including integers and primes.", "Sifat bilangan, termasuk bilangan bulat dan bilangan prima."],
  "math.AG": ["Geometric objects defined by polynomial equations.", "Objek geometri yang ditentukan oleh persamaan polinomial."],
  "math.AP": ["Properties and solutions of partial differential equations.", "Sifat dan solusi persamaan diferensial parsial."],
  "stat.ML": ["Learning from data with an emphasis on statistical models and inference.", "Pembelajaran dari data dengan fokus pada model dan inferensi statistik."],
  "stat.ME": ["Methods for collecting, modeling, and analyzing data.", "Metode untuk mengumpulkan, memodelkan, dan menganalisis data."],
  "stat.TH": ["Theoretical properties of statistical methods and models.", "Sifat teoretis metode dan model statistik."],
  "stat.AP": ["Using statistics to answer questions in applied fields.", "Penggunaan statistika untuk menjawab pertanyaan di bidang terapan."],
  "stat.CO": ["Algorithms and computing tools for statistical analysis.", "Algoritma dan alat komputasi untuk analisis statistik."],
  "stat.OT": ["Statistical research outside the other listed categories.", "Riset statistika di luar kategori lain yang tercantum."],
};

export function SubfieldGuide({ lang }: { lang: UILang }) {
  const [open, setOpen] = useState(false);
  const [field, setField] = useState<DomainKey>("cs");
  const isId = lang === "id";
  const title = isId ? "Arti kode subbidang" : "Subfield code guide";

  return (
    <>
      <button
        type="button"
        aria-haspopup="dialog"
        onClick={() => setOpen(true)}
        className="min-h-11 shrink-0 cursor-pointer rounded-md border border-ink/15 bg-mineral px-3 text-sm font-semibold text-accent hover:bg-mineral-subtle"
      >
        {isId ? "Arti kode" : "Code guide"}
      </button>
      {open && (
        <Modal
          labelledBy="subfield-guide-title"
          onClose={() => setOpen(false)}
          className="fixed inset-0 m-auto max-h-[85dvh] w-[min(42rem,calc(100%-2rem))] max-w-none flex-col overflow-hidden rounded-2xl border border-ink/15 bg-white text-ink shadow-[var(--shadow-lg)] open:flex"
        >
          <div className="flex shrink-0 items-center justify-between gap-4 border-b border-ink/12 bg-mineral px-4 py-2 sm:px-6">
            <h2 id="subfield-guide-title" className="font-heading text-xl font-semibold">{title}</h2>
            <button type="button" onClick={() => setOpen(false)} className="min-h-11 cursor-pointer px-2 text-sm font-semibold text-accent">
              {isId ? "Tutup" : "Close"}
            </button>
          </div>
          <div role="group" aria-label={isId ? "Bidang riset" : "Research field"} className="grid shrink-0 grid-cols-3 gap-1 bg-white px-3 py-3 sm:px-5">
            {(["cs", "math", "stat"] as const).map((domain) => (
              <button
                key={domain}
                type="button"
                aria-pressed={field === domain}
                onClick={() => setField(domain)}
                className="min-h-11 cursor-pointer rounded-lg px-1 text-xs font-semibold text-ink-secondary hover:bg-mineral aria-pressed:bg-ink aria-pressed:text-white sm:px-2 sm:text-sm"
              >
                {domainLabel(domain, lang)}
              </button>
            ))}
          </div>
          <dl key={field} tabIndex={0} className="no-scrollbar grid min-h-0 gap-2 overflow-y-auto overscroll-contain px-3 pb-4 focus-visible:outline-offset-[-2px] sm:grid-cols-2 sm:px-5">
            {ARXIV_SUBCATEGORIES.filter((category) => category.domain === field).map((category) => (
              <div key={category.code} className="rounded-lg border border-ink/10 bg-mineral/55 p-3">
                <dt className="flex flex-wrap items-baseline gap-x-2 font-semibold">
                  <code className="rounded bg-mineral px-1.5 py-0.5 text-xs text-accent">{category.code}</code>
                  {isId ? category.nameId : category.nameEn}
                </dt>
                <dd className="mt-1 text-sm leading-relaxed text-ink-secondary">
                  {descriptions[category.code]?.[isId ? 1 : 0]}
                </dd>
              </div>
            ))}
          </dl>
        </Modal>
      )}
    </>
  );
}
