# AgentAI — ArXiv RSS & Direct Data Architecture (`frontend/`)

Dokumen ini adalah panduan implementasi untuk mengubah sumber data UI/UX Next.js di `frontend/` agar langsung mengambil data dari **arXiv** (`rss.arxiv.org` & `export.arxiv.org/api/query`) berdasarkan daftar subkategori di [`src/lib/arxiv-categories.ts`](./src/lib/arxiv-categories.ts), tanpa bergantung pada dataset statis lama.

---

## 1. Ringkasan Perubahan per Bagian UI

| Bagian UI | Komponen | Status | Sumber Data Baru |
| :--- | :--- | :--- | :--- |
| **Hero Discipline Cards** (CS, Math, Statistics) | `HeroSection.tsx` | **Update** | Agregasi total item dari RSS feed (`rss.arxiv.org/rss/...`) per kategori/domain |
| **Recent Papers (Spotlight Reel)** | `SpotlightReel.tsx` | **Update** | Daftar paper terbaru langsung dari RSS feed arXiv |
| **How to Read the Index (`#observatory`)** | `PinnedObservatory.tsx` | **Takeout (Hapus)** | Dihapus dari `PremisDashboard.tsx` dan link navigasi (`FloatingNav.tsx`) |
| **Publication Timeline Graphic** | `TrendsSuite.tsx` | **Update** | Total publikasi tahunan **2021 – 2026** (per tahun) |
| **Paper Catalog & Instant Translation** | `CatalogSection.tsx` | **Update** | Daftar paper berdasarkan subkategori di `ARXIV_SUBCATEGORIES` (`arxiv-categories.ts`) + terjemahan `/api/translate` |
| **Footer** | `PremisDashboard.tsx` | **Biarkan dulu** | Tidak diubah pada tahap ini |

---

## 2. Catatan Teknis Sumber Data arXiv

1. **Host Resmi**: `https://rss.arxiv.org/rss/<kategori>` (bukan `arxiv.com`).
2. **Server-side Fetch (Wajib via Next.js Route Handler)**:
   - Browser tidak bisa fetch langsung ke `rss.arxiv.org` atau `export.arxiv.org` karena CORS.
   - Semua request ke arXiv wajib lewat Next.js Route Handler (`src/app/api/...`) dengan cache/revalidasi (`next: { revalidate: 900 }`) agar tidak terkena rate-limit arXiv.
3. **Kenapa Timeline 2021–2026 butuh `export.arxiv.org/api/query` (`opensearch:totalResults`)**:
   - `rss.arxiv.org` **hanya** menyediakan pengumuman harian terbaru (tidak menyimpan arsip tahunan 2021–2026).
   - Untuk menghitung total paper per tahun (`2021`, `2022`, `2023`, `2024`, `2025`, `2026`) per domain (`cs`, `math`, `stat`), gunakan endpoint Atom API arXiv dengan `max_results=0` dan filter `submittedDate:[YYYY01010000+TO+YYYY12312359]`, lalu baca tag `<opensearch:totalResults>`.
   - Dengan cara ini, data tahunan 2021–2026 tetap 100% live dari arXiv tanpa perlu menarik ribuan dokumen penuh.

---

## 2A. Target 3 Kategori & Subkategori (`arxiv-categories.ts`)

Kategori utama diubah menjadi **Computer Science (`cs`)**, **Mathematics (`math`)**, dan **Statistics (`stat`)**:

1. **Computer Science (`cs`)**:
   - `cs.AI` (Artificial Intelligence)
   - `cs.LG` (Machine Learning)
   - `cs.CL` (Computation and Language)
   - `cs.CV` (Computer Vision and Pattern Recognition)
   - `cs.CR` (Cryptography and Security)
   - `cs.RO` (Robotics)
   - `cs.SE` (Software Engineering)
   - `cs.DC` (Distributed, Parallel, and Cluster Computing)
2. **Mathematics (`math`)**:
   - `math.OC` (Optimization and Control)
   - `math.ST` (Statistics Theory)
   - `math.NA` (Numerical Analysis)
   - `math.PR` (Probability)
   - `math.CO` (Combinatorics)
   - `math.NT` (Number Theory)
   - `math.AG` (Algebraic Geometry)
   - `math.AP` (Analysis of PDEs)
3. **Statistics (`stat`)**:
   - `stat.ML` (Machine Learning)
   - `stat.ME` (Methodology)
   - `stat.TH` (Statistics Theory)
   - `stat.AP` (Applications)
   - `stat.CO` (Computation)
   - `stat.OT` (Other Statistics)

---

## 3. Rencana Endpoint Next.js (`frontend/src/app/api/`)

> **Catatan `next.config.ts`**: Saat ini `rewrites()` meneruskan `/api/:path*` ke FastAPI (`127.0.0.1:8000`). Di Next.js App Router, Route Handler lokal di `src/app/api/...` diprioritaskan lebih dulu sebelum `rewrites`, sehingga `/api/translate` tetap bisa dilayani FastAPI sementara endpoint arXiv ditangani Next.js.

### A. `GET /api/arxiv/rss` (`src/app/api/arxiv/rss/route.ts`)
- **Query params**:
  - `domain`: `all | cs | math | stat` (default `all`)
  - `category`: kode subkategori opsional dari `ARXIV_SUBCATEGORIES` (mis. `cs.AI`, `math.OC`, `stat.ML`)
- **Proses**:
  1. Ambil daftar kode kategori dari `getSubcategoriesByDomain(domain)` di `src/lib/arxiv-categories.ts` (atau `category` spesifik jika dipilih).
  2. Build URL via `buildArxivRssUrl(codes)` -> `https://rss.arxiv.org/rss/<code1>+<code2>+...`.
  3. Parse XML RSS 2.0 (`<item>`: `title`, `link`, `description`, `dc:creator`, `category`, `pubDate`, `guid`).
  4. Klasifikasikan domain menggunakan `classifyArxivDomain(primaryCategory)` (`cs.*` -> `cs`, `math.*` -> `math`, `stat.*` -> `stat`) dan map menjadi array `PaperItem[]`.
  5. Hitung agregasi total per domain (`cs`, `math`, `stat`) dan total per subkategori untuk mengisi **Hero Discipline Cards** & **Category Balance**.
- **Output JSON**:
  - `papers`: `PaperItem[]` (dipakai oleh `SpotlightReel` & `CatalogSection`)
  - `domainCounts`: `{ cs: number, math: number, stat: number, total: number }`
  - `categoryCounts`: `{ primary_category: string, domain: DomainKey, paper_count: number }[]`

### B. `GET /api/arxiv/yearly` (`src/app/api/arxiv/yearly/route.ts`)
- **Query params**:
  - `domain`: `all | cs | math | stat`
  - `startYear`: `2021` (default)
  - `endYear`: `2026` (default)
- **Proses**:
  1. Untuk setiap tahun `2021..2026` dan setiap domain (`cs`, `math`, `stat`), query `export.arxiv.org/api/query` dengan `search_query=(<domain_categories>)+AND+submittedDate:[YYYY01010000+TO+YYYY12312359]&max_results=0`.
  2. Ekstrak `<opensearch:totalResults>`.
  3. Cache hasil di server (`revalidate: 86400` untuk tahun lampau, `3600` untuk tahun berjalan) agar respons cepat dan ramah terhadap rate-limit arXiv.
- **Output JSON**:
  - Format kompatibel dengan `WeeklyTrendsResponse` / `YearlyTrendsResponse` (`years: ["2021", ..., "2026"]`, `series: [...]`) untuk `TrendsSuite.tsx`.

---

## 4. Rencana Perubahan Komponen UI (`frontend/src/components/`)

1. **`HeroSection.tsx`**:
   - Kartu `Computer Science`, `Mathematics`, dan `Statistics` menampilkan total paper yang diambil dan dijumlahkan dari `/api/arxiv/rss`.
   - Kartu summary gelap menampilkan total gabungan RSS hari ini + jumlah subkategori dari `ARXIV_SUBCATEGORIES`.
2. **`SpotlightReel.tsx`**:
   - Menampilkan *recent papers* langsung dari hasil `/api/arxiv/rss` (tetap mendukung buka di `ReaderDrawer`, KaTeX, dan terjemahan `EN ↔ ID`).
3. **`PinnedObservatory.tsx` (Takeout)**:
   - Hapus `<PinnedObservatory />` dari `PremisDashboard.tsx`.
   - Hapus item navigasi `Fields` (`#observatory`) dari `FloatingNav.tsx` dan array `SECTIONS`.
4. **`TrendsSuite.tsx`**:
   - Grafik **Publication Timeline** diubah sumbu X-nya menjadi **per tahun (`2021` – `2026`)** menggunakan data `/api/arxiv/yearly`.
   - Tooltip & label sumbu X menyesuaikan format tahun (`2021`, `2022`, ..., `2026`) bukan tanggal mingguan.
5. **`CatalogSection.tsx`**:
   - Dropdown subkategori diisi langsung dari `ARXIV_SUBCATEGORIES` (`src/lib/arxiv-categories.ts`) sesuai domain yang dipilih.
   - Daftar paper di feed diambil dari `/api/arxiv/rss` (filter client/server by `category`, `domain`, `query`, `sort`), lengkap dengan **Instant Translation** (`EN ↔ ID` via `/api/translate`) dan KaTeX.
6. **Footer (`PremisDashboard.tsx`)**:
   - Dibiarkan apa adanya untuk tahap ini.

---

## 5. Urutan Eksekusi (Checklist)

- [x] **Tahap 1B**: Update `frontend/src/lib/arxiv-categories.ts`, `types.ts`, dan `i18n.ts` dari `physics` ke `stat` (Statistics: `stat.ML`, `stat.ME`, `stat.TH`, `stat.AP`, `stat.CO`, `stat.OT`)
- [x] **Tahap 2**: Buat Route Handler `frontend/src/app/api/arxiv/rss/route.ts` (XML parser + domain/category aggregator)
- [x] **Tahap 3**: Buat Route Handler `frontend/src/app/api/arxiv/yearly/route.ts` (total tahunan 2021–2026 via `opensearch:totalResults`)
- [x] **Tahap 4**: Takeout `PinnedObservatory` dari `PremisDashboard.tsx` & `FloatingNav.tsx`
- [x] **Tahap 5**: Sambungkan `HeroSection`, `SpotlightReel`, `TrendsSuite` (2021–2026), dan `CatalogSection` (berbasis `ARXIV_SUBCATEGORIES`)
- [ ] **Tahap 6**: Verifikasi `npx tsc --noEmit`, `npm run lint`, `npm run build`, dan cek live di `http://localhost:3000`
