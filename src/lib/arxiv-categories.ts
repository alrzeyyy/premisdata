import type { DomainKey } from "./types";

export interface ArxivSubcategory {
  code: string;
  domain: DomainKey;
  nameEn: string;
  nameId: string;
}

export const ARXIV_RSS_BASE = "https://rss.arxiv.org/rss";

/**
 * Hardcoded arXiv subcategories across the 3 core pillars:
 * Computer Science (cs), Mathematics (math), and Statistics (stat).
 */
export const ARXIV_SUBCATEGORIES: readonly ArxivSubcategory[] = [
  // Computer Science
  { code: "cs.AI", domain: "cs", nameEn: "Artificial Intelligence", nameId: "Kecerdasan Buatan" },
  { code: "cs.LG", domain: "cs", nameEn: "Machine Learning", nameId: "Pembelajaran Mesin" },
  { code: "cs.CL", domain: "cs", nameEn: "Computation and Language", nameId: "Komputasi & Bahasa" },
  { code: "cs.CV", domain: "cs", nameEn: "Computer Vision", nameId: "Visi Komputer" },
  { code: "cs.CR", domain: "cs", nameEn: "Cryptography and Security", nameId: "Kriptografi & Keamanan" },
  { code: "cs.RO", domain: "cs", nameEn: "Robotics", nameId: "Robotika" },
  { code: "cs.SE", domain: "cs", nameEn: "Software Engineering", nameId: "Rekayasa Perangkat Lunak" },
  { code: "cs.DC", domain: "cs", nameEn: "Distributed Computing", nameId: "Komputasi Terdistribusi" },

  // Mathematics
  { code: "math.OC", domain: "math", nameEn: "Optimization and Control", nameId: "Optimasi & Kontrol" },
  { code: "math.ST", domain: "math", nameEn: "Statistics Theory", nameId: "Teori Statistika" },
  { code: "math.NA", domain: "math", nameEn: "Numerical Analysis", nameId: "Analisis Numerik" },
  { code: "math.PR", domain: "math", nameEn: "Probability", nameId: "Probabilitas" },
  { code: "math.CO", domain: "math", nameEn: "Combinatorics", nameId: "Kombinatorika" },
  { code: "math.NT", domain: "math", nameEn: "Number Theory", nameId: "Teori Bilangan" },
  { code: "math.AG", domain: "math", nameEn: "Algebraic Geometry", nameId: "Geometri Aljabar" },
  { code: "math.AP", domain: "math", nameEn: "Analysis of PDEs", nameId: "Analisis Persamaan Diferensial" },

  // Statistics
  { code: "stat.ML", domain: "stat", nameEn: "Machine Learning", nameId: "Pembelajaran Mesin (Stat)" },
  { code: "stat.ME", domain: "stat", nameEn: "Methodology", nameId: "Metodologi Statistika" },
  { code: "stat.TH", domain: "stat", nameEn: "Statistics Theory", nameId: "Teori Statistika (Stat)" },
  { code: "stat.AP", domain: "stat", nameEn: "Applications", nameId: "Aplikasi Statistika" },
  { code: "stat.CO", domain: "stat", nameEn: "Computation", nameId: "Komputasi Statistika" },
  { code: "stat.OT", domain: "stat", nameEn: "Other Statistics", nameId: "Statistika Lainnya" },
] as const;

export function getSubcategoriesByDomain(domain: DomainKey | "all"): ArxivSubcategory[] {
  if (domain === "all") return [...ARXIV_SUBCATEGORIES];
  return ARXIV_SUBCATEGORIES.filter((c) => c.domain === domain);
}

export function buildArxivRssUrl(categories: string | string[]): string {
  const list = (Array.isArray(categories) ? categories : [categories])
    .map((c) => c.trim())
    .filter(Boolean);
  if (!list.length) {
    return `${ARXIV_RSS_BASE}/${ARXIV_SUBCATEGORIES.map((c) => c.code).join("+")}`;
  }
  return `${ARXIV_RSS_BASE}/${list.join("+")}`;
}

export function classifyArxivDomain(primaryCategory?: string | null): DomainKey | null {
  if (!primaryCategory) return null;
  const cat = primaryCategory.trim();
  if (cat.startsWith("cs.") || cat === "cs") return "cs";
  if (cat.startsWith("math.") || cat === "math") return "math";
  if (cat.startsWith("stat.") || cat === "stat") return "stat";
  return null;
}
