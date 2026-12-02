import { NextRequest, NextResponse } from "next/server";
import type { LanguageCode } from "@/lib/types";

const SUPPORTED_LANGUAGES: Record<LanguageCode, { rtl: boolean }> = {
  en: { rtl: false },
  id: { rtl: false },
  ja: { rtl: false },
  "zh-CN": { rtl: false },
  ko: { rtl: false },
  ar: { rtl: true },
  de: { rtl: false },
  fr: { rtl: false },
  es: { rtl: false },
  ru: { rtl: false },
};

const MATH_RE = /\$\$[\s\S]+?\$\$|\\\[[\s\S]+?\\\]|\\\([\s\S]+?\\\)|\$[^$\n]+?\$/g;

function protectMath(text: string): { masked: string; tokens: string[] } {
  const tokens: string[] = [];
  const masked = text.replace(MATH_RE, (match) => {
    const idx = tokens.length;
    tokens.push(match);
    return `[[M${idx}]]`;
  });
  return { masked, tokens };
}

function restoreMath(text: string, tokens: string[]): string {
  return text.replace(/\[\[\s*M(\d+)\s*\]\]/gi, (full, idxStr) => {
    const idx = Number.parseInt(idxStr, 10);
    return tokens[idx] ?? full;
  });
}

async function translateText(text: string, targetLang: LanguageCode): Promise<string> {
  if (!text.trim() || targetLang === "en") return text;

  const { masked, tokens } = protectMath(text);
  const url = `https://translate.googleapis.com/translate_a/single?client=gtx&sl=en&tl=${encodeURIComponent(
    targetLang
  )}&dt=t&q=${encodeURIComponent(masked)}`;

  const res = await fetch(url, {
    headers: {
      "User-Agent": "PREMISDATA-ArXivRadar/1.0",
    },
    cache: "no-store",
  });

  if (!res.ok) {
    throw new Error(`Translation upstream returned HTTP ${res.status}`);
  }

  const data = (await res.json()) as [Array<[string, ...unknown[]]>?, ...unknown[]];
  const segments = Array.isArray(data?.[0]) ? data[0] : [];
  const joined = segments.map((seg) => (typeof seg?.[0] === "string" ? seg[0] : "")).join("");
  return restoreMath(joined || masked, tokens);
}

export async function POST(request: NextRequest) {
  try {
    const body = (await request.json().catch(() => null)) as {
      title?: string;
      abstract?: string;
      target_lang?: string;
    } | null;

    const targetLang = body?.target_lang as LanguageCode | undefined;
    if (!targetLang || !(targetLang in SUPPORTED_LANGUAGES)) {
      return NextResponse.json(
        { error: { code: "INVALID_LANGUAGE", message: "Unsupported target language." } },
        { status: 400 }
      );
    }

    const title = String(body?.title ?? "").slice(0, 600);
    const abstract = String(body?.abstract ?? "").slice(0, 5000);
    if (!abstract.trim()) {
      return NextResponse.json(
        { error: { code: "INVALID_INPUT", message: "Abstract is required." } },
        { status: 400 }
      );
    }

    if (targetLang === "en") {
      return NextResponse.json({ title, abstract, target_lang: "en", rtl: false });
    }

    const [trTitle, trAbstract] = await Promise.all([
      title ? translateText(title, targetLang) : Promise.resolve(""),
      translateText(abstract, targetLang),
    ]);

    return NextResponse.json({
      title: trTitle,
      abstract: trAbstract,
      target_lang: targetLang,
      rtl: SUPPORTED_LANGUAGES[targetLang].rtl,
    });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Translation failed";
    return NextResponse.json(
      { error: { code: "TRANSLATE_ERROR", message } },
      { status: 502 }
    );
  }
}
