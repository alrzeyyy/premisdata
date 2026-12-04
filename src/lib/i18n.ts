import type { DomainFilter, UILang } from "./types";

export const I18N = {
  en: {
    pageTitle: "Premisdata | Open research index",
    a11y: {
      skip: "Skip to main content",
      mainNav: "Primary navigation",
      mobileNav: "Mobile navigation",
      translateToggle: "Switch full website language between English and Indonesian",
      searchBtn: "Jump to search",
      disciplineTabs: "Filter by discipline",
      topicTicker: "Popular topics",
      prevSlide: "Previous paper",
      nextSlide: "Next paper",
      scopeFilter: "Filter analytics by discipline",
      searchInput: "Search publications",
      clearSearch: "Clear search query",
      categorySelect: "Filter by sub-field",
      sortSelect: "Sort publications",
      pagination: "Catalog pagination",
      closePopup: "Close popup",
    },
    nav: {
      overview: "Home",
      highlights: "Highlights",
      fields: "Fields",
      trends: "Trends",
      catalog: "Catalog",
      search: "Search",
      translateBtn: "Indonesia",
      translatingBtn: "Translating...",
    },
    hero: {
      kicker: "Open research index",
      titlePrefix: "Three fields, ",
      titleAccent: "one research index",
      titleSuffix: ".",
      desc: "Explore what researchers are publishing in computer science, mathematics, and statistics.",
      indexTotalLabel: "Indexed preprints",
      topTopicPrefix: "Top topic",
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
      loadingTopics: "Loading topics...",
      loadingWindow: "Loading dates...",
      loadingDates: "Loading dates...",
      noData: "No data is available for this selection yet.",
      loadError: "Data could not load.",
    },
    spotlight: {
      title: "Papers in focus",
      readCard: "Read paper",
      empty: "Waiting for the latest papers.",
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
        "The index tracks weekly publication counts and popular topics across computer science, mathematics, and statistics.",
      stepCsBody:
        "Most new submissions cluster around machine learning, vision, and language models. Switch the dashboard scope to CS whenever you want to isolate AI and systems research.",
      stepMathBody:
        "Combinatorics, number theory, and applied analysis lead current math uploads. Formulas inside titles and abstracts stay intact even when you translate the page.",
      stepPhysicsBody:
        "Quantum physics accounts for the largest single sub-field in this dataset, alongside condensed matter and cosmology. Select this field to inspect its weekly pace.",
      indexedCount: "{n} papers indexed",
    },
    trends: {
      title: "Publication trends",
      subtitle: "Compare fields over time or pick a subfield to browse its papers.",
      kpiTotal: "Indexed",
      kpiCats: "Sub-fields",
      kpiTopTopic: "Top topic",
    },
    charts: {
      timelineSubfields: "Yearly output by discipline",
      timelineDomains: "Yearly output by discipline",
      timelineMonthly: "Monthly output by discipline",
      timelineHint: "Pick a date range. Select a point for the exact count.",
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
      distTitle: "Papers by subfield",
      distHint: "Select a subfield to see its papers.",
      preparingSubcats: "Loading subfields",
      rateLimitedNote: "Waiting for more publication data.",
      velocityKicker: "Growth & velocity",
      velocityTitle: "Research momentum",
      velocityHint: "Compare the change, average, and busiest period in your date range.",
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
      timelineLabel: "Publication timeline",
      periodLabel: "Inspect period",
      distLabel: "Distribution by subfield",
    },
    catalog: {
      source: "Search source",
      recent: "Recent papers",
      archive: "Search archive",
      search: "Search",
      archivePrompt: "Search the archive by title, keyword, or author.",
      archiveError: "Could not load the archive. Try searching again.",
      subtitle: "Find papers by title, abstract, or author. You can translate abstracts in the reader.",
      searchPlaceholder: "Title, topic, or author",
      allCategories: "All sub-fields",
      sortRelevance: "Most relevant",
      sortNewest: "Newest first",
      loading: "Loading papers...",
      empty: "No papers found. Try another search or remove a filter.",
      openReader: "Read abstract",
      copyCite: "Copy citation",
      translatedBadge: "Translated",
      filterField: "Field",
      filterQuery: "Search",
      filterSubfield: "Sub-field",
      title: "Paper catalog",
      recentError: "Recent papers could not load. Try refreshing the page.",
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
      title: "Authors in this index",
      loading: "Loading authors...",
      empty: "No author statistics available yet.",
    },
    footer: {
      description: "An open research index for computer science, mathematics, and statistics.",
      popularTopic: "Popular topic",
    },
    reader: {
      close: "Close",
      translateLabel: "Paper language",
      abstract: "Abstract",
      openPdf: "Open PDF",
      sourcePage: "Original source",
      copyCite: "Copy BibTeX",
      translating: "Translating...",
      translated: "Translated to {lang}",
      failed: "Could not translate this paper.",
    },
    exit: {
      title: "Popular topics",
      descDefault: "Choose a topic to find its papers.",
      descLive: "Of the {count} papers in the index, {topic} is the most discussed topic.",
      statPapers: "Indexed papers",
      statCats: "Active sub-fields",
      statTop: "Top topic",
      primaryCta: "Explore {topic} papers",
      primaryCtaFallback: "Explore top topic",
      stayBtn: "Close",
    },
    toast: {
      switchedId: "Site language set to Indonesian.",
      switchedEn: "Site language set to English.",
      citeCopied: "BibTeX copied.",
      citeFailed: "Could not copy citation.",
      translateError: "Some papers could not be translated right now.",
      filterApplied: "Showing {label}.",
    },
  },
  id: {
    pageTitle: "Premisdata | Indeks riset terbuka",
    a11y: {
      skip: "Langsung ke konten utama",
      mainNav: "Navigasi utama",
      mobileNav: "Navigasi seluler",
      translateToggle: "Ubah bahasa seluruh situs antara Inggris dan Indonesia",
      searchBtn: "Buka kolom pencarian",
      disciplineTabs: "Saring berdasarkan bidang ilmu",
      topicTicker: "Topik populer",
      prevSlide: "Makalah sebelumnya",
      nextSlide: "Makalah berikutnya",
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
      kicker: "Indeks riset terbuka",
      titlePrefix: "Tiga bidang, ",
      titleAccent: "satu indeks riset",
      titleSuffix: ".",
      desc: "Telusuri riset terbaru di bidang ilmu komputer, matematika, dan statistika.",
      indexTotalLabel: "Makalah dalam indeks",
      topTopicPrefix: "Topik teratas",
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
      papersUnit: "makalah",
      paperSingular: "makalah",
      mentionsUnit: "kemunculan",
      subfieldsUnit: "subbidang",
      other: "Lainnya",
      loadingTopics: "Memuat topik...",
      loadingWindow: "Memuat tanggal...",
      loadingDates: "Memuat tanggal...",
      noData: "Belum ada data untuk pilihan ini.",
      loadError: "Data gagal dimuat.",
    },
    spotlight: {
      title: "Makalah pilihan",
      readCard: "Baca makalah",
      empty: "Menunggu makalah terbaru.",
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
        "Indeks ini melacak jumlah publikasi mingguan dan topik populer di bidang ilmu komputer, matematika, dan statistika.",
      stepCsBody:
        "Sebagian besar naskah baru terkumpul di pembelajaran mesin, visi komputer, dan model bahasa. Alihkan filter ke bidang ini saat Anda ingin memantau riset AI dan sistem komputasi saja.",
      stepMathBody:
        "Kombinatorika, teori bilangan, dan analisis terapan mendominasi unggahan matematika saat ini. Rumus di dalam judul dan abstrak tetap terbaca utuh setelah halaman diterjemahkan.",
      stepPhysicsBody:
        "Fisika kuantum menjadi sub-bidang terbesar dalam kumpulan data ini, diikuti materi terkondensasi dan kosmologi. Pilih bidang ini untuk melihat laju publikasi mingguannya.",
      indexedCount: "{n} naskah terindeks",
    },
    trends: {
      title: "Tren publikasi",
      subtitle: "Bandingkan jumlah publikasi antarbidang atau pilih subbidang untuk melihat makalahnya.",
      kpiTotal: "Terindeks",
      kpiCats: "Subbidang",
      kpiTopTopic: "Topik teratas",
    },
    charts: {
      timelineSubfields: "Publikasi tahunan per bidang",
      timelineDomains: "Publikasi tahunan per bidang",
      timelineMonthly: "Publikasi bulanan per bidang",
      timelineHint: "Pilih rentang tanggal. Pilih titik pada grafik untuk melihat jumlahnya.",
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
      distTitle: "Makalah per subbidang",
      distHint: "Pilih subbidang untuk melihat daftar makalah.",
      preparingSubcats: "Memuat subbidang",
      rateLimitedNote: "Menunggu data publikasi tambahan.",
      velocityKicker: "Pertumbuhan & laju",
      velocityTitle: "Momentum riset",
      velocityHint: "Bandingkan perubahan, rata-rata, dan periode dengan publikasi terbanyak.",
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
      timelineLabel: "Linimasa publikasi",
      periodLabel: "Lihat periode",
      distLabel: "Sebaran per subbidang",
    },
    catalog: {
      source: "Sumber pencarian",
      recent: "Makalah terbaru",
      archive: "Cari arsip",
      search: "Cari",
      archivePrompt: "Cari di arsip berdasarkan judul, kata kunci, atau nama penulis.",
      archiveError: "Arsip gagal dimuat. Coba cari lagi.",
      subtitle: "Cari berdasarkan judul, abstrak, atau nama penulis. Abstrak bisa diterjemahkan saat dibuka.",
      searchPlaceholder: "Judul, topik, atau penulis",
      allCategories: "Semua subbidang",
      sortRelevance: "Paling relevan",
      sortNewest: "Paling baru",
      loading: "Memuat katalog publikasi...",
      empty: "Makalah tidak ditemukan. Coba kata kunci lain atau hapus filter.",
      openReader: "Baca abstrak",
      copyCite: "Salin sitasi",
      translatedBadge: "Terjemahan",
      filterField: "Bidang",
      filterQuery: "Pencarian",
      filterSubfield: "Subbidang",
      title: "Katalog makalah",
      recentError: "Makalah terbaru gagal dimuat. Coba muat ulang halaman.",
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
      title: "Penulis dalam indeks",
      loading: "Memuat daftar peneliti...",
      empty: "Data peneliti belum tersedia.",
    },
    footer: {
      description: "Indeks riset terbuka untuk ilmu komputer, matematika, dan statistika.",
      popularTopic: "Sedang banyak dibahas",
    },
    reader: {
      close: "Tutup",
      translateLabel: "Bahasa makalah",
      abstract: "Abstrak",
      openPdf: "Buka PDF",
      sourcePage: "Sumber asli",
      copyCite: "Salin BibTeX",
      translating: "Menerjemahkan...",
      translated: "Diterjemahkan ke {lang}",
      failed: "Makalah ini gagal diterjemahkan.",
    },
    exit: {
      title: "Topik populer",
      descDefault: "Pilih topik untuk melihat makalahnya.",
      descLive: "Dari {count} makalah dalam indeks, {topic} paling sering dibahas.",
      statPapers: "Makalah dalam indeks",
      statCats: "Subbidang aktif",
      statTop: "Topik teratas",
      primaryCta: "Lihat naskah {topic}",
      primaryCtaFallback: "Lihat topik teratas",
      stayBtn: "Tutup",
    },
    toast: {
      switchedId: "Bahasa situs diubah ke Indonesia.",
      switchedEn: "Bahasa situs diubah ke Inggris.",
      citeCopied: "BibTeX disalin.",
      citeFailed: "Gagal menyalin sitasi.",
      translateError: "Sebagian naskah gagal diterjemahkan sementara.",
      filterApplied: "Menampilkan {label}.",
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

export function formatDateRange(start: string, end: string, lang: UILang): string {
  const startLabel = formatDate(start, lang);
  const endLabel = formatDate(end, lang);
  return startLabel === endLabel ? startLabel : `${startLabel} – ${endLabel}`;
}

export function domainLabel(key: DomainFilter, lang: UILang): string {
  const dict = I18N[lang];
  if (key === "all") return dict.scope.all;
  return dict.domains[key] || key;
}
