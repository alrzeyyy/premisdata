import type { DomainFilter, UILang } from "./types";

export const I18N = {
  en: {
    pageTitle: "PREMISDATA: Research Index for Computer Science, Mathematics, and Statistics",
    a11y: {
      skip: "Skip to main content",
      mainNav: "Primary navigation",
      mobileNav: "Mobile navigation",
      translateToggle: "Switch full website language between English and Indonesian",
      searchBtn: "Jump to search",
      disciplineTabs: "Filter by discipline",
      topicTicker: "Active research topics",
      prevSlide: "Previous highlight card",
      nextSlide: "Next highlight card",
      scopeFilter: "Filter analytics by discipline",
      searchInput: "Search publications",
      clearSearch: "Clear search query",
      categorySelect: "Filter by sub-field",
      sortSelect: "Sort publications",
      pagination: "Catalog pagination",
      closePopup: "Close popup",
    },
    nav: {
      overview: "Overview",
      highlights: "Highlights",
      fields: "Fields",
      trends: "Trends",
      catalog: "Catalog",
      search: "Search",
      translateBtn: "Indonesia",
      translatingBtn: "Translating...",
    },
    hero: {
      kicker: "Open research index · arXiv",
      titlePrefix: "Track what researchers are publishing in ",
      titleAccent: "computer science, math, and statistics",
      titleSuffix: ".",
      desc: "PREMISDATA gathers live arXiv RSS feeds and yearly trends across three core fields so you can follow new preprints, read abstracts with rendered math formulas, and switch the whole page into Indonesian with one click.",
      ctaCatalog: "Browse papers",
      ctaTrends: "Explore trends",
      indexTotalLabel: "Indexed preprints",
      topTopicPrefix: "Leading topic:",
      summaryCaption:
        "Cleaned with Apache Spark and indexed for full-text search with math notation preserved.",
    },
    domains: {
      cs: "Computer Science",
      csShort: "CS",
      csDesc: "Artificial intelligence, machine learning, language models, computer vision, security, and robotics.",
      math: "Mathematics",
      mathDesc: "Optimization, probability, combinatorics, number theory, and differential equations.",
      stat: "Statistics",
      statDesc: "Statistical machine learning, methodology, theory, applications, and statistical computing.",
    },
    scope: {
      all: "All fields",
    },
    common: {
      papersUnit: "papers",
      paperSingular: "paper",
      mentionsUnit: "mentions",
      subfieldsUnit: "sub-fields",
      other: "Other",
      loadingTopics: "Loading active research topics...",
      loadingWindow: "Loading index window...",
      loadingDates: "Loading dates...",
      noData: "No data is available for this selection yet.",
      loadError: "Could not load data right now:",
    },
    spotlight: {
      kicker: "Horizontal reading reel",
      title: "Recent papers worth opening first",
      hint: "Scroll down or use arrows to slide",
      coverLabel: "Latest batch",
      coverHeading: "Fresh uploads straight from the current arXiv window.",
      coverDesc:
        "Each card shows a recent paper with its field, primary category, and lead authors. Select any card to read the full abstract or copy its BibTeX citation.",
      readCard: "Read paper",
      empty: "Recent highlight papers will appear here once loaded.",
    },
    pinned: {
      kicker: "Pinned field briefing",
      shareLabel: "of index",
      applyBtn: "Filter charts to this field",
      rightKicker: "How to read the index",
      rightTitle: "Three disciplines, measured on the same scale",
      metricPapers: "Indexed papers",
      metricCats: "Sub-fields",
      metricShare: "Index share",
      step0Title: "All three fields combined",
      step0Body:
        "Every preprint is pulled from arXiv, filtered strictly to Computer Science, Mathematics, and Physics, and cleaned with Apache Spark so weekly counts and topic frequencies stay consistent.",
      stepCsBody:
        "Most new submissions cluster around machine learning, vision, and language models. Switch the dashboard scope to CS whenever you want to isolate AI and systems research.",
      stepMathBody:
        "Combinatorics, number theory, and applied analysis lead current math uploads. Formulas inside titles and abstracts stay intact even when you translate the page.",
      stepPhysicsBody:
        "Quantum physics accounts for the largest single sub-field in this dataset, alongside condensed matter and cosmology. Select this field to inspect its weekly pace.",
      indexedCount: "{n} papers indexed",
    },
    trends: {
      kicker: "Interactive data suite",
      title: "Publication timeline and term index",
      subtitle:
        "Switch disciplines, hover yearly curves (2021–2026) for totals, and click any topic node to filter the paper catalog below.",
      kpiTotal: "Indexed",
      kpiCats: "Sub-fields",
      kpiTopTopic: "Top concept",
    },
    charts: {
      timelineKicker: "Publication timeline",
      timelineSubfields: "Yearly output by discipline",
      timelineDomains: "Yearly output by discipline",
      timelineMonthly: "Monthly output by discipline",
      timelineHint:
        "Switch between yearly or monthly ranges and hover any point to inspect exact totals from arXiv.",
      granularityYear: "Yearly",
      granularityMonth: "Monthly",
      rangeTo: "to",
      groupCategory: "Sub-fields",
      groupDomain: "By field",
      modeSpline: "Curve",
      modeStream: "Stream",
      modeBar: "Bars",
      weekTotal: "Total",
      distKicker: "Category balance",
      distTitle: "Where submissions concentrate",
      distHint: "Click any block or ring slice to filter the catalog by that exact sub-field.",
      preparingSubcats: "Preparing sub-field data ({done}/{total})…",
      rateLimitedNote: "Cooling down to respect arXiv rate limit…",
      velocityKicker: "Growth & velocity",
      velocityTitle: "Discipline pace and peak output",
      velocityHint: "Change from start to end of the selected range, period averages, and peak output. Click any field to filter.",
      velocityChange: "Range change",
      velocityAvg: "Avg / period",
      velocityPeak: "Peak period",
      velocityPerYear: "/ yr",
      velocityPerMonth: "/ mo",
      velocityShareShift: "Share",
      velocityChangeInfo:
        "Percentage growth or decline from the first period to the last period in your selected range.",
      velocityAvgInfo:
        "Average number of papers published per year (or per month) across the selected range.",
      velocityPeakInfo:
        "The single year or month with the highest total publication output in this range.",
      velocityDisciplineInfo:
        "Shows this field's growth rate, average output per period, and peak period.",
    },
    catalog: {
      kicker: "Full-text archive",
      titlePrefix: "Paper catalog and ",
      titleAccent: "instant translation",
      subtitle:
        "Search across titles, abstracts, and authors. Math notation stays readable even after translation.",
      searchPlaceholder: "Search titles, abstracts, concepts, or authors...",
      allCategories: "All sub-fields",
      sortRelevance: "Most relevant",
      sortNewest: "Newest first",
      translateBtn: "Translate page (ID)",
      restoreBtn: "Show original (EN)",
      translatingBtn: "Translating page...",
      loading: "Loading papers...",
      empty:
        "No matching papers found. Try another keyword or clear one of the active filters.",
      openReader: "Read abstract",
      fullAbstract: "Expand",
      compactAbstract: "Collapse",
      copyCite: "Cite",
      translatedBadge: "Translated",
      filterField: "Field",
      filterQuery: "Search",
      filterSubfield: "Sub-field",
    },
    pagination: {
      prev: "Previous",
      next: "Next",
      jumpLabel: "Go to page",
      go: "Go",
      invalidRange: "Enter a page number between 1 and {max}.",
      jumped: "Jumped to page {page}.",
    },
    authors: {
      kicker: "Active contributors",
      title: "Most frequent authors",
      loading: "Loading authors...",
      empty: "No author statistics available yet.",
    },
    rail: {
      tipsKicker: "Reading shortcuts",
      tipsTitle: "Faster ways to navigate",
      tipSearch: "Jump to the catalog search box",
      tipEsc: "Close the paper reader or popup",
      tipTranslate: "Translate the entire site in one click",
    },
    footer: {
      note: "An open research index tracking arXiv preprints in Computer Science, Mathematics, and Physics, complete with interactive charts and math-safe translation.",
      sections: "Sections",
      fields: "Disciplines",
      tools: "Tools",
      openDigest: "Quick topic digest",
      switchLang: "Switch to Bahasa Indonesia",
      copyright: "© 2026 PREMISDATA. All paper links point directly to open arXiv records.",
    },
    reader: {
      close: "Close ×",
      translateLabel: "Paper language",
      abstract: "Abstract",
      openPdf: "Open PDF",
      sourcePage: "arXiv record",
      copyCite: "Copy BibTeX",
      translating: "Translating...",
      translated: "Translated to {lang}",
      failed: "Translation unavailable right now",
    },
    exit: {
      kicker: "Before you leave",
      title: "Want to jump straight to today's busiest topic?",
      descDefault:
        "Pick one of the most active concepts in the current batch to inspect its papers before you go.",
      descLive:
        "Right now, {count} indexed papers are ready to browse, led by {topic}. Pick a topic below or stay on this page.",
      statPapers: "Indexed papers",
      statCats: "Active sub-fields",
      statTop: "Top concept",
      primaryCta: "Explore {topic} papers",
      primaryCtaFallback: "Explore top topic",
      stayBtn: "Stay on page",
    },
    toast: {
      switchedId: "Switched the site to Bahasa Indonesia and translating visible papers.",
      switchedEn: "Switched back to English.",
      citeCopied: "BibTeX citation copied to clipboard.",
      citeFailed: "Could not copy citation.",
      translateError: "Some papers could not be translated right now.",
      filterApplied: "Filtered view to {label}.",
    },
  },
  id: {
    pageTitle: "PREMISDATA: Indeks Riset Ilmu Komputer, Matematika, dan Statistika",
    a11y: {
      skip: "Langsung ke konten utama",
      mainNav: "Navigasi utama",
      mobileNav: "Navigasi seluler",
      translateToggle: "Ubah bahasa seluruh situs antara Inggris dan Indonesia",
      searchBtn: "Buka kolom pencarian",
      disciplineTabs: "Saring berdasarkan bidang ilmu",
      topicTicker: "Topik riset yang sedang aktif",
      prevSlide: "Kartu sorotan sebelumnya",
      nextSlide: "Kartu sorotan berikutnya",
      scopeFilter: "Saring grafik berdasarkan bidang ilmu",
      searchInput: "Cari publikasi",
      clearSearch: "Hapus kata pencarian",
      categorySelect: "Saring berdasarkan sub-bidang",
      sortSelect: "Urutkan publikasi",
      pagination: "Navigasi halaman katalog",
      closePopup: "Tutup jendela",
    },
    nav: {
      overview: "Beranda",
      highlights: "Sorotan",
      fields: "Bidang",
      trends: "Tren",
      catalog: "Katalog",
      search: "Cari",
      translateBtn: "English",
      translatingBtn: "Menerjemahkan...",
    },
    hero: {
      kicker: "Indeks riset terbuka · arXiv",
      titlePrefix: "Pantau riset terbaru di bidang ",
      titleAccent: "ilmu komputer, matematika, dan statistika",
      titleSuffix: ".",
      desc: "PREMISDATA menghimpun RSS feed arXiv terbaru dan tren tahunan dari tiga bidang utama. Anda bisa memantau rilis naskah harian, membaca abstrak dengan rumus matematika yang rapi, dan menerjemahkan seluruh halaman dengan satu tombol.",
      ctaCatalog: "Buka katalog",
      ctaTrends: "Lihat tren",
      indexTotalLabel: "Naskah terindeks",
      topTopicPrefix: "Topik teratas:",
      summaryCaption:
        "Diproses memakai Apache Spark dan diindeks untuk pencarian teks penuh tanpa merusak notasi matematika.",
    },
    domains: {
      cs: "Ilmu Komputer",
      csShort: "CS",
      csDesc: "Kecerdasan buatan, pembelajaran mesin, model bahasa, visi komputer, keamanan siber, dan robotika.",
      math: "Matematika",
      mathDesc: "Optimasi, probabilitas, kombinatorika, teori bilangan, dan persamaan diferensial.",
      stat: "Statistika",
      statDesc: "Pembelajaran mesin statistika, metodologi, teori, aplikasi, dan komputasi statistika.",
    },
    scope: {
      all: "Semua bidang",
    },
    common: {
      papersUnit: "naskah",
      paperSingular: "naskah",
      mentionsUnit: "sebutan",
      subfieldsUnit: "sub-bidang",
      other: "Lainnya",
      loadingTopics: "Memuat topik riset yang sedang aktif...",
      loadingWindow: "Memuat rentang indeks...",
      loadingDates: "Memuat tanggal...",
      noData: "Belum ada data untuk pilihan ini.",
      loadError: "Data belum bisa dimuat sekarang:",
    },
    spotlight: {
      kicker: "Galeri gulir horizontal",
      title: "Naskah terbaru yang layak dibaca lebih dulu",
      hint: "Gulir ke bawah atau klik panah untuk menggeser",
      coverLabel: "Unggahan terbaru",
      coverHeading: "Kumpulan naskah segar dari periode arXiv saat ini.",
      coverDesc:
        "Setiap kartu menampilkan naskah terbaru lengkap dengan bidang, sub-kategori, dan penulis utamanya. Klik kartu mana saja untuk membaca abstrak utuh atau menyalin sitasi BibTeX.",
      readCard: "Baca naskah",
      empty: "Kartu naskah terbaru akan muncul setelah data selesai dimuat.",
    },
    pinned: {
      kicker: "Ringkasan bidang tersemat",
      shareLabel: "dari indeks",
      applyBtn: "Fokuskan grafik ke bidang ini",
      rightKicker: "Cara membaca indeks",
      rightTitle: "Tiga bidang ilmu diukur dengan standar yang sama",
      metricPapers: "Jumlah naskah",
      metricCats: "Sub-bidang",
      metricShare: "Porsi indeks",
      step0Title: "Gabungan tiga bidang utama",
      step0Body:
        "Setiap naskah diambil dari arXiv, disaring khusus untuk Ilmu Komputer, Matematika, dan Fisika, lalu dibersihkan memakai Apache Spark agar hitungan mingguan dan frekuensi topik tetap konsisten.",
      stepCsBody:
        "Sebagian besar naskah baru terkumpul di pembelajaran mesin, visi komputer, dan model bahasa. Alihkan filter ke bidang ini saat Anda ingin memantau riset AI dan sistem komputasi saja.",
      stepMathBody:
        "Kombinatorika, teori bilangan, dan analisis terapan mendominasi unggahan matematika saat ini. Rumus di dalam judul dan abstrak tetap terbaca utuh setelah halaman diterjemahkan.",
      stepPhysicsBody:
        "Fisika kuantum menjadi sub-bidang terbesar dalam kumpulan data ini, diikuti materi terkondensasi dan kosmologi. Pilih bidang ini untuk melihat laju publikasi mingguannya.",
      indexedCount: "{n} naskah terindeks",
    },
    trends: {
      kicker: "Visualisasi data interaktif",
      title: "Linimasa publikasi dan indeks istilah",
      subtitle:
        "Ganti bidang ilmu, arahkan kursor ke kurva tahunan (2021–2026) untuk melihat jumlahnya, lalu klik lingkaran istilah untuk menyaring katalog di bawah.",
      kpiTotal: "Terindeks",
      kpiCats: "Sub-bidang",
      kpiTopTopic: "Konsep teratas",
    },
    charts: {
      timelineKicker: "Linimasa publikasi",
      timelineSubfields: "Publikasi tahunan per bidang",
      timelineDomains: "Publikasi tahunan per bidang",
      timelineMonthly: "Publikasi bulanan per bidang",
      timelineHint:
        "Pilih rentang tahunan atau bulanan, lalu arahkan kursor ke titik mana saja untuk melihat jumlah tepatnya dari arXiv.",
      granularityYear: "Tahunan",
      granularityMonth: "Bulanan",
      rangeTo: "s/d",
      groupCategory: "Sub-bidang",
      groupDomain: "Per bidang",
      modeSpline: "Kurva",
      modeStream: "Aliran",
      modeBar: "Batang",
      weekTotal: "Total",
      distKicker: "Sebaran kategori",
      distTitle: "Di mana publikasi paling banyak terkumpul",
      distHint:
        "Klik balok atau irisan cincin mana saja untuk langsung menyaring katalog ke sub-bidang itu.",
      preparingSubcats: "Menyiapkan data sub-bidang ({done}/{total})…",
      rateLimitedNote: "Menunggu jeda aman agar tidak terkena batas arXiv…",
      velocityKicker: "Pertumbuhan & laju",
      velocityTitle: "Laju pertumbuhan dan puncak publikasi",
      velocityHint: "Perubahan dari awal ke akhir rentang pilihan, rata-rata per periode, dan titik puncak. Klik bidang untuk menyaring.",
      velocityChange: "Perubahan rentang",
      velocityAvg: "Rata-rata / periode",
      velocityPeak: "Periode puncak",
      velocityPerYear: "/ thn",
      velocityPerMonth: "/ bln",
      velocityShareShift: "Porsi",
      velocityChangeInfo:
        "Persentase kenaikan atau penurunan publikasi dari periode awal ke periode akhir pada rentang yang dipilih.",
      velocityAvgInfo:
        "Rata-rata jumlah naskah yang terbit per tahun (atau per bulan) selama rentang waktu yang dipilih.",
      velocityPeakInfo:
        "Satu tahun atau bulan dengan jumlah publikasi tertinggi pada rentang waktu ini.",
      velocityDisciplineInfo:
        "Menampilkan laju perubahan bidang ini, rata-rata per periode, dan periode puncaknya.",
    },
    catalog: {
      kicker: "Arsip pencarian penuh",
      titlePrefix: "Katalog publikasi dan ",
      titleAccent: "terjemahan cepat",
      subtitle:
        "Cari lewat judul, abstrak, atau nama peneliti. Notasi matematika tetap terbaca rapi setelah diterjemahkan.",
      searchPlaceholder: "Cari judul, abstrak, konsep, atau nama peneliti...",
      allCategories: "Semua sub-bidang",
      sortRelevance: "Paling relevan",
      sortNewest: "Paling baru",
      translateBtn: "Terjemahkan halaman (ID)",
      restoreBtn: "Tampilkan asli (EN)",
      translatingBtn: "Menerjemahkan halaman...",
      loading: "Memuat katalog publikasi...",
      empty:
        "Tidak ada publikasi yang cocok. Coba kata kunci lain atau hapus salah satu filter aktif.",
      openReader: "Baca abstrak",
      fullAbstract: "Perluas",
      compactAbstract: "Ringkas",
      copyCite: "Sitasi",
      translatedBadge: "Terjemahan",
      filterField: "Bidang",
      filterQuery: "Pencarian",
      filterSubfield: "Sub-bidang",
    },
    pagination: {
      prev: "Sebelumnya",
      next: "Berikutnya",
      jumpLabel: "Ke halaman",
      go: "Buka",
      invalidRange: "Masukkan nomor halaman antara 1 sampai {max}.",
      jumped: "Berpindah ke halaman {page}.",
    },
    authors: {
      kicker: "Kontributor aktif",
      title: "Peneliti paling produktif",
      loading: "Memuat daftar peneliti...",
      empty: "Data peneliti belum tersedia.",
    },
    rail: {
      tipsKicker: "Pintasan cepat",
      tipsTitle: "Cara lebih cepat menelusuri situs",
      tipSearch: "Langsung pindah ke kolom pencarian katalog",
      tipEsc: "Tutup panel pembaca naskah atau jendela sembulan",
      tipTranslate: "Terjemahkan seluruh isi situs dengan satu tombol",
    },
    footer: {
      note: "Indeks riset terbuka yang memantau pracetak arXiv di bidang Ilmu Komputer, Matematika, dan Fisika, lengkap dengan grafik interaktif dan terjemahan yang menjaga rumus matematika.",
      sections: "Bagian",
      fields: "Bidang ilmu",
      tools: "Alat bantu",
      openDigest: "Ringkasan topik cepat",
      switchLang: "Switch to English",
      copyright:
        "© 2026 PREMISDATA. Seluruh tautan naskah mengarah langsung ke arsip terbuka arXiv.",
    },
    reader: {
      close: "Tutup ×",
      translateLabel: "Bahasa naskah",
      abstract: "Abstrak",
      openPdf: "Buka PDF",
      sourcePage: "Halaman arXiv",
      copyCite: "Salin BibTeX",
      translating: "Menerjemahkan...",
      translated: "Diterjemahkan ke {lang}",
      failed: "Layanan terjemahan sedang sibuk",
    },
    exit: {
      kicker: "Sebelum Anda pergi",
      title: "Ingin langsung melihat topik yang paling ramai minggu ini?",
      descDefault:
        "Pilih salah satu konsep yang paling banyak dibahas dalam koleksi saat ini untuk melihat naskahnya.",
      descLive:
        "Saat ini ada {count} naskah terindeks yang siap dibaca, dipimpin oleh topik {topic}. Pilih pintasan di bawah atau tetap di halaman ini.",
      statPapers: "Naskah terindeks",
      statCats: "Sub-bidang aktif",
      statTop: "Konsep teratas",
      primaryCta: "Lihat naskah {topic}",
      primaryCtaFallback: "Lihat topik teratas",
      stayBtn: "Tetap di halaman",
    },
    toast: {
      switchedId: "Seluruh situs beralih ke Bahasa Indonesia dan naskah sedang diterjemahkan.",
      switchedEn: "Kembali ke bahasa default (English).",
      citeCopied: "Sitasi BibTeX berhasil disalin.",
      citeFailed: "Gagal menyalin sitasi.",
      translateError: "Sebagian naskah gagal diterjemahkan sementara.",
      filterApplied: "Tampilan disaring ke {label}.",
    },
  },
} as const;

export type Dict = (typeof I18N)["en"];

export function formatMessage(template: string, vars?: Record<string, string | number>): string {
  if (!vars) return template;
  return template.replace(/\{(\w+)\}/g, (_, k) => String(vars[k] ?? ""));
}

export function getLocale(lang: UILang): string {
  return lang === "id" ? "id-ID" : "en-US";
}

export function formatNumber(n: number | undefined | null, lang: UILang): string {
  return new Intl.NumberFormat(getLocale(lang)).format(Number(n || 0));
}

export function formatDate(iso: string | undefined | null, lang: UILang, short = false): string {
  if (!iso) return "-";
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return iso;
  return new Intl.DateTimeFormat(getLocale(lang), {
    day: "2-digit",
    month: "short",
    ...(short ? {} : { year: "numeric" }),
  }).format(d);
}

export function domainLabel(key: DomainFilter, lang: UILang): string {
  const dict = I18N[lang];
  if (key === "all") return dict.scope.all;
  return dict.domains[key] || key;
}
