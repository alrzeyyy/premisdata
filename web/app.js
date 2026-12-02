/**
 * PREMISDATA Interactive Controller
 * - Default English UI with 1-click full-site + paper batch translation (EN <-> ID)
 * - Lenis smooth scrolling synced with GSAP ScrollTrigger horizontal scroll & pinned section
 * - Pure responsive SVG visualizations (Publication Timeline, Category Ring, Term Constellation)
 * - Direct pagination jump input, exit-intent research digest popup, and KaTeX math rendering
 */

/* ==========================================================================
   1. Humanized Bilingual Dictionary (EN default <-> ID 1-click switch)
   ========================================================================== */
const I18N = {
  en: {
    pageTitle: "PREMISDATA: Research Index for AI, Mathematics, and Physics",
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
      titleHtml: "Track what researchers are publishing in <em>AI, math, and physics</em>.",
      desc: "PREMISDATA gathers recent preprints across three core fields so you can follow weekly topic shifts, read abstracts with rendered math formulas, and switch the whole page into Indonesian with one click.",
      ctaCatalog: "Browse papers",
      ctaTrends: "Explore trends",
      indexTotalLabel: "Indexed preprints",
      topTopicPrefix: "Leading topic:",
      summaryCaption: "Cleaned with Apache Spark and indexed for full-text search with math notation preserved.",
    },
    domains: {
      cs: "Computer Science & AI",
      csShort: "CS & AI",
      csDesc: "Machine learning, language models, computer vision, security, and robotics.",
      math: "Mathematics",
      mathDesc: "Optimization, probability, combinatorics, number theory, and differential equations.",
      physics: "Physics",
      physicsDesc: "Quantum computing, condensed matter, cosmology, high-energy theory, and optics.",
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
      noData: "No data is available for this selection yet.",
      loadError: "Could not load data right now:",
    },
    spotlight: {
      kicker: "Horizontal reading reel",
      title: "Recent papers worth opening first",
      hint: "Scroll down or use arrows to slide",
      coverLabel: "Latest batch",
      coverHeading: "Fresh uploads straight from the current arXiv window.",
      coverDesc: "Each card shows a recent paper with its field, primary category, and lead authors. Select any card to read the full abstract or copy its BibTeX citation.",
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
      step0Body: "Every preprint is pulled from arXiv, filtered strictly to Computer Science, Mathematics, and Physics, and cleaned with Apache Spark so weekly counts and topic frequencies stay consistent.",
      stepCsBody: "Most new submissions cluster around machine learning, vision, and language models. Switch the dashboard scope to CS whenever you want to isolate AI and systems research.",
      stepMathBody: "Combinatorics, number theory, and applied analysis lead current math uploads. Formulas inside titles and abstracts stay intact even when you translate the page.",
      stepPhysicsBody: "Quantum physics accounts for the largest single sub-field in this dataset, alongside condensed matter and cosmology. Select this field to inspect its weekly pace.",
      indexedCount: "{n} papers indexed",
    },
    trends: {
      kicker: "Interactive data suite",
      title: "Publication timeline and term index",
      subtitle: "Switch disciplines, hover curves for weekly totals, and click any topic node to filter the paper catalog below.",
      kpiTotal: "Indexed",
      kpiCats: "Sub-fields",
      kpiTopTopic: "Top concept",
    },
    charts: {
      timelineKicker: "Publication timeline",
      timelineSubfields: "Six most active sub-fields",
      timelineDomains: "Weekly output by discipline",
      timelineHint: "Hover any week to inspect exact counts. Click a legend chip below to isolate one series.",
      groupCategory: "Sub-fields",
      groupDomain: "By field",
      modeSpline: "Curve",
      modeStream: "Stream",
      modeBar: "Bars",
      weekTotal: "Total",
      distKicker: "Category balance",
      distTitle: "Where submissions concentrate",
      distHint: "Click any block or ring slice to filter the catalog by that exact sub-field.",
      termsKicker: "Term index",
      termsTitle: "Most frequent concepts",
      termsDiscoveredTitle: "Most frequent words",
      termsHint: "Bubble size shows how many papers mention a term. Click any node to search those papers.",
      kwTracked: "Concepts",
      kwDiscovered: "Keywords",
      viewMap: "Map",
      viewList: "Ranked",
      perPaper: "mentions / paper",
      clickToSearch: "Click to search catalog",
    },
    catalog: {
      kicker: "Full-text archive",
      titleHtml: "Paper catalog and <em>instant translation</em>",
      subtitle: "Search across titles, abstracts, and authors. Math notation stays readable even after translation.",
      searchPlaceholder: "Search titles, abstracts, concepts, or authors...",
      allCategories: "All sub-fields",
      sortRelevance: "Most relevant",
      sortNewest: "Newest first",
      translateBtn: "Translate page (ID)",
      restoreBtn: "Show original (EN)",
      translatingBtn: "Translating page...",
      loading: "Loading papers...",
      empty: "No matching papers found. Try another keyword or clear one of the active filters.",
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
      descDefault: "Pick one of the most active concepts in the current batch to inspect its papers before you go.",
      descLive: "Right now, {count} indexed papers are ready to browse, led by {topic}. Pick a topic below or stay on this page.",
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
    pageTitle: "PREMISDATA: Indeks Riset AI, Matematika, dan Fisika",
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
      titleHtml: "Pantau riset terbaru di bidang <em>AI, matematika, dan fisika</em>.",
      desc: "PREMISDATA menghimpun pracetak ilmiah terbaru dari tiga bidang utama. Anda bisa melihat perubahan topik tiap minggu, membaca abstrak dengan rumus matematika yang rapi, dan menerjemahkan seluruh halaman dengan satu tombol.",
      ctaCatalog: "Buka katalog",
      ctaTrends: "Lihat tren",
      indexTotalLabel: "Naskah terindeks",
      topTopicPrefix: "Topik teratas:",
      summaryCaption: "Diproses memakai Apache Spark dan diindeks untuk pencarian teks penuh tanpa merusak notasi matematika.",
    },
    domains: {
      cs: "Ilmu Komputer & AI",
      csShort: "CS & AI",
      csDesc: "Pembelajaran mesin, model bahasa, visi komputer, keamanan siber, dan robotika.",
      math: "Matematika",
      mathDesc: "Optimasi, probabilitas, kombinatorika, teori bilangan, dan persamaan diferensial.",
      physics: "Fisika",
      physicsDesc: "Komputasi kuantum, materi terkondensasi, kosmologi, fisika energi tinggi, dan optika.",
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
      noData: "Belum ada data untuk pilihan ini.",
      loadError: "Data belum bisa dimuat sekarang:",
    },
    spotlight: {
      kicker: "Galeri gulir horizontal",
      title: "Naskah terbaru yang layak dibaca lebih dulu",
      hint: "Gulir ke bawah atau klik panah untuk menggeser",
      coverLabel: "Unggahan terbaru",
      coverHeading: "Kumpulan naskah segar dari periode arXiv saat ini.",
      coverDesc: "Setiap kartu menampilkan naskah terbaru lengkap dengan bidang, sub-kategori, dan penulis utamanya. Klik kartu mana saja untuk membaca abstrak utuh atau menyalin sitasi BibTeX.",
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
      step0Body: "Setiap naskah diambil dari arXiv, disaring khusus untuk Ilmu Komputer, Matematika, dan Fisika, lalu dibersihkan memakai Apache Spark agar hitungan mingguan dan frekuensi topik tetap konsisten.",
      stepCsBody: "Sebagian besar naskah baru terkumpul di pembelajaran mesin, visi komputer, dan model bahasa. Alihkan filter ke bidang ini saat Anda ingin memantau riset AI dan sistem komputasi saja.",
      stepMathBody: "Kombinatorika, teori bilangan, dan analisis terapan mendominasi unggahan matematika saat ini. Rumus di dalam judul dan abstrak tetap terbaca utuh setelah halaman diterjemahkan.",
      stepPhysicsBody: "Fisika kuantum menjadi sub-bidang terbesar dalam kumpulan data ini, diikuti materi terkondensasi dan kosmologi. Pilih bidang ini untuk melihat laju publikasi mingguannya.",
      indexedCount: "{n} naskah terindeks",
    },
    trends: {
      kicker: "Visualisasi data interaktif",
      title: "Linimasa publikasi dan indeks istilah",
      subtitle: "Ganti bidang ilmu, arahkan kursor ke kurva untuk melihat jumlah mingguan, lalu klik lingkaran istilah untuk menyaring katalog di bawah.",
      kpiTotal: "Terindeks",
      kpiCats: "Sub-bidang",
      kpiTopTopic: "Konsep teratas",
    },
    charts: {
      timelineKicker: "Linimasa publikasi",
      timelineSubfields: "Enam sub-bidang paling aktif",
      timelineDomains: "Publikasi mingguan per bidang",
      timelineHint: "Arahkan kursor ke minggu mana saja untuk melihat jumlah tepatnya. Klik label di bawah untuk memfokuskan satu seri.",
      groupCategory: "Sub-bidang",
      groupDomain: "Per bidang",
      modeSpline: "Kurva",
      modeStream: "Aliran",
      modeBar: "Batang",
      weekTotal: "Total",
      distKicker: "Sebaran kategori",
      distTitle: "Di mana publikasi paling banyak terkumpul",
      distHint: "Klik balok atau irisan cincin mana saja untuk langsung menyaring katalog ke sub-bidang itu.",
      termsKicker: "Indeks istilah",
      termsTitle: "Konsep yang paling sering muncul",
      termsDiscoveredTitle: "Kata kunci yang paling sering muncul",
      termsHint: "Ukuran lingkaran mencerminkan jumlah naskah yang memuat istilah tersebut. Klik lingkaran mana saja untuk mencari naskahnya.",
      kwTracked: "Konsep",
      kwDiscovered: "Kata kunci",
      viewMap: "Peta",
      viewList: "Peringkat",
      perPaper: "sebutan / naskah",
      clickToSearch: "Klik untuk cari di katalog",
    },
    catalog: {
      kicker: "Arsip pencarian penuh",
      titleHtml: "Katalog publikasi dan <em>terjemahan cepat</em>",
      subtitle: "Cari lewat judul, abstrak, atau nama peneliti. Notasi matematika tetap terbaca rapi setelah diterjemahkan.",
      searchPlaceholder: "Cari judul, abstrak, konsep, atau nama peneliti...",
      allCategories: "Semua sub-bidang",
      sortRelevance: "Paling relevan",
      sortNewest: "Paling baru",
      translateBtn: "Terjemahkan halaman (ID)",
      restoreBtn: "Tampilkan asli (EN)",
      translatingBtn: "Menerjemahkan halaman...",
      loading: "Memuat katalog publikasi...",
      empty: "Tidak ada publikasi yang cocok. Coba kata kunci lain atau hapus salah satu filter aktif.",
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
      copyright: "© 2026 PREMISDATA. Seluruh tautan naskah mengarah langsung ke arsip terbuka arXiv.",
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
      descDefault: "Pilih salah satu konsep yang paling banyak dibahas dalam koleksi saat ini untuk melihat naskahnya.",
      descLive: "Saat ini ada {count} naskah terindeks yang siap dibaca, dipimpin oleh topik {topic}. Pilih pintasan di bawah atau tetap di halaman ini.",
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
};

const SERIES_PALETTE = ["#1f4be6", "#0b7a67", "#b8610a", "#c83e4d", "#0284c7", "#5b7c1a"];
const DOMAIN_COLORS = {
  all: "#11161a",
  cs: "#1f4be6",
  math: "#b8610a",
  physics: "#0b7a67",
};

const state = {
  uiLang: localStorage.getItem("premis_ui_lang") === "id" ? "id" : "en",
  domain: "all",
  groupBy: "category",
  chartType: "spline",
  kwKind: "tracked",
  termView: "constellation",
  isolatedSeries: null,
  query: "",
  category: "",
  sort: "relevance",
  page: 1,
  limit: 10,
  totalPages: 1,
  totalPapers: 0,
  pinnedStep: "all",
  overview: null,
  weeklyData: null,
  keywordsData: null,
  categoriesData: null,
  authorsData: null,
  spotlightPapers: [],
  papers: [],
  activePaper: null,
  isTranslatingBatch: false,
  exitOpen: false,
};

const translationCache = new Map();
let lenisInstance = null;
let hscrollTrigger = null;
let searchTimer = null;
let toastTimer = null;
let exitArmed = false;

const $ = (id) => document.getElementById(id);

/* ==========================================================================
   2. Translation & Locale Helpers
   ========================================================================== */
function t(path, vars = null) {
  const parts = path.split(".");
  let val = I18N[state.uiLang];
  for (const p of parts) {
    val = val?.[p];
  }
  if (typeof val !== "string") return path;
  if (!vars) return val;
  return val.replace(/\{(\w+)\}/g, (_, k) => String(vars[k] ?? ""));
}

function getLocale() {
  return state.uiLang === "id" ? "id-ID" : "en-US";
}

function formatNumber(n) {
  return new Intl.NumberFormat(getLocale()).format(Number(n || 0));
}

function formatDate(iso, short = false) {
  if (!iso) return "-";
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return iso;
  return new Intl.DateTimeFormat(getLocale(), {
    day: "2-digit",
    month: "short",
    ...(short ? {} : { year: "numeric" }),
  }).format(d);
}

function domainLabel(key) {
  if (key === "all") return t("scope.all");
  return t(`domains.${key}`) || key;
}

function escapeHtml(str) {
  return String(str ?? "")
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#39;");
}

function renderHighlighted(snippet) {
  return escapeHtml(snippet).replaceAll("[[H]]", "<mark>").replaceAll("[[/H]]", "</mark>");
}

function typesetMath(el) {
  if (typeof window.renderMathInElement !== "function" || !el) return;
  try {
    window.renderMathInElement(el, {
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

function showToast(msg) {
  const el = $("toast");
  if (!el) return;
  el.textContent = msg;
  el.classList.remove("hidden");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => el.classList.add("hidden"), 3000);
}

function showBanner(msg) {
  const el = $("alertBanner");
  if (!el) return;
  el.textContent = msg;
  el.classList.remove("hidden");
}

function hideBanner() {
  $("alertBanner")?.classList.add("hidden");
}

async function fetchJson(url, options = undefined) {
  const res = await fetch(url, options);
  const body = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error(body?.error?.message || `HTTP ${res.status}`);
  }
  return body;
}

/* ==========================================================================
   3. One-Click Full-Site Translation Controller (EN Default <-> ID)
   ========================================================================== */
function syncStaticCopy() {
  document.documentElement.lang = state.uiLang;
  document.title = t("pageTitle");

  document.querySelectorAll("[data-i18n]").forEach((el) => {
    const key = el.getAttribute("data-i18n");
    if (key) el.textContent = t(key);
  });

  document.querySelectorAll("[data-i18n-html]").forEach((el) => {
    const key = el.getAttribute("data-i18n-html");
    if (key) el.innerHTML = t(key);
  });

  document.querySelectorAll("[data-i18n-placeholder]").forEach((el) => {
    const key = el.getAttribute("data-i18n-placeholder");
    if (key) el.setAttribute("placeholder", t(key));
  });

  document.querySelectorAll("[data-i18n-aria]").forEach((el) => {
    const key = el.getAttribute("data-i18n-aria");
    if (key) el.setAttribute("aria-label", t(key));
  });

  updateTranslateButtons();
}

function updateTranslateButtons() {
  const navBtn = $("oneClickTranslateBtn");
  const navCode = $("translateBtnCode");
  const navLabel = $("translateBtnLabel");
  const catBtn = $("catalogTranslateBtn");
  const catLabel = $("catalogTranslateLabel");
  const isId = state.uiLang === "id";

  if (navBtn) {
    navBtn.setAttribute("aria-pressed", String(isId));
    navBtn.classList.toggle("is-translating", state.isTranslatingBatch);
  }
  if (navCode) {
    navCode.textContent = isId ? "EN" : "ID";
  }
  if (navLabel) {
    navLabel.textContent = t("nav.translateBtn");
  }
  if (catBtn) {
    catBtn.disabled = false;
  }
  if (catLabel) {
    if (state.isTranslatingBatch) {
      catLabel.textContent = t("catalog.translatingBtn");
    } else {
      catLabel.textContent = isId ? t("catalog.restoreBtn") : t("catalog.translateBtn");
    }
  }
}

async function setSiteLanguage(nextLang, { announce = true } = {}) {
  const target = nextLang === "id" ? "id" : "en";
  state.uiLang = target;
  localStorage.setItem("premis_ui_lang", target);

  syncStaticCopy();

  // Re-render all dynamic data views in the selected language immediately
  if (state.overview) renderOverview(state.overview);
  if (state.weeklyData) renderWeeklyTimelineSvg(state.weeklyData);
  if (state.categoriesData) renderCategoriesViz(state.categoriesData);
  if (state.keywordsData) renderTermIndexViz(state.keywordsData);
  if (state.authorsData) renderTopAuthors(state.authorsData);
  renderPinnedStage(state.pinnedStep);
  renderSpotlightReel();
  renderPapersList();
  updateExitModalContent();

  if (state.activePaper) {
    renderReaderLanguage(state.activePaper, target);
  }

  if (announce) {
    showToast(target === "id" ? t("toast.switchedId") : t("toast.switchedEn"));
  }

  if (target === "id") {
    await translateVisibleContentBatch("id");
  }
}

async function translatePaper(paper, targetLang) {
  if (targetLang === "en") {
    return { title: paper.title, abstract: paper.abstract, target_lang: "en", rtl: false };
  }
  const cacheKey = `${paper.arxiv_id}::${targetLang}`;
  if (translationCache.has(cacheKey)) {
    return translationCache.get(cacheKey);
  }
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 9000);
  try {
    const res = await fetchJson("/api/translate", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      signal: controller.signal,
      body: JSON.stringify({
        title: paper.title,
        abstract: paper.abstract,
        target_lang: targetLang,
      }),
    });
    translationCache.set(cacheKey, res);
    return res;
  } finally {
    clearTimeout(timeout);
  }
}

async function translateVisibleContentBatch(targetLang) {
  const uniqueMap = new Map();
  for (const p of [...state.papers, ...state.spotlightPapers]) {
    if (!translationCache.has(`${p.arxiv_id}::${targetLang}`)) {
      uniqueMap.set(p.arxiv_id, p);
    }
  }
  const pending = Array.from(uniqueMap.values());
  if (!pending.length) return;

  state.isTranslatingBatch = true;
  updateTranslateButtons();
  let hadError = false;

  try {
    for (let i = 0; i < pending.length; i += 5) {
      if (state.uiLang !== targetLang) return;
      const chunk = pending.slice(i, i + 5);
      await Promise.all(
        chunk.map(async (paper) => {
          try {
            const tr = await translatePaper(paper, targetLang);
            if (state.uiLang !== targetLang) return;
            patchPaperTranslationInDom(paper, tr);
          } catch {
            hadError = true;
          }
        })
      );
    }
    if (hadError && state.uiLang === targetLang) {
      showToast(t("toast.translateError"));
    }
  } finally {
    state.isTranslatingBatch = false;
    updateTranslateButtons();
  }
}

function patchPaperTranslationInDom(paper, translated) {
  // Patch spotlight horizontal card if present
  const reelCard = document.querySelector(`.reel-card[data-id="${CSS.escape(paper.arxiv_id)}"]`);
  if (reelCard) {
    const titleEl = reelCard.querySelector(".reel-paper-title");
    const excerptEl = reelCard.querySelector(".reel-paper-excerpt");
    if (titleEl) {
      titleEl.textContent = translated.title;
      typesetMath(titleEl);
    }
    if (excerptEl) {
      excerptEl.textContent = translated.abstract;
      typesetMath(excerptEl);
    }
  }

  // Patch catalog row if present
  const rowEl = document.querySelector(`.paper-row[data-id="${CSS.escape(paper.arxiv_id)}"]`);
  if (rowEl) {
    applyCardTranslationDOM(rowEl, paper, translated, translated.target_lang);
  }
}

/* ==========================================================================
   4. Smooth Scroll (Lenis + GSAP ScrollTrigger) & Subtle Hero Field Canvas
   ========================================================================== */
function smoothScrollTo(targetOrY, offset = -90) {
  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (lenisInstance && !reduced) {
    lenisInstance.scrollTo(targetOrY, { offset, duration: 1.1 });
    return;
  }
  if (typeof targetOrY === "number") {
    window.scrollTo({ top: targetOrY, behavior: reduced ? "auto" : "smooth" });
    return;
  }
  const el = typeof targetOrY === "string" ? document.querySelector(targetOrY) : targetOrY;
  if (!el) return;
  const top = Math.max(0, el.getBoundingClientRect().top + window.scrollY + offset);
  window.scrollTo({ top, behavior: reduced ? "auto" : "smooth" });
}

function initSmoothScroll() {
  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (typeof window.gsap !== "undefined" && typeof window.ScrollTrigger !== "undefined") {
    window.gsap.registerPlugin(window.ScrollTrigger);
  }

  if (!reduced && typeof window.Lenis === "function") {
    lenisInstance = new window.Lenis({
      duration: 1.12,
      easing: (x) => Math.min(1, 1.001 - Math.pow(2, -10 * x)),
      smoothWheel: true,
      wheelMultiplier: 0.95,
      touchMultiplier: 1.3,
    });

    if (typeof window.ScrollTrigger !== "undefined") {
      lenisInstance.on("scroll", window.ScrollTrigger.update);
    }

    if (typeof window.gsap !== "undefined") {
      window.gsap.ticker.add((time) => {
        lenisInstance?.raf(time * 1000);
      });
      window.gsap.ticker.lagSmoothing(0);
    } else {
      const raf = (time) => {
        lenisInstance?.raf(time);
        requestAnimationFrame(raf);
      };
      requestAnimationFrame(raf);
    }
  }
}

function initFieldCanvas() {
  const canvas = $("fieldCanvas");
  if (!canvas) return;
  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const ctx = canvas.getContext("2d");
  let w = 0;
  let h = 0;
  let mx = -9999;
  let my = -9999;

  const nodes = [];
  const palette = ["rgba(31,75,230,0.45)", "rgba(11,122,103,0.45)", "rgba(184,97,10,0.42)"];

  function seedNodes() {
    nodes.length = 0;
    const count = Math.min(46, Math.max(20, Math.round((w * h) / 26000)));
    for (let i = 0; i < count; i++) {
      nodes.push({
        x: Math.random() * w,
        y: Math.random() * h,
        vx: (Math.random() - 0.5) * 0.28,
        vy: (Math.random() - 0.5) * 0.28,
        r: 1.8 + Math.random() * 1.6,
        color: palette[i % palette.length],
      });
    }
  }

  function resize() {
    const rect = canvas.parentElement.getBoundingClientRect();
    w = rect.width;
    h = rect.height;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.round(w * dpr);
    canvas.height = Math.round(h * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    seedNodes();
    if (reduced) draw();
  }

  function draw() {
    ctx.clearRect(0, 0, w, h);
    for (let i = 0; i < nodes.length; i++) {
      const a = nodes[i];
      if (!reduced) {
        a.x += a.vx;
        a.y += a.vy;
        if (a.x < 0 || a.x > w) a.vx *= -1;
        if (a.y < 0 || a.y > h) a.vy *= -1;
      }

      const md = Math.hypot(mx - a.x, my - a.y);
      if (md < 180) {
        ctx.beginPath();
        ctx.moveTo(a.x, a.y);
        ctx.lineTo(mx, my);
        ctx.strokeStyle = `rgba(31, 75, 230, ${(1 - md / 180) * 0.16})`;
        ctx.lineWidth = 1;
        ctx.stroke();
      }

      for (let j = i + 1; j < nodes.length; j++) {
        const b = nodes[j];
        const dist = Math.hypot(a.x - b.x, a.y - b.y);
        if (dist < 135) {
          ctx.beginPath();
          ctx.moveTo(a.x, a.y);
          ctx.lineTo(b.x, b.y);
          ctx.strokeStyle = `rgba(17, 22, 26, ${(1 - dist / 135) * 0.08})`;
          ctx.lineWidth = 0.85;
          ctx.stroke();
        }
      }

      ctx.beginPath();
      ctx.arc(a.x, a.y, a.r, 0, Math.PI * 2);
      ctx.fillStyle = a.color;
      ctx.fill();
    }
  }

  resize();
  window.addEventListener("resize", resize, { passive: true });
  window.addEventListener(
    "pointermove",
    (e) => {
      const rect = canvas.getBoundingClientRect();
      mx = e.clientX - rect.left;
      my = e.clientY - rect.top;
    },
    { passive: true }
  );

  if (!reduced) {
    let rafId = 0;
    const loop = () => {
      if (window.scrollY < h * 1.3) draw();
      rafId = requestAnimationFrame(loop);
    };
    rafId = requestAnimationFrame(loop);
    window.addEventListener("beforeunload", () => cancelAnimationFrame(rafId));
  }
}

function initScrollObservers() {
  const navWrap = $("floatingNavWrap");
  const progressBar = $("scrollProgress");
  const sections = ["home", "spotlight", "observatory", "trends", "catalog"];

  const updateScrollUI = () => {
    const sy = window.scrollY;
    const max = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
    if (progressBar) {
      progressBar.style.transform = `scaleX(${Math.min(1, Math.max(0, sy / max))})`;
    }
    if (navWrap) {
      navWrap.classList.toggle("is-scrolled", sy > 36);
    }

    let current = "home";
    for (const id of sections) {
      const el = $(id);
      if (el && el.getBoundingClientRect().top <= 220) current = id;
    }

    document.querySelectorAll(".pill-link[data-section]").forEach((link) => {
      link.classList.toggle("active", link.dataset.section === current);
    });

    const dockTarget = current === "spotlight" || current === "observatory" ? "trends" : current;
    document.querySelectorAll(".dock-btn[data-dock]").forEach((btn) => {
      btn.classList.toggle("active", btn.dataset.dock === dockTarget);
    });
  };

  let ticking = false;
  const onScroll = () => {
    if (!ticking) {
      ticking = true;
      requestAnimationFrame(() => {
        updateScrollUI();
        ticking = false;
      });
    }
  };
  window.addEventListener("scroll", onScroll, { passive: true });
  window.addEventListener("resize", onScroll, { passive: true });
  updateScrollUI();

  // Pinned section step synchronization
  const stepEls = Array.from(document.querySelectorAll(".story-step[data-step]"));
  if ("IntersectionObserver" in window && stepEls.length) {
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            const key = entry.target.dataset.step || "all";
            setPinnedStep(key);
          }
        }
      },
      { rootMargin: "-32% 0px -42% 0px", threshold: 0.1 }
    );
    stepEls.forEach((el) => observer.observe(el));
  }
}

/* ==========================================================================
   5. Horizontal Scroll Gallery (#spotlight)
   ========================================================================== */
function setupHorizontalScroll() {
  if (hscrollTrigger) {
    hscrollTrigger.kill();
    hscrollTrigger = null;
  }

  const pinWrap = $("hscrollPinWrap");
  const viewport = $("hscrollViewport");
  const track = $("hscrollTrack");
  const fill = $("hscrollProgressFill");
  const counter = $("hscrollCounter");
  if (!pinWrap || !viewport || !track) return;

  const totalCards = track.querySelectorAll(".reel-card").length;
  const updateProgressUI = (ratio) => {
    const clamped = Math.min(1, Math.max(0, ratio));
    if (fill) fill.style.width = `${Math.max(10, clamped * 100)}%`;
    if (counter) {
      const idx = Math.min(totalCards, Math.max(1, Math.round(clamped * (totalCards - 1)) + 1));
      counter.textContent = `${String(idx).padStart(2, "0")} / ${String(totalCards).padStart(2, "0")}`;
    }
  };

  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const isDesktop = window.innerWidth > 820;

  // Reset inline transform when switching breakpoints
  track.style.transform = "";

  if (!isDesktop || reduced || typeof window.gsap === "undefined" || typeof window.ScrollTrigger === "undefined") {
    const onNativeScroll = () => {
      const maxScroll = Math.max(1, viewport.scrollWidth - viewport.clientWidth);
      updateProgressUI(viewport.scrollLeft / maxScroll);
    };
    viewport.onscroll = onNativeScroll;
    onNativeScroll();
    return;
  }

  viewport.onscroll = null;
  const getDistance = () => Math.max(0, track.scrollWidth - viewport.clientWidth);
  if (getDistance() <= 20) {
    updateProgressUI(1);
    return;
  }

  const tween = window.gsap.to(track, {
    x: () => -getDistance(),
    ease: "none",
    scrollTrigger: {
      trigger: pinWrap,
      pin: true,
      scrub: 0.8,
      start: "top top",
      end: () => `+=${Math.max(480, getDistance() * 1.05)}`,
      invalidateOnRefresh: true,
      anticipatePin: 1,
      onUpdate: (self) => updateProgressUI(self.progress),
    },
  });
  hscrollTrigger = tween.scrollTrigger;
  updateProgressUI(0);
}

function stepHorizontalScroll(direction) {
  const viewport = $("hscrollViewport");
  const track = $("hscrollTrack");
  if (!viewport || !track) return;

  if (hscrollTrigger && window.innerWidth > 820) {
    const totalCards = Math.max(2, track.querySelectorAll(".reel-card").length);
    const span = hscrollTrigger.end - hscrollTrigger.start;
    const stepPx = span / (totalCards - 1);
    const targetY = Math.min(hscrollTrigger.end, Math.max(hscrollTrigger.start, window.scrollY + direction * stepPx));
    smoothScrollTo(targetY, 0);
  } else {
    viewport.scrollBy({ left: direction * 340, behavior: "smooth" });
  }
}

function renderSpotlightReel() {
  const track = $("hscrollTrack");
  if (!track) return;

  // Keep the intro cover card and replace paper cards cleanly
  const cover = track.querySelector(".reel-cover");
  track.innerHTML = "";
  if (cover) track.appendChild(cover);

  if (!state.spotlightPapers.length) {
    const emptyCard = document.createElement("article");
    emptyCard.className = "reel-card";
    emptyCard.innerHTML = `<p class="empty-note">${escapeHtml(t("spotlight.empty"))}</p>`;
    track.appendChild(emptyCard);
    setupHorizontalScroll();
    return;
  }

  state.spotlightPapers.forEach((paper, idx) => {
    const cached = state.uiLang === "id" ? translationCache.get(`${paper.arxiv_id}::id`) : null;
    const displayTitle = cached ? cached.title : paper.title;
    const displayAbstract = cached ? cached.abstract : paper.abstract;
    const authors = paper.authors.length > 2 ? `${paper.authors.slice(0, 2).join(", ")} +${paper.authors.length - 2}` : paper.authors.join(", ");

    const card = document.createElement("article");
    card.className = "reel-card";
    card.dataset.id = paper.arxiv_id;
    card.innerHTML = `
      <div>
        <div class="reel-paper-top">
          <span class="domain-pill dom-${escapeHtml(paper.domain)}">${escapeHtml(domainLabel(paper.domain))}</span>
          <span class="reel-cat tabular">${escapeHtml(paper.primary_category)}</span>
        </div>
        <h3 class="reel-paper-title" style="margin-top:14px">${escapeHtml(displayTitle)}</h3>
        <p class="reel-paper-excerpt" style="margin-top:10px">${escapeHtml(displayAbstract)}</p>
      </div>
      <div class="reel-paper-foot">
        <div style="min-width:0">
          <div class="mono-meta tabular">${String(idx + 1).padStart(2, "0")} · ${formatDate(paper.published_at)}</div>
          <div class="reel-authors">${escapeHtml(authors)}</div>
        </div>
        <button class="reel-open-btn" type="button">${escapeHtml(t("spotlight.readCard"))}</button>
      </div>
    `;

    card.querySelector(".reel-open-btn").addEventListener("click", () => {
      openReader(paper, state.uiLang);
    });

    track.appendChild(card);
    typesetMath(card);
  });

  requestAnimationFrame(() => {
    setupHorizontalScroll();
    window.ScrollTrigger?.refresh();
  });
}

/* ==========================================================================
   6. Pinned Section Stage Controller (#observatory)
   ========================================================================== */
function setPinnedStep(stepKey) {
  state.pinnedStep = stepKey;
  document.querySelectorAll(".story-step[data-step]").forEach((el) => {
    el.classList.toggle("is-active", el.dataset.step === stepKey);
  });
  document.querySelectorAll(".stage-step-dot[data-step]").forEach((btn) => {
    btn.classList.toggle("active", btn.dataset.step === stepKey);
  });
  renderPinnedStage(stepKey);
}

function renderPinnedStage(stepKey) {
  const card = $("pinnedStageCard");
  const arc = $("pinnedRingArc");
  const valEl = $("pinnedStageValue");
  const titleEl = $("pinnedStageTitle");
  const statEl = $("pinnedStageStat");
  const badgeEl = $("pinnedStepBadge");
  if (!card || !arc) return;

  const order = ["all", "cs", "math", "physics"];
  const idx = Math.max(0, order.indexOf(stepKey));
  card.dataset.activeStep = stepKey;
  if (badgeEl) badgeEl.textContent = `${String(idx + 1).padStart(2, "0")} / 04`;

  const ov = state.overview;
  let sharePct = 100;
  let count = ov?.total_papers ?? 0;

  if (stepKey !== "all" && ov?.domains) {
    const found = ov.domains.find((d) => d.key === stepKey);
    sharePct = found ? Number(found.share_pct) : 0;
    count = found ? Number(found.count) : 0;
  }

  const circumference = 2 * Math.PI * 74;
  const offset = circumference * (1 - Math.min(100, Math.max(0, sharePct)) / 100);
  arc.style.strokeDashoffset = String(offset.toFixed(2));
  arc.style.stroke = DOMAIN_COLORS[stepKey] || DOMAIN_COLORS.all;

  if (valEl) valEl.textContent = `${Math.round(sharePct)}%`;
  if (titleEl) {
    titleEl.textContent = stepKey === "all" ? t("pinned.step0Title") : domainLabel(stepKey);
  }
  if (statEl) {
    statEl.textContent = t("pinned.indexedCount", { n: formatNumber(count) });
  }
}

/* ==========================================================================
   7. Pure SVG Fluid Data Visualizations (Timeline -> Category Ring -> Term Map)
   ========================================================================== */
function buildSmoothSplinePath(pts, baselineY) {
  if (!pts.length) return { line: "", area: "" };
  if (pts.length === 1) {
    return {
      line: `M ${pts[0].x} ${pts[0].y}`,
      area: `M ${pts[0].x} ${baselineY} L ${pts[0].x} ${pts[0].y} L ${pts[0].x} ${baselineY} Z`,
    };
  }
  let d = `M ${pts[0].x.toFixed(1)} ${pts[0].y.toFixed(1)}`;
  for (let i = 0; i < pts.length - 1; i++) {
    const p0 = pts[Math.max(0, i - 1)];
    const p1 = pts[i];
    const p2 = pts[i + 1];
    const p3 = pts[Math.min(pts.length - 1, i + 2)];

    const cp1x = p1.x + (p2.x - p0.x) / 6;
    const cp1y = Math.min(baselineY, p1.y + (p2.y - p0.y) / 6);
    const cp2x = p2.x - (p3.x - p1.x) / 6;
    const cp2y = Math.min(baselineY, p2.y - (p3.y - p1.y) / 6);

    d += ` C ${cp1x.toFixed(1)} ${cp1y.toFixed(1)}, ${cp2x.toFixed(1)} ${cp2y.toFixed(1)}, ${p2.x.toFixed(1)} ${p2.y.toFixed(1)}`;
  }
  const area = `${d} L ${pts[pts.length - 1].x.toFixed(1)} ${baselineY.toFixed(1)} L ${pts[0].x.toFixed(1)} ${baselineY.toFixed(1)} Z`;
  return { line: d, area };
}

function buildRibbonPath(topPts, botPts) {
  if (!topPts.length) return "";
  const top = buildSmoothSplinePath(topPts, 9999).line;
  const revBot = [...botPts].reverse();
  const bot = buildSmoothSplinePath(revBot, 9999).line.replace(/^M/, "L");
  return `${top} ${bot} Z`;
}

function seriesDisplayLabel(s) {
  return state.groupBy === "domain" ? domainLabel(s.domain) : s.label;
}

function renderWeeklyTimelineSvg(data) {
  const svg = $("weeklySvg");
  const legendEl = $("timelineLegend");
  const tooltip = $("timelineTooltip");
  const stage = $("timelineStage");
  if (!svg || !legendEl) return;

  $("weeklyTitle").textContent =
    state.groupBy === "domain" ? t("charts.timelineDomains") : t("charts.timelineSubfields");

  const weeks = data.weeks || [];
  const rawSeries = data.series || [];
  if (!weeks.length || !rawSeries.length) {
    svg.innerHTML = `<text x="460" y="165" text-anchor="middle" fill="#5a6670" font-size="13">${escapeHtml(
      t("common.noData")
    )}</text>`;
    legendEl.innerHTML = "";
    return;
  }

  const series = rawSeries.map((s, idx) => ({
    ...s,
    displayLabel: seriesDisplayLabel(s),
    color:
      state.groupBy === "domain"
        ? DOMAIN_COLORS[s.domain] || SERIES_PALETTE[idx % SERIES_PALETTE.length]
        : SERIES_PALETTE[idx % SERIES_PALETTE.length],
  }));

  if (state.isolatedSeries && !series.some((s) => s.key === state.isolatedSeries)) {
    state.isolatedSeries = null;
  }

  const W = 920;
  const H = 330;
  const pad = { top: 24, right: 26, bottom: 42, left: 46 };
  const plotW = W - pad.left - pad.right;
  const plotH = H - pad.top - pad.bottom;
  const baseY = pad.top + plotH;

  const isStream = state.chartType === "stream";
  const isBar = state.chartType === "bar";

  // Compute yMax as a clean multiple of 4 so Y ticks stay crisp integers
  let yMax = 4;
  if (isStream) {
    const totals = weeks.map((_, wi) => series.reduce((sum, s) => sum + (s.values[wi] || 0), 0));
    const rawPeak = Math.max(4, Math.ceil(Math.max(...totals) * 1.15));
    yMax = Math.ceil(rawPeak / 4) * 4;
  } else {
    const peak = Math.max(1, ...series.flatMap((s) => s.values));
    const rawPeak = Math.max(4, Math.ceil(peak * 1.16));
    yMax = Math.ceil(rawPeak / 4) * 4;
  }

  const xFor = (i) => (weeks.length === 1 ? pad.left + plotW / 2 : pad.left + (i / (weeks.length - 1)) * plotW);
  const yFor = (v) => baseY - (v / yMax) * plotH;

  // Defs: luminous vertical gradients & subtle stroke glow
  let defsHtml = `
    <defs>
      <filter id="lineGlow" x="-15%" y="-15%" width="130%" height="130%">
        <feGaussianBlur stdDeviation="2.4" result="blur" />
        <feMerge><feMergeNode in="blur" /><feMergeNode in="SourceGraphic" /></feMerge>
      </filter>
  `;
  series.forEach((s, idx) => {
    defsHtml += `
      <linearGradient id="tlGrad${idx}" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stop-color="${s.color}" stop-opacity="${isStream ? "0.68" : "0.24"}" />
        <stop offset="100%" stop-color="${s.color}" stop-opacity="${isStream ? "0.26" : "0.0"}" />
      </linearGradient>
    `;
  });
  defsHtml += `</defs>`;

  // Horizontal subtle gridlines + Y ticks
  let gridHtml = "";
  const yTicks = 4;
  for (let i = 0; i <= yTicks; i++) {
    const val = Math.round((yMax / yTicks) * i);
    const y = yFor(val);
    gridHtml += `
      <line x1="${pad.left}" y1="${y.toFixed(1)}" x2="${W - pad.right}" y2="${y.toFixed(1)}"
        stroke="rgba(17,22,26,${i === 0 ? "0.14" : "0.06"})" stroke-dasharray="${i === 0 ? "" : "3 5"}" />
      <text x="${pad.left - 10}" y="${(y + 4).toFixed(1)}" text-anchor="end" fill="#5a6670" font-size="11">${formatNumber(val)}</text>
    `;
  }

  // X ticks
  let xAxisHtml = "";
  const labelStep = weeks.length > 10 ? Math.ceil(weeks.length / 7) : 1;
  weeks.forEach((w, i) => {
    if (i % labelStep !== 0 && i !== weeks.length - 1) return;
    const x = xFor(i);
    xAxisHtml += `
      <text x="${x.toFixed(1)}" y="${H - 14}" text-anchor="middle" fill="#5a6670" font-size="11">${escapeHtml(
      formatDate(w, true)
    )}</text>
    `;
  });

  // Main Series Geometry
  let plotHtml = "";
  const markerCoords = []; // per week: [{x, y, color, key}]

  if (isStream) {
    const acc = weeks.map(() => 0);
    series.forEach((s, idx) => {
      const botPts = weeks.map((_, wi) => ({ x: xFor(wi), y: yFor(acc[wi]) }));
      const topPts = weeks.map((_, wi) => {
        const nextVal = acc[wi] + (s.values[wi] || 0);
        return { x: xFor(wi), y: yFor(nextVal) };
      });
      weeks.forEach((_, wi) => {
        acc[wi] += s.values[wi] || 0;
        if (!markerCoords[wi]) markerCoords[wi] = [];
        markerCoords[wi].push({ x: topPts[wi].x, y: topPts[wi].y, color: s.color, key: s.key });
      });
      const ribbonD = buildRibbonPath(topPts, botPts);
      const topLine = buildSmoothSplinePath(topPts, baseY).line;
      const muted = state.isolatedSeries && state.isolatedSeries !== s.key;
      plotHtml += `
        <g class="tl-series" data-series="${escapeHtml(s.key)}" opacity="${muted ? "0.15" : "1"}">
          <path d="${ribbonD}" fill="url(#tlGrad${idx})" class="chart-path-anim" />
          <path d="${topLine}" fill="none" stroke="${s.color}" stroke-width="1.8" stroke-linecap="round" />
        </g>
      `;
    });
  } else if (isBar) {
    const groupW = Math.min(64, (plotW / Math.max(1, weeks.length)) * 0.72);
    const barGap = 3;
    const singleW = Math.max(5, (groupW - barGap * (series.length - 1)) / series.length);

    series.forEach((s, sIdx) => {
      const muted = state.isolatedSeries && state.isolatedSeries !== s.key;
      let bars = "";
      weeks.forEach((_, wi) => {
        const val = s.values[wi] || 0;
        const cx = xFor(wi);
        const bx = cx - groupW / 2 + sIdx * (singleW + barGap);
        const by = yFor(val);
        const bh = Math.max(0, baseY - by);
        const rx = Math.min(6, singleW / 2);
        if (!markerCoords[wi]) markerCoords[wi] = [];
        markerCoords[wi].push({ x: bx + singleW / 2, y: by, color: s.color, key: s.key });

        bars += `<rect x="${bx.toFixed(1)}" y="${by.toFixed(1)}" width="${singleW.toFixed(1)}" height="${bh.toFixed(
          1
        )}" rx="${rx.toFixed(1)}" fill="${s.color}" fill-opacity="0.88" />`;
      });
      plotHtml += `<g class="tl-series" data-series="${escapeHtml(s.key)}" opacity="${muted ? "0.14" : "1"}">${bars}</g>`;
    });
  } else {
    // Fluid Smooth Cubic Bezier Curves + Translucent Area Gradients
    series.forEach((s, idx) => {
      const pts = weeks.map((_, wi) => ({ x: xFor(wi), y: yFor(s.values[wi] || 0) }));
      pts.forEach((pt, wi) => {
        if (!markerCoords[wi]) markerCoords[wi] = [];
        markerCoords[wi].push({ x: pt.x, y: pt.y, color: s.color, key: s.key });
      });
      const { line, area } = buildSmoothSplinePath(pts, baseY);
      const muted = state.isolatedSeries && state.isolatedSeries !== s.key;
      const showArea = series.length <= 4 || state.isolatedSeries === s.key;
      const dots = pts
        .map(
          (pt) =>
            `<circle cx="${pt.x.toFixed(1)}" cy="${pt.y.toFixed(1)}" r="3.4" fill="#ffffff" stroke="${s.color}" stroke-width="2" />`
        )
        .join("");

      plotHtml += `
        <g class="tl-series" data-series="${escapeHtml(s.key)}" opacity="${muted ? "0.14" : "1"}">
          ${showArea ? `<path d="${area}" fill="url(#tlGrad${idx})" class="chart-path-anim" />` : ""}
          <path d="${line}" fill="none" stroke="${s.color}" stroke-width="${
        state.isolatedSeries === s.key ? "3.2" : "2.4"
      }" stroke-linecap="round" stroke-linejoin="round" filter="url(#lineGlow)" class="chart-path-anim" />
          ${dots}
        </g>
      `;
    });
  }

  // Magnetic Crosshair Layer + Full Interactive Hitbox
  const crosshairHtml = `
    <g id="tlCrosshair" opacity="0" pointer-events="none">
      <line id="tlCrossLine" x1="0" y1="${pad.top}" x2="0" y2="${baseY}" stroke="#11161a" stroke-opacity="0.32" stroke-width="1.2" stroke-dasharray="4 4" />
      <g id="tlCrossDots"></g>
    </g>
    <rect id="tlHitbox" x="${pad.left}" y="${pad.top}" width="${plotW}" height="${plotH}" fill="transparent" style="cursor:crosshair" />
  `;

  svg.innerHTML = `${defsHtml}${gridHtml}${xAxisHtml}${plotHtml}${crosshairHtml}`;

  // Wire magnetic crosshair pointer tracking
  const hitbox = svg.querySelector("#tlHitbox");
  const crossG = svg.querySelector("#tlCrosshair");
  const crossLine = svg.querySelector("#tlCrossLine");
  const crossDots = svg.querySelector("#tlCrossDots");

  const showWeekAt = (wi) => {
    const cx = xFor(wi);
    crossG.setAttribute("opacity", "1");
    crossLine.setAttribute("x1", cx.toFixed(1));
    crossLine.setAttribute("x2", cx.toFixed(1));

    const activeDots = (markerCoords[wi] || []).filter(
      (m) => !state.isolatedSeries || state.isolatedSeries === m.key
    );
    crossDots.innerHTML = activeDots
      .map(
        (m) =>
          `<circle cx="${m.x.toFixed(1)}" cy="${m.y.toFixed(1)}" r="5.5" fill="#ffffff" stroke="${m.color}" stroke-width="2.6" />`
      )
      .join("");

    const rows = series
      .filter((s) => !state.isolatedSeries || state.isolatedSeries === s.key)
      .map((s) => ({ label: s.displayLabel, color: s.color, value: s.values[wi] || 0 }))
      .sort((a, b) => b.value - a.value);

    const total = rows.reduce((sum, r) => sum + r.value, 0);
    tooltip.innerHTML = `
      <div class="tt-head">
        <span>${escapeHtml(formatDate(weeks[wi]))}</span>
        <strong class="tabular">${escapeHtml(t("charts.weekTotal"))}: ${formatNumber(total)}</strong>
      </div>
      ${rows
        .map(
          (r) => `
          <div class="tt-row">
            <span class="tt-name"><i class="sw" style="background:${r.color}"></i> ${escapeHtml(r.label)}</span>
            <span class="tt-val tabular">${formatNumber(r.value)}</span>
          </div>`
        )
        .join("")}
    `;
    tooltip.classList.remove("hidden");

    const stageW = stage.clientWidth || 700;
    const svgRect = svg.getBoundingClientRect();
    const pxX = (cx / W) * svgRect.width;
    const ttW = tooltip.offsetWidth || 210;
    const left = pxX > stageW * 0.56 ? Math.max(10, pxX - ttW - 18) : Math.min(stageW - ttW - 10, pxX + 18);
    tooltip.style.transform = `translate3d(${Math.round(left)}px, 6px, 0)`;
  };

  hitbox.addEventListener("pointermove", (e) => {
    const rect = svg.getBoundingClientRect();
    const relX = ((e.clientX - rect.left) / rect.width) * W;
    let bestIdx = 0;
    let bestDist = Infinity;
    for (let i = 0; i < weeks.length; i++) {
      const dist = Math.abs(xFor(i) - relX);
      if (dist < bestDist) {
        bestDist = dist;
        bestIdx = i;
      }
    }
    showWeekAt(bestIdx);
  });

  hitbox.addEventListener("pointerleave", () => {
    crossG.setAttribute("opacity", "0");
    tooltip.classList.add("hidden");
  });

  // Render interactive legend chips
  legendEl.innerHTML = series
    .map((s) => {
      const sum = s.values.reduce((a, b) => a + b, 0);
      const isolated = state.isolatedSeries === s.key;
      const muted = state.isolatedSeries && !isolated;
      return `
        <button
          class="legend-chip ${isolated ? "is-isolated" : ""} ${muted ? "is-muted" : ""}"
          data-series="${escapeHtml(s.key)}"
          type="button"
        >
          <i class="sw" style="background:${s.color}"></i>
          <span>${escapeHtml(s.displayLabel)}</span>
          <strong class="tabular">${formatNumber(sum)}</strong>
        </button>
      `;
    })
    .join("");

  legendEl.querySelectorAll(".legend-chip").forEach((chip) => {
    const key = chip.dataset.series;
    chip.addEventListener("mouseenter", () => {
      if (state.isolatedSeries) return;
      svg.querySelectorAll(".tl-series").forEach((g) => {
        g.setAttribute("opacity", g.dataset.series === key ? "1" : "0.16");
      });
    });
    chip.addEventListener("mouseleave", () => {
      if (state.isolatedSeries) return;
      svg.querySelectorAll(".tl-series").forEach((g) => g.setAttribute("opacity", "1"));
    });
    chip.addEventListener("click", () => {
      state.isolatedSeries = state.isolatedSeries === key ? null : key;
      renderWeeklyTimelineSvg(data);
    });
  });
}

function renderCategoriesViz(data) {
  const items = data.items || [];

  // Sync catalog category dropdown
  const select = $("categorySelect");
  const prev = state.category;
  select.innerHTML = `<option value="">${escapeHtml(t("catalog.allCategories"))}</option>`;
  items.forEach((c) => {
    const opt = document.createElement("option");
    opt.value = c.primary_category;
    opt.textContent = `${c.primary_category} (${formatNumber(c.paper_count)})`;
    select.appendChild(opt);
  });
  if (items.some((c) => c.primary_category === prev)) {
    select.value = prev;
  } else {
    state.category = "";
    select.value = "";
  }

  const top = items.slice(0, 6);
  const rest = items.slice(6).reduce((sum, c) => sum + c.paper_count, 0);
  const total = Math.max(1, items.reduce((sum, c) => sum + c.paper_count, 0));

  const slices = top.map((c, idx) => ({
    key: c.primary_category,
    label: c.primary_category,
    count: c.paper_count,
    pct: Math.round((c.paper_count / total) * 100),
    color: SERIES_PALETTE[idx % SERIES_PALETTE.length],
    clickable: true,
  }));
  if (rest > 0) {
    slices.push({
      key: "__other__",
      label: t("common.other"),
      count: rest,
      pct: Math.max(1, Math.round((rest / total) * 100)),
      color: "#c5cbc2",
      clickable: false,
    });
  }

  // 1. Flowing Proportional Ribbon Bar
  const ribbonEl = $("categoryRibbon");
  if (ribbonEl) {
    ribbonEl.innerHTML = slices
      .map(
        (s) => `
        <button
          class="ribbon-seg"
          data-cat="${escapeHtml(s.clickable ? s.key : "")}"
          data-slice="${escapeHtml(s.key)}"
          style="flex:${s.count} 1 0;background:${s.color}"
          title="${escapeHtml(s.label)}: ${formatNumber(s.count)} (${s.pct}%)"
          type="button"
          aria-label="${escapeHtml(s.label)} ${s.pct}%"
        ></button>
      `
      )
      .join("");
  }

  // 2. Interactive Pure SVG Segmented Radial Ring
  const ringSvg = $("categoryRingSvg");
  const numEl = $("donutNum");
  const lblEl = $("donutLabel");
  if (numEl) numEl.textContent = formatNumber(total);
  if (lblEl) lblEl.textContent = t("common.papersUnit");

  if (ringSvg) {
    const r = 88;
    const circ = 2 * Math.PI * r;
    const gap = 6;
    let cursor = 0;

    const arcsHtml = slices
      .map((s) => {
        const rawLen = (s.count / total) * circ;
        const dashLen = Math.max(4, rawLen - gap);
        const offset = -(cursor + gap / 2);
        cursor += rawLen;
        return `
          <circle
            class="ring-arc"
            data-slice="${escapeHtml(s.key)}"
            data-cat="${escapeHtml(s.clickable ? s.key : "")}"
            cx="120"
            cy="120"
            r="${r}"
            fill="none"
            stroke="${s.color}"
            stroke-width="18"
            stroke-linecap="round"
            stroke-dasharray="${dashLen.toFixed(2)} ${(circ - dashLen).toFixed(2)}"
            stroke-dashoffset="${offset.toFixed(2)}"
            transform="rotate(-90 120 120)"
          />
        `;
      })
      .join("");

    ringSvg.innerHTML = `
      <circle cx="120" cy="120" r="${r}" fill="none" stroke="rgba(17,22,26,0.06)" stroke-width="18" />
      ${arcsHtml}
    `;
  }

  // 3. Synchronized Sub-field Chips
  const idxEl = $("categoryIndex");
  if (idxEl) {
    idxEl.innerHTML = top
      .map(
        (c, i) => `
        <button class="cat-row-btn" data-cat="${escapeHtml(c.primary_category)}" data-slice="${escapeHtml(
          c.primary_category
        )}" type="button">
          <span class="cat-row-left">
            <i class="sw" style="background:${SERIES_PALETTE[i % SERIES_PALETTE.length]}"></i>
            <span>${escapeHtml(c.primary_category)}</span>
          </span>
          <span class="tabular">
            <strong>${formatNumber(c.paper_count)}</strong>
            <span class="cat-row-pct">${Math.round((c.paper_count / total) * 100)}%</span>
          </span>
        </button>
      `
      )
      .join("");
  }

  const highlightSlice = (sliceKey) => {
    const found = slices.find((s) => s.key === sliceKey);
    if (ringSvg) {
      ringSvg.querySelectorAll(".ring-arc").forEach((arc) => {
        const match = !sliceKey || arc.dataset.slice === sliceKey;
        arc.setAttribute("opacity", match ? "1" : "0.26");
        arc.setAttribute("stroke-width", sliceKey && arc.dataset.slice === sliceKey ? "24" : "18");
      });
    }
    if (idxEl) {
      idxEl.querySelectorAll(".cat-row-btn").forEach((btn) => {
        btn.classList.toggle("is-hover", Boolean(sliceKey) && btn.dataset.slice === sliceKey);
      });
    }
    if (found && numEl && lblEl) {
      numEl.textContent = formatNumber(found.count);
      lblEl.textContent = `${found.label} · ${found.pct}%`;
    } else if (numEl && lblEl) {
      numEl.textContent = formatNumber(total);
      lblEl.textContent = t("common.papersUnit");
    }
  };

  const applyCatFilter = (cat) => {
    if (!cat) return;
    state.category = cat;
    $("categorySelect").value = cat;
    state.page = 1;
    loadPapers();
    smoothScrollTo("#catalog", -88);
  };

  document.querySelectorAll("[data-slice]").forEach((el) => {
    el.addEventListener("mouseenter", () => highlightSlice(el.dataset.slice));
    el.addEventListener("mouseleave", () => highlightSlice(null));
    el.addEventListener("click", () => applyCatFilter(el.dataset.cat));
  });
}

function packConstellationNodes(items, width, height) {
  const maxFreq = Math.max(1, ...items.map((i) => i.doc_freq));
  const minFreq = Math.min(...items.map((i) => i.doc_freq));
  const cx = width / 2;
  const cy = height / 2;
  const goldenAngle = 2.399963229728653;

  const nodes = items.map((item, idx) => {
    const norm = maxFreq === minFreq ? 1 : (item.doc_freq - minFreq) / (maxFreq - minFreq);
    const r = Math.round(35 + Math.sqrt(norm) * 23);
    const dist = idx === 0 ? 0 : 46 + Math.sqrt(idx) * 48;
    const angle = idx * goldenAngle - 0.5;
    return {
      ...item,
      r,
      x: cx + Math.cos(angle) * dist * 1.38,
      y: cy + Math.sin(angle) * dist * 0.86,
      color:
        item.domain && DOMAIN_COLORS[item.domain] && item.domain !== "all"
          ? DOMAIN_COLORS[item.domain]
          : SERIES_PALETTE[idx % SERIES_PALETTE.length],
    };
  });

  // Fast deterministic collision relaxation to prevent overlap
  for (let step = 0; step < 110; step++) {
    for (let i = 0; i < nodes.length; i++) {
      const a = nodes[i];
      a.x += (cx - a.x) * 0.018;
      a.y += (cy - a.y) * 0.026;

      for (let j = i + 1; j < nodes.length; j++) {
        const b = nodes[j];
        const dx = b.x - a.x;
        const dy = b.y - a.y;
        const dist = Math.hypot(dx, dy) || 0.01;
        const minDist = a.r + b.r + 8;
        if (dist < minDist) {
          const push = (minDist - dist) * 0.5;
          const ux = dx / dist;
          const uy = dy / dist;
          a.x -= ux * push;
          a.y -= uy * push;
          b.x += ux * push;
          b.y += uy * push;
        }
      }
      a.x = Math.max(a.r + 10, Math.min(width - a.r - 10, a.x));
      a.y = Math.max(a.r + 10, Math.min(height - a.r - 10, a.y));
    }
  }
  return nodes;
}

function renderTermIndexViz(data) {
  const items = data.items || [];
  $("termsTitle").textContent =
    state.kwKind === "discovered" ? t("charts.termsDiscoveredTitle") : t("charts.termsTitle");

  const mapWrap = $("termsConstellationWrap");
  const listWrap = $("topicSignals");
  const svg = $("termsSvg");
  const tooltip = $("termsTooltip");

  const showMap = state.termView === "constellation";
  mapWrap?.classList.toggle("hidden", !showMap);
  listWrap?.classList.toggle("hidden", showMap);

  // Update ticker marquee with tracked keywords
  if (state.kwKind === "tracked" && items.length) {
    const marquee = $("topicMarquee");
    if (marquee) {
      const html = items
        .map(
          (it) => `
          <button class="ticker-btn" data-kw="${escapeHtml(it.keyword)}" type="button">
            <span>${escapeHtml(it.keyword)}</span>
            <span class="ticker-count tabular">${formatNumber(it.doc_freq)}</span>
            <span class="ticker-sep" aria-hidden="true">/</span>
          </button>
        `
        )
        .join("");
      marquee.innerHTML = html + html;
      marquee.querySelectorAll(".ticker-btn").forEach((btn) => {
        btn.addEventListener("click", () => applySearch(btn.dataset.kw || "", true));
      });
    }
  }

  if (!items.length) {
    if (svg) {
      svg.innerHTML = `<text x="280" y="170" text-anchor="middle" fill="#5a6670" font-size="13">${escapeHtml(
        t("common.noData")
      )}</text>`;
    }
    if (listWrap) listWrap.innerHTML = `<div class="empty-note">${escapeHtml(t("common.noData"))}</div>`;
    return;
  }

  const topItems = items.slice(0, 10);

  // A. Pure SVG Interactive Constellation Bubble Map
  if (svg) {
    const W = 600;
    const H = 360;
    svg.setAttribute("viewBox", `0 0 ${W} ${H}`);
    const nodes = packConstellationNodes(topItems, W, H);
    const hub = nodes[0];

    const defs = nodes
      .map(
        (n, idx) => `
        <radialGradient id="orbGrad${idx}" cx="35%" cy="30%" r="70%">
          <stop offset="0%" stop-color="#ffffff" stop-opacity="0.96" />
          <stop offset="48%" stop-color="${n.color}" stop-opacity="0.16" />
          <stop offset="100%" stop-color="${n.color}" stop-opacity="0.28" />
        </radialGradient>`
      )
      .join("");

    const links = nodes
      .slice(1)
      .map(
        (n, idx) => `
        <line
          class="constellation-link"
          data-node="${idx + 1}"
          x1="${hub.x.toFixed(1)}"
          y1="${hub.y.toFixed(1)}"
          x2="${n.x.toFixed(1)}"
          y2="${n.y.toFixed(1)}"
          stroke="rgba(17,22,26,0.10)"
          stroke-width="1.1"
          stroke-dasharray="3 4"
        />`
      )
      .join("");

    const orbs = nodes
      .map((n, idx) => {
        const fontSize = n.r >= 50 ? 12.5 : n.r >= 42 ? 11 : 9.8;
        const maxChars = Math.max(8, Math.floor((n.r * 1.62) / (fontSize * 0.58)));
        const words = n.keyword.split(/\s+/);
        let labelMarkup = "";
        let countY = n.y + 13;

        if (words.length === 2 && n.keyword.length > maxChars && words[0].length <= maxChars && words[1].length <= maxChars) {
          labelMarkup = `
            <text x="${n.x.toFixed(1)}" y="${(n.y - 7).toFixed(1)}" text-anchor="middle" fill="#11161a" font-size="${fontSize}" font-weight="600" style="font-family:var(--font-sans)">
              <tspan x="${n.x.toFixed(1)}" dy="0">${escapeHtml(words[0])}</tspan>
              <tspan x="${n.x.toFixed(1)}" dy="${(fontSize + 1.5).toFixed(1)}">${escapeHtml(words[1])}</tspan>
            </text>`;
          countY = n.y + fontSize + 8;
        } else {
          const label = n.keyword.length > maxChars ? `${n.keyword.slice(0, maxChars - 1)}…` : n.keyword;
          labelMarkup = `
            <text x="${n.x.toFixed(1)}" y="${(n.y - 2).toFixed(1)}" text-anchor="middle" fill="#11161a" font-size="${fontSize}" font-weight="600" style="font-family:var(--font-sans)">${escapeHtml(label)}</text>`;
        }

        return `
          <g
            class="constellation-node"
            data-node="${idx}"
            data-kw="${escapeHtml(n.keyword)}"
            role="button"
            tabindex="0"
            aria-label="${escapeHtml(n.keyword)} (${n.doc_freq} ${t("common.papersUnit")})"
          >
            <circle
              class="node-orb"
              cx="${n.x.toFixed(1)}"
              cy="${n.y.toFixed(1)}"
              r="${n.r}"
              fill="url(#orbGrad${idx})"
              stroke="${n.color}"
              stroke-width="1.6"
            />
            ${labelMarkup}
            <text
              x="${n.x.toFixed(1)}"
              y="${countY.toFixed(1)}"
              text-anchor="middle"
              fill="${n.color}"
              font-size="10.5"
              font-weight="600"
            >${formatNumber(n.doc_freq)}</text>
          </g>
        `;
      })
      .join("");

    svg.innerHTML = `<defs>${defs}</defs>${links}${orbs}`;

    svg.querySelectorAll(".constellation-node").forEach((nodeEl) => {
      const idx = Number(nodeEl.dataset.node);
      const item = nodes[idx];

      const onEnter = () => {
        svg.querySelectorAll(".constellation-node").forEach((other) => {
          other.setAttribute("opacity", other === nodeEl ? "1" : "0.35");
        });
        svg.querySelectorAll(".constellation-link").forEach((lk) => {
          lk.setAttribute("opacity", Number(lk.dataset.node) === idx ? "0.9" : "0.18");
        });

        const ratio = (item.mention_count / Math.max(1, item.doc_freq)).toFixed(1);
        tooltip.innerHTML = `
          <div class="tt-head">
            <strong>${escapeHtml(item.keyword)}</strong>
            <span>${escapeHtml(t("charts.clickToSearch"))}</span>
          </div>
          <div class="tt-row">
            <span>${escapeHtml(t("common.papersUnit"))}</span>
            <span class="tt-val tabular">${formatNumber(item.doc_freq)}</span>
          </div>
          <div class="tt-row">
            <span>${escapeHtml(t("common.mentionsUnit"))}</span>
            <span class="tt-val tabular">${formatNumber(item.mention_count)}</span>
          </div>
          <div class="tt-row">
            <span>${escapeHtml(t("charts.perPaper"))}</span>
            <span class="tt-val tabular">${ratio}×</span>
          </div>
        `;
        tooltip.classList.remove("hidden");

        const stageW = mapWrap.clientWidth || 500;
        const pxX = (item.x / W) * stageW;
        const ttW = tooltip.offsetWidth || 205;
        const left = pxX > stageW * 0.55 ? Math.max(8, pxX - ttW - 14) : Math.min(stageW - ttW - 8, pxX + 14);
        const top = Math.max(8, Math.min(210, (item.y / H) * 300 - 20));
        tooltip.style.transform = `translate3d(${Math.round(left)}px, ${Math.round(top)}px, 0)`;
      };

      const onLeave = () => {
        svg.querySelectorAll(".constellation-node").forEach((other) => other.setAttribute("opacity", "1"));
        svg.querySelectorAll(".constellation-link").forEach((lk) => lk.setAttribute("opacity", "1"));
        tooltip.classList.add("hidden");
      };

      const go = () => applySearch(item.keyword, true);
      nodeEl.addEventListener("mouseenter", onEnter);
      nodeEl.addEventListener("focus", onEnter);
      nodeEl.addEventListener("mouseleave", onLeave);
      nodeEl.addEventListener("blur", onLeave);
      nodeEl.addEventListener("click", go);
      nodeEl.addEventListener("keydown", (e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          go();
        }
      });
    });
  }

  // B. Tactile Ranked Lollipop Signals
  if (listWrap) {
    const maxFreq = Math.max(1, ...topItems.map((i) => i.doc_freq));
    listWrap.innerHTML = topItems
      .slice(0, 8)
      .map((item, idx) => {
        const pct = Math.max(8, Math.round((item.doc_freq / maxFreq) * 100));
        const color =
          item.domain && DOMAIN_COLORS[item.domain] && item.domain !== "all"
            ? DOMAIN_COLORS[item.domain]
            : SERIES_PALETTE[idx % SERIES_PALETTE.length];
        return `
          <div class="signal-item" data-kw="${escapeHtml(item.keyword)}" role="button" tabindex="0">
            <div class="signal-top">
              <span class="signal-title">
                <span class="signal-idx tabular">${String(idx + 1).padStart(2, "0")}</span>
                <span>${escapeHtml(item.keyword)}</span>
              </span>
              <span class="signal-val tabular">
                <strong>${formatNumber(item.doc_freq)}</strong> ${escapeHtml(t("common.papersUnit"))} · ${formatNumber(
          item.mention_count
        )} ${escapeHtml(t("common.mentionsUnit"))}
              </span>
            </div>
            <div class="lollipop-track">
              <div class="lollipop-fill" style="width:${pct}%;background:linear-gradient(90deg, ${color}33, ${color});color:${color}">
                <span class="lollipop-head"></span>
              </div>
            </div>
          </div>
        `;
      })
      .join("");

    listWrap.querySelectorAll(".signal-item").forEach((el) => {
      const go = () => applySearch(el.dataset.kw || "", true);
      el.addEventListener("click", go);
      el.addEventListener("keydown", (e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          go();
        }
      });
    });
  }
}

/* ==========================================================================
   8. Overview, Authors, Catalog & Pagination Jump Input
   ========================================================================== */
function renderOverview(data) {
  state.overview = data;
  state.totalPapers = Number(data.total_papers || 0);

  $("heroTotalCount").textContent = formatNumber(data.total_papers);
  $("heroCatsBadge").textContent = `${formatNumber(data.total_categories)} ${t("common.subfieldsUnit")}`;
  $("kpiTotal").textContent = formatNumber(data.total_papers);
  $("kpiCats").textContent = formatNumber(data.total_categories);
  $("tabCountAll").textContent = formatNumber(data.total_papers);
  $("stepAllPapers").textContent = formatNumber(data.total_papers);
  $("stepAllCats").textContent = formatNumber(data.total_categories);

  const byKey = Object.fromEntries((data.domains || []).map((d) => [d.key, d]));
  const cs = byKey.cs || { count: 0, share_pct: 0 };
  const math = byKey.math || { count: 0, share_pct: 0 };
  const physics = byKey.physics || { count: 0, share_pct: 0 };

  $("plateCountCs").textContent = formatNumber(cs.count);
  $("plateCountMath").textContent = formatNumber(math.count);
  $("plateCountPhysics").textContent = formatNumber(physics.count);
  $("shareCs").textContent = `${cs.share_pct}%`;
  $("shareMath").textContent = `${math.share_pct}%`;
  $("sharePhysics").textContent = `${physics.share_pct}%`;

  $("tabCountCs").textContent = formatNumber(cs.count);
  $("tabCountMath").textContent = formatNumber(math.count);
  $("tabCountPhysics").textContent = formatNumber(physics.count);

  $("stepCsPapers").textContent = formatNumber(cs.count);
  $("stepCsShare").textContent = `${cs.share_pct}%`;
  $("stepMathPapers").textContent = formatNumber(math.count);
  $("stepMathShare").textContent = `${math.share_pct}%`;
  $("stepPhysicsPapers").textContent = formatNumber(physics.count);
  $("stepPhysicsShare").textContent = `${physics.share_pct}%`;

  if (data.date_range_start && data.date_range_end) {
    const windowStr = `${formatDate(data.date_range_start)} - ${formatDate(data.date_range_end)}`;
    $("heroPeriod").textContent = windowStr;
    if ($("reelWindowMeta")) $("reelWindowMeta").textContent = windowStr;
  }

  if (data.top_topic) {
    $("heroTopTopicName").textContent = data.top_topic.keyword;
    $("kpiTopTopic").textContent = data.top_topic.keyword;
    $("kpiTopTopicMeta").textContent = `${formatNumber(data.top_topic.doc_freq)} ${t("common.papersUnit")} · ${formatNumber(
      data.top_topic.mention_count
    )} ${t("common.mentionsUnit")}`;
  }

  renderPinnedStage(state.pinnedStep);
  updateExitModalContent();
}

function renderTopAuthors(data) {
  state.authorsData = data;
  const listEl = $("researcherList");
  if (!listEl) return;

  const items = data.items || [];
  if (!items.length) {
    listEl.innerHTML = `<li class="empty-note">${escapeHtml(t("authors.empty"))}</li>`;
    return;
  }

  listEl.innerHTML = items
    .map(
      (a, idx) => `
      <li class="researcher-row" data-author="${escapeHtml(a.author_name)}" role="button" tabindex="0">
        <span class="researcher-main">
          <span class="r-idx tabular">${String(idx + 1).padStart(2, "0")}</span>
          <span class="r-name">${escapeHtml(a.author_name)}</span>
        </span>
        <span class="r-count tabular">${formatNumber(a.paper_count)} ${escapeHtml(t("common.papersUnit"))}</span>
      </li>
    `
    )
    .join("");

  listEl.querySelectorAll(".researcher-row").forEach((el) => {
    const go = () => applySearch(el.dataset.author || "", true);
    el.addEventListener("click", go);
    el.addEventListener("keydown", (e) => {
      if (e.key === "Enter" || e.key === " ") {
        e.preventDefault();
        go();
      }
    });
  });
}

function applyCardTranslationDOM(rowEl, paper, translated, langCode) {
  const titleBtn = rowEl.querySelector(".paper-heading button");
  const headingEl = rowEl.querySelector(".paper-heading");
  const excerptEl = rowEl.querySelector(".paper-excerpt");
  const badgeEl = rowEl.querySelector(".trans-badge");
  const isExpanded = excerptEl.dataset.expanded === "true";

  if (langCode === "en" || !translated) {
    headingEl.removeAttribute("dir");
    excerptEl.removeAttribute("dir");
    titleBtn.textContent = paper.title;
    if (isExpanded) {
      excerptEl.textContent = paper.abstract;
    } else {
      excerptEl.innerHTML = renderHighlighted(paper.snippet);
    }
    badgeEl.classList.add("hidden");
  } else {
    if (translated.rtl) {
      headingEl.setAttribute("dir", "rtl");
      excerptEl.setAttribute("dir", "rtl");
    } else {
      headingEl.removeAttribute("dir");
      excerptEl.removeAttribute("dir");
    }
    titleBtn.textContent = translated.title;
    const text =
      !isExpanded && translated.abstract.length > 310
        ? `${translated.abstract.slice(0, 310)}...`
        : translated.abstract;
    excerptEl.textContent = text;
    badgeEl.textContent = `${t("catalog.translatedBadge")} · ${langCode.toUpperCase()}`;
    badgeEl.classList.remove("hidden");
  }

  typesetMath(headingEl);
  typesetMath(excerptEl);
}

function renderActiveFilters() {
  const bar = $("activeFilters");
  if (!bar) return;
  const tags = [];

  if (state.domain !== "all") {
    tags.push({
      label: `${t("catalog.filterField")}: ${domainLabel(state.domain)}`,
      clear: () => setDomain("all"),
    });
  }
  if (state.query) {
    tags.push({
      label: `${t("catalog.filterQuery")}: "${state.query}"`,
      clear: () => applySearch(""),
    });
  }
  if (state.category) {
    tags.push({
      label: `${t("catalog.filterSubfield")}: ${state.category}`,
      clear: () => {
        state.category = "";
        $("categorySelect").value = "";
        state.page = 1;
        loadPapers();
      },
    });
  }

  if (!tags.length) {
    bar.classList.add("hidden");
    bar.innerHTML = "";
    return;
  }

  bar.classList.remove("hidden");
  bar.innerHTML = "";
  tags.forEach((tag) => {
    const pill = document.createElement("span");
    pill.className = "filter-pill";
    pill.innerHTML = `<span>${escapeHtml(tag.label)}</span>`;
    const btn = document.createElement("button");
    btn.type = "button";
    btn.textContent = "×";
    btn.setAttribute("aria-label", `Remove ${tag.label}`);
    btn.addEventListener("click", tag.clear);
    pill.appendChild(btn);
    bar.appendChild(pill);
  });
}

function renderPaginationControls() {
  const page = state.page;
  const totalPages = state.totalPages;

  $("prevPageBtn").disabled = page <= 1;
  $("nextPageBtn").disabled = page >= totalPages;

  const jumpInput = $("pageJumpInput");
  const jumpTotal = $("pageJumpTotal");
  if (jumpInput) {
    jumpInput.max = String(totalPages);
    jumpInput.placeholder = String(page);
    jumpInput.value = "";
  }
  if (jumpTotal) {
    jumpTotal.textContent = `/ ${formatNumber(totalPages)}`;
  }

  // Build smart compact numbered page pills
  const pillsEl = $("pageNumberPills");
  if (!pillsEl) return;
  const pages = new Set([1, totalPages, page, page - 1, page + 1]);
  const sorted = Array.from(pages)
    .filter((p) => p >= 1 && p <= totalPages)
    .sort((a, b) => a - b);

  let html = "";
  let prev = 0;
  for (const p of sorted) {
    if (prev && p - prev > 1) {
      html += `<span class="page-ellipsis" aria-hidden="true">…</span>`;
    }
    html += `<button class="page-pill tabular ${p === page ? "active" : ""}" data-page="${p}" type="button" ${
      p === page ? 'aria-current="page"' : ""
    }>${formatNumber(p)}</button>`;
    prev = p;
  }
  pillsEl.innerHTML = html;

  pillsEl.querySelectorAll(".page-pill").forEach((btn) => {
    btn.addEventListener("click", () => {
      const target = Number(btn.dataset.page);
      if (target && target !== state.page) {
        goToPage(target);
      }
    });
  });
}

function goToPage(targetPage) {
  state.page = targetPage;
  loadPapers();
  smoothScrollTo("#catalog", -88);
}

function renderPapersList() {
  renderActiveFilters();
  const feedEl = $("paperFeed");
  if (!feedEl) return;

  $("catalogCounter").textContent = `${formatNumber(state.lastPaperTotal ?? state.papers.length)} ${t(
    "common.papersUnit"
  )}`;

  if (!state.papers.length) {
    feedEl.innerHTML = `<div class="empty-note">${escapeHtml(t("catalog.empty"))}</div>`;
    renderPaginationControls();
    return;
  }

  const startIdx = (state.page - 1) * state.limit;
  feedEl.innerHTML = state.papers
    .map((p, idx) => {
      const num = String(startIdx + idx + 1).padStart(2, "0");
      const authorsPreview =
        p.authors.length > 4 ? `${p.authors.slice(0, 4).join(", ")} +${p.authors.length - 4}` : p.authors.join(", ");
      return `
        <article class="paper-row" data-id="${escapeHtml(p.arxiv_id)}">
          <div class="paper-num tabular">${num}</div>
          <div class="paper-content">
            <div class="paper-meta-line">
              <span class="domain-pill dom-${escapeHtml(p.domain)}">${escapeHtml(domainLabel(p.domain))}</span>
              <span class="cat-badge">${escapeHtml(p.primary_category)}</span>
              <span>${formatDate(p.published_at)}</span>
              <span class="trans-badge hidden"></span>
            </div>

            <h3 class="paper-heading">
              <button type="button" class="open-reader-trigger">${escapeHtml(p.title)}</button>
            </h3>

            <div class="paper-authors">${escapeHtml(authorsPreview)}</div>

            <p class="paper-excerpt" data-expanded="false">${renderHighlighted(p.snippet)}</p>

            <div class="paper-actions-bar">
              <div class="paper-btn-group">
                <button class="mini-cta open-reader-trigger" type="button">${escapeHtml(t("catalog.openReader"))}</button>
                <a class="mini-outline" href="${escapeHtml(p.pdf_url)}" target="_blank" rel="noopener noreferrer">PDF ↗</a>
                <button class="mini-outline expand-inline-btn" type="button">${escapeHtml(t("catalog.fullAbstract"))}</button>
                <button class="mini-outline copy-cite-inline" type="button">${escapeHtml(t("catalog.copyCite"))}</button>
              </div>
            </div>
          </div>
        </article>
      `;
    })
    .join("");

  feedEl.querySelectorAll(".paper-row").forEach((rowEl) => {
    const paper = state.papers.find((p) => p.arxiv_id === rowEl.dataset.id);
    if (!paper) return;

    const cached = state.uiLang === "id" ? translationCache.get(`${paper.arxiv_id}::id`) : null;
    if (cached) {
      applyCardTranslationDOM(rowEl, paper, cached, "id");
    }

    rowEl.querySelectorAll(".open-reader-trigger").forEach((btn) => {
      btn.addEventListener("click", () => openReader(paper, state.uiLang));
    });

    rowEl.querySelector(".expand-inline-btn").addEventListener("click", (e) => {
      const btn = e.currentTarget;
      const excerptEl = rowEl.querySelector(".paper-excerpt");
      const expanded = excerptEl.dataset.expanded === "true";
      excerptEl.dataset.expanded = String(!expanded);
      btn.textContent = expanded ? t("catalog.fullAbstract") : t("catalog.compactAbstract");
      const activeCached = state.uiLang === "id" ? translationCache.get(`${paper.arxiv_id}::id`) : null;
      applyCardTranslationDOM(rowEl, paper, activeCached, activeCached ? "id" : "en");
    });

    rowEl.querySelector(".copy-cite-inline").addEventListener("click", () => copyCitation(paper));
  });

  typesetMath(feedEl);
  renderPaginationControls();
}

/* ==========================================================================
   9. Data Fetchers
   ========================================================================== */
async function loadOverview() {
  const data = await fetchJson("/api/overview");
  hideBanner();
  renderOverview(data);
}

async function loadSpotlightPapers() {
  const data = await fetchJson("/api/papers?sort=newest&limit=6");
  state.spotlightPapers = data.data || [];
  renderSpotlightReel();
  if (state.uiLang === "id") {
    translateVisibleContentBatch("id");
  }
}

async function loadWeeklyTrends() {
  const params = new URLSearchParams({
    domain: state.domain,
    group_by: state.groupBy,
    weeks: "20",
  });
  const data = await fetchJson(`/api/trends/weekly?${params}`);
  state.weeklyData = data;
  renderWeeklyTimelineSvg(data);
}

async function loadKeywords() {
  const params = new URLSearchParams({
    domain: state.domain,
    kind: state.kwKind,
    limit: "12",
  });
  const data = await fetchJson(`/api/trends/keywords?${params}`);
  state.keywordsData = data;
  renderTermIndexViz(data);
  updateExitModalContent();
}

async function loadCategories() {
  const params = new URLSearchParams({ domain: state.domain });
  const data = await fetchJson(`/api/trends/categories?${params}`);
  state.categoriesData = data;
  renderCategoriesViz(data);
}

async function loadTopAuthors() {
  const params = new URLSearchParams({ domain: state.domain, limit: "8" });
  const data = await fetchJson(`/api/authors/top?${params}`);
  renderTopAuthors(data);
}

async function loadPapers() {
  const params = new URLSearchParams({
    q: state.query,
    domain: state.domain,
    category: state.category,
    sort: state.sort,
    page: String(state.page),
    limit: String(state.limit),
  });
  const data = await fetchJson(`/api/papers?${params}`);
  state.papers = data.data || [];
  state.lastPaperTotal = data.pagination.total;
  state.page = data.pagination.page;
  state.totalPages = data.pagination.total_pages;

  renderPapersList();

  if (state.uiLang === "id") {
    translateVisibleContentBatch("id");
  }
}

async function refreshScopedViews() {
  try {
    await Promise.all([loadWeeklyTrends(), loadKeywords(), loadCategories(), loadTopAuthors(), loadPapers()]);
  } catch (err) {
    showBanner(`${t("common.loadError")} ${err.message}`);
  }
}

/* ==========================================================================
   10. Slide-Over Reader Drawer & Exit-Intent Popup
   ========================================================================== */
function copyCitation(paper) {
  const year = new Date(paper.published_at).getFullYear() || 2026;
  const firstAuthor = (paper.authors[0] || "Unknown")
    .split(" ")
    .slice(-1)[0]
    .toLowerCase()
    .replace(/[^a-z]/g, "");
  const cite = `@article{${firstAuthor}${year}_${paper.arxiv_id.replace(/\W/g, "_")},\n  title={${paper.title}},\n  author={${paper.authors.join(
    " and "
  )}},\n  year={${year}},\n  url={${paper.abs_url}}\n}`;
  navigator.clipboard
    ?.writeText(cite)
    .then(() => showToast(t("toast.citeCopied")))
    .catch(() => showToast(t("toast.citeFailed")));
}

async function renderReaderLanguage(paper, langCode) {
  const titleEl = $("readerTitle");
  const absEl = $("readerAbstract");
  const statusEl = $("readerTransStatus");
  $("readerLangSelect").value = langCode;

  if (langCode === "en") {
    titleEl.removeAttribute("dir");
    absEl.removeAttribute("dir");
    titleEl.textContent = paper.title;
    absEl.textContent = paper.abstract;
    statusEl.textContent = "";
    typesetMath(titleEl);
    typesetMath(absEl);
    return;
  }

  statusEl.textContent = t("reader.translating");
  try {
    const tr = await translatePaper(paper, langCode);
    if (tr.rtl) {
      titleEl.setAttribute("dir", "rtl");
      absEl.setAttribute("dir", "rtl");
    } else {
      titleEl.removeAttribute("dir");
      absEl.removeAttribute("dir");
    }
    titleEl.textContent = tr.title;
    absEl.textContent = tr.abstract;
    statusEl.textContent = t("reader.translated", { lang: langCode.toUpperCase() });
    typesetMath(titleEl);
    typesetMath(absEl);
  } catch {
    statusEl.textContent = t("reader.failed");
  }
}

function lockBackgroundScroll(locked) {
  document.body.style.overflow = locked ? "hidden" : "";
  if (lenisInstance) {
    if (locked) lenisInstance.stop();
    else lenisInstance.start();
  }
}

function openReader(paper, initialLang = state.uiLang) {
  if (state.exitOpen) closeExitModal();
  state.activePaper = paper;
  $("readerMeta").innerHTML = `
    <span class="domain-pill dom-${escapeHtml(paper.domain)}">${escapeHtml(domainLabel(paper.domain))}</span>
    <span class="cat-badge">${escapeHtml(paper.primary_category)}</span>
    <span>${formatDate(paper.published_at)}</span>
  `;
  $("readerAuthors").textContent = paper.authors.join(", ");
  $("readerTags").innerHTML = paper.categories.map((c) => `<span class="cat-badge">${escapeHtml(c)}</span>`).join("");
  $("readerPdfLink").href = paper.pdf_url;
  $("readerAbsLink").href = paper.abs_url;

  $("readerBackdrop").classList.remove("hidden");
  $("readerDrawer").classList.remove("hidden");
  lockBackgroundScroll(true);

  renderReaderLanguage(paper, initialLang);
}

function closeReader() {
  $("readerBackdrop").classList.add("hidden");
  $("readerDrawer").classList.add("hidden");
  state.activePaper = null;
  lockBackgroundScroll(false);
}

function updateExitModalContent() {
  const ov = state.overview;
  const topTopic = ov?.top_topic?.keyword || state.keywordsData?.items?.[0]?.keyword || "";

  if ($("exitStatPapers")) $("exitStatPapers").textContent = formatNumber(ov?.total_papers ?? 0);
  if ($("exitStatCats")) $("exitStatCats").textContent = formatNumber(ov?.total_categories ?? 0);
  if ($("exitStatTop")) $("exitStatTop").textContent = topTopic || "-";

  if ($("exitModalDesc")) {
    $("exitModalDesc").textContent =
      ov && topTopic
        ? t("exit.descLive", { count: formatNumber(ov.total_papers), topic: topTopic })
        : t("exit.descDefault");
  }

  if ($("exitPrimaryCta")) {
    $("exitPrimaryCta").textContent = topTopic
      ? t("exit.primaryCta", { topic: topTopic })
      : t("exit.primaryCtaFallback");
    $("exitPrimaryCta").dataset.topic = topTopic;
  }

  const row = $("exitTopicsRow");
  if (row && state.keywordsData?.items?.length) {
    row.innerHTML = state.keywordsData.items
      .slice(0, 4)
      .map(
        (it) => `
        <button class="exit-topic-pill" data-kw="${escapeHtml(it.keyword)}" type="button">
          <span>${escapeHtml(it.keyword)}</span>
          <span class="tabular" style="opacity:.65">(${formatNumber(it.doc_freq)})</span>
        </button>
      `
      )
      .join("");
    row.querySelectorAll(".exit-topic-pill").forEach((btn) => {
      btn.addEventListener("click", () => {
        closeExitModal();
        applySearch(btn.dataset.kw || "", true);
      });
    });
  }
}

function openExitModal() {
  if (state.activePaper || state.exitOpen) return;
  updateExitModalContent();
  state.exitOpen = true;
  sessionStorage.setItem("premis_exit_seen", "1");
  $("exitBackdrop").classList.remove("hidden");
  $("exitModal").classList.remove("hidden");
  lockBackgroundScroll(true);
}

function closeExitModal() {
  state.exitOpen = false;
  $("exitBackdrop").classList.add("hidden");
  $("exitModal").classList.add("hidden");
  lockBackgroundScroll(false);
}

function initExitIntent() {
  setTimeout(() => {
    exitArmed = true;
  }, 3500);

  document.addEventListener("mouseleave", (e) => {
    if (!exitArmed) return;
    if (e.clientY > 6) return;
    if (sessionStorage.getItem("premis_exit_seen") === "1") return;
    openExitModal();
  });
}

/* ==========================================================================
   11. Actions & Event Wiring
   ========================================================================== */
function setDomain(domainKey, scrollTarget = "") {
  state.domain = domainKey;
  state.category = "";
  state.isolatedSeries = null;
  state.page = 1;

  document.querySelectorAll(".scope-pill").forEach((b) => {
    const active = b.dataset.domain === domainKey;
    b.classList.toggle("active", active);
    b.setAttribute("aria-selected", String(active));
  });
  document.querySelectorAll(".pillar-card[data-domain]").forEach((card) => {
    const active = card.dataset.domain === domainKey;
    card.classList.toggle("active", active);
    card.setAttribute("aria-selected", String(active));
  });

  refreshScopedViews();
  if (scrollTarget) {
    smoothScrollTo(`#${scrollTarget}`, -88);
  }
}

function applySearch(keyword, scrollToCatalog = false) {
  state.query = keyword.trim();
  state.page = 1;
  $("catalogSearch").value = state.query;
  $("clearSearchBtn").classList.toggle("hidden", !state.query);
  loadPapers();
  if (scrollToCatalog) {
    smoothScrollTo("#catalog", -88);
  }
}

function wireEvents() {
  // Smooth scroll for all internal anchor links
  document.querySelectorAll('a[href^="#"]').forEach((link) => {
    link.addEventListener("click", (e) => {
      const hash = link.getAttribute("href");
      if (!hash || hash.length < 2) return;
      const target = document.querySelector(hash);
      if (!target) return;
      e.preventDefault();
      if (hash === "#home") {
        smoothScrollTo(0, 0);
      } else {
        smoothScrollTo(target, -88);
      }
      history.replaceState(null, "", hash);
    });
  });

  // ONE-CLICK FULL-SITE TRANSLATE BUTTONS (Navbar + Catalog + Footer)
  const toggleSiteLanguage = () => {
    const next = state.uiLang === "en" ? "id" : "en";
    setSiteLanguage(next, { announce: true });
  };
  $("oneClickTranslateBtn")?.addEventListener("click", toggleSiteLanguage);
  $("catalogTranslateBtn")?.addEventListener("click", toggleSiteLanguage);
  $("footerTranslateBtn")?.addEventListener("click", toggleSiteLanguage);

  // Quick search triggers
  const focusCatalogSearch = () => {
    smoothScrollTo("#catalog", -88);
    setTimeout(() => $("catalogSearch")?.focus(), 420);
  };
  $("quickSearchBtn")?.addEventListener("click", focusCatalogSearch);
  $("mobileSearchBtn")?.addEventListener("click", focusCatalogSearch);

  // Horizontal scroll arrows
  $("hscrollPrevBtn")?.addEventListener("click", () => stepHorizontalScroll(-1));
  $("hscrollNextBtn")?.addEventListener("click", () => stepHorizontalScroll(1));

  // Hero discipline cards + top topic chip
  document.querySelectorAll(".pillar-card[data-domain]").forEach((card) => {
    const pick = () => {
      const target = card.dataset.domain;
      setDomain(state.domain === target ? "all" : target, "trends");
    };
    card.addEventListener("click", pick);
    card.addEventListener("keydown", (e) => {
      if (e.key === "Enter" || e.key === " ") {
        e.preventDefault();
        pick();
      }
    });
  });

  const goTopTopic = () => {
    const kw = state.overview?.top_topic?.keyword;
    if (kw) applySearch(kw, true);
  };
  $("heroTopTopicChip")?.addEventListener("click", goTopTopic);
  $("heroTopTopicChip")?.addEventListener("keydown", (e) => {
    if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      goTopTopic();
    }
  });
  $("kpiTopTopicBox")?.addEventListener("click", goTopTopic);

  // Pinned section manual step pills & filter button
  document.querySelectorAll(".stage-step-dot[data-step]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const stepKey = btn.dataset.step || "all";
      setPinnedStep(stepKey);
      const card = document.querySelector(`.story-step[data-step="${stepKey}"]`);
      if (card) smoothScrollTo(card, -140);
    });
  });

  $("pinnedApplyFilterBtn")?.addEventListener("click", () => {
    setDomain(state.pinnedStep, "trends");
    showToast(t("toast.filterApplied", { label: domainLabel(state.pinnedStep) }));
  });

  // Analytics scope pills & footer discipline shortcuts
  document.querySelectorAll(".scope-pill").forEach((btn) => {
    btn.addEventListener("click", () => setDomain(btn.dataset.domain || "all"));
  });
  document.querySelectorAll("[data-jump-domain]").forEach((btn) => {
    btn.addEventListener("click", () => setDomain(btn.dataset.jumpDomain || "all", "catalog"));
  });

  // Chart segmented toggles
  document.querySelectorAll("[data-groupby]").forEach((btn) => {
    btn.addEventListener("click", () => {
      document.querySelectorAll("[data-groupby]").forEach((b) => b.classList.remove("active"));
      btn.classList.add("active");
      state.groupBy = btn.dataset.groupby;
      state.isolatedSeries = null;
      loadWeeklyTrends();
    });
  });

  document.querySelectorAll("[data-charttype]").forEach((btn) => {
    btn.addEventListener("click", () => {
      document.querySelectorAll("[data-charttype]").forEach((b) => b.classList.remove("active"));
      btn.classList.add("active");
      state.chartType = btn.dataset.charttype;
      if (state.weeklyData) renderWeeklyTimelineSvg(state.weeklyData);
    });
  });

  document.querySelectorAll("[data-kwkind]").forEach((btn) => {
    btn.addEventListener("click", () => {
      document.querySelectorAll("[data-kwkind]").forEach((b) => b.classList.remove("active"));
      btn.classList.add("active");
      state.kwKind = btn.dataset.kwkind;
      loadKeywords();
    });
  });

  document.querySelectorAll("[data-termview]").forEach((btn) => {
    btn.addEventListener("click", () => {
      document.querySelectorAll("[data-termview]").forEach((b) => b.classList.remove("active"));
      btn.classList.add("active");
      state.termView = btn.dataset.termview;
      if (state.keywordsData) renderTermIndexViz(state.keywordsData);
    });
  });

  // Catalog search, filters & pagination jump
  const searchInput = $("catalogSearch");
  searchInput?.addEventListener("input", () => {
    state.query = searchInput.value.trim();
    $("clearSearchBtn").classList.toggle("hidden", !state.query);
    state.page = 1;
    clearTimeout(searchTimer);
    searchTimer = setTimeout(() => loadPapers(), 240);
  });

  $("clearSearchBtn")?.addEventListener("click", () => {
    applySearch("");
    searchInput?.focus();
  });

  $("categorySelect")?.addEventListener("change", (e) => {
    state.category = e.target.value;
    state.page = 1;
    loadPapers();
  });

  $("sortSelect")?.addEventListener("change", (e) => {
    state.sort = e.target.value;
    state.page = 1;
    loadPapers();
  });

  $("prevPageBtn")?.addEventListener("click", () => {
    if (state.page > 1) goToPage(state.page - 1);
  });

  $("nextPageBtn")?.addEventListener("click", () => {
    if (state.page < state.totalPages) goToPage(state.page + 1);
  });

  // Direct Pagination Jump Input Form
  $("pageJumpForm")?.addEventListener("submit", (e) => {
    e.preventDefault();
    const input = $("pageJumpInput");
    const wrap = input?.closest(".page-jump-input-wrap");
    const parsed = Number.parseInt(input?.value || "", 10);

    if (!Number.isInteger(parsed) || parsed < 1 || parsed > state.totalPages) {
      if (wrap) {
        wrap.classList.remove("is-invalid");
        void wrap.offsetWidth;
        wrap.classList.add("is-invalid");
      }
      showToast(t("pagination.invalidRange", { max: formatNumber(state.totalPages) }));
      input?.focus();
      return;
    }

    wrap?.classList.remove("is-invalid");
    if (parsed !== state.page) {
      goToPage(parsed);
      showToast(t("pagination.jumped", { page: formatNumber(parsed) }));
    }
  });

  // Reader Drawer controls
  $("closeReaderBtn")?.addEventListener("click", closeReader);
  $("readerBackdrop")?.addEventListener("click", closeReader);
  $("readerLangSelect")?.addEventListener("change", (e) => {
    if (state.activePaper) renderReaderLanguage(state.activePaper, e.target.value);
  });
  $("copyCiteBtn")?.addEventListener("click", () => {
    if (state.activePaper) copyCitation(state.activePaper);
  });

  // Exit-Intent Popup controls
  $("openDigestBtn")?.addEventListener("click", openExitModal);
  $("closeExitBtn")?.addEventListener("click", closeExitModal);
  $("exitStayBtn")?.addEventListener("click", closeExitModal);
  $("exitBackdrop")?.addEventListener("click", closeExitModal);
  $("exitPrimaryCta")?.addEventListener("click", (e) => {
    const topic = e.currentTarget.dataset.topic || state.overview?.top_topic?.keyword || "";
    closeExitModal();
    if (topic) applySearch(topic, true);
    else smoothScrollTo("#catalog", -88);
  });

  // Keyboard shortcuts
  window.addEventListener("keydown", (e) => {
    if (e.key === "Escape") {
      if (state.activePaper) closeReader();
      else if (state.exitOpen) closeExitModal();
      return;
    }
    if (e.key === "/" && !["INPUT", "TEXTAREA", "SELECT"].includes(document.activeElement?.tagName)) {
      e.preventDefault();
      focusCatalogSearch();
    }
  });

  // Debounced resize handler for horizontal scroll pin recalculation
  let resizeTimer = null;
  window.addEventListener(
    "resize",
    () => {
      clearTimeout(resizeTimer);
      resizeTimer = setTimeout(() => {
        setupHorizontalScroll();
        window.ScrollTrigger?.refresh();
      }, 220);
    },
    { passive: true }
  );
}

/* ==========================================================================
   12. Bootstrap
   ========================================================================== */
async function init() {
  syncStaticCopy();
  initSmoothScroll();
  initFieldCanvas();
  initScrollObservers();
  initExitIntent();
  wireEvents();

  try {
    await Promise.all([loadOverview(), loadSpotlightPapers()]);
    await refreshScopedViews();
  } catch (err) {
    showBanner(`${t("common.loadError")} ${err.message}`);
  }
}

document.addEventListener("DOMContentLoaded", init);
