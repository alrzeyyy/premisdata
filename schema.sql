-- PREMISDATA (ArXiv Research Radar) — Supabase PostgreSQL Schema
-- Domains strictly restricted to: cs (Ilmu Komputer/AI), math (Matematika), physics (Fisika)

SET lock_timeout = '5s';
SET statement_timeout = '30s';

-- 1. Primary document store for ArXiv papers with weighted Full-Text Search
CREATE TABLE IF NOT EXISTS public.papers (
    arxiv_id TEXT PRIMARY KEY,
    title TEXT NOT NULL,
    abstract TEXT NOT NULL,
    clean_text TEXT NOT NULL,
    domain TEXT NOT NULL CHECK (domain IN ('cs', 'math', 'physics')),
    primary_category TEXT NOT NULL,
    categories TEXT[] NOT NULL DEFAULT '{}',
    authors TEXT[] NOT NULL DEFAULT '{}',
    published_at TIMESTAMPTZ NOT NULL,
    published_week DATE NOT NULL,
    pdf_url TEXT NOT NULL,
    abs_url TEXT NOT NULL,
    ingested_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    search_vector TSVECTOR GENERATED ALWAYS AS (
        setweight(to_tsvector('english', coalesce(title, '')), 'A') ||
        setweight(to_tsvector('english', coalesce(abstract, '')), 'B')
    ) STORED
);

CREATE INDEX IF NOT EXISTS idx_papers_search_gin
    ON public.papers USING GIN (search_vector);

CREATE INDEX IF NOT EXISTS idx_papers_published_desc
    ON public.papers (published_at DESC);

CREATE INDEX IF NOT EXISTS idx_papers_domain_published_desc
    ON public.papers (domain, published_at DESC);

CREATE INDEX IF NOT EXISTS idx_papers_category_published_desc
    ON public.papers (primary_category, published_at DESC);

-- 2. Weekly publication volume aggregated by PySpark
CREATE TABLE IF NOT EXISTS public.trend_weekly (
    week_start DATE NOT NULL,
    domain TEXT NOT NULL CHECK (domain IN ('cs', 'math', 'physics')),
    primary_category TEXT NOT NULL,
    paper_count INTEGER NOT NULL CHECK (paper_count >= 0),
    PRIMARY KEY (week_start, primary_category)
);

CREATE INDEX IF NOT EXISTS idx_trend_weekly_domain_week
    ON public.trend_weekly (domain, week_start);

-- 3. Research keyword & technology term frequencies extracted by PySpark
CREATE TABLE IF NOT EXISTS public.keyword_trends (
    keyword TEXT NOT NULL,
    domain TEXT NOT NULL CHECK (domain IN ('cs', 'math', 'physics')),
    kind TEXT NOT NULL CHECK (kind IN ('tracked', 'discovered')),
    doc_freq INTEGER NOT NULL CHECK (doc_freq >= 0),
    mention_count INTEGER NOT NULL CHECK (mention_count >= 0),
    PRIMARY KEY (keyword, domain, kind)
);

CREATE INDEX IF NOT EXISTS idx_keyword_trends_lookup
    ON public.keyword_trends (kind, domain, doc_freq DESC);

-- 4. Top active authors aggregated by PySpark
CREATE TABLE IF NOT EXISTS public.author_stats (
    author_name TEXT NOT NULL,
    primary_domain TEXT NOT NULL CHECK (primary_domain IN ('cs', 'math', 'physics')),
    paper_count INTEGER NOT NULL CHECK (paper_count >= 0),
    latest_published TIMESTAMPTZ NOT NULL,
    PRIMARY KEY (author_name, primary_domain)
);

CREATE INDEX IF NOT EXISTS idx_author_stats_domain_count
    ON public.author_stats (primary_domain, paper_count DESC);

-- 5. Pipeline execution telemetry (supports 4V Big Data presentation metrics)
CREATE TABLE IF NOT EXISTS public.pipeline_runs (
    id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    started_at TIMESTAMPTZ NOT NULL,
    finished_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    total_papers INTEGER NOT NULL CHECK (total_papers >= 0),
    cs_count INTEGER NOT NULL DEFAULT 0,
    math_count INTEGER NOT NULL DEFAULT 0,
    physics_count INTEGER NOT NULL DEFAULT 0,
    spark_duration_sec DOUBLE PRECISION NOT NULL DEFAULT 0
);

-- Security: Enable RLS on all public tables (server-side FastAPI/ETL uses postgres role via DATABASE_URL)
ALTER TABLE public.papers ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.trend_weekly ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.keyword_trends ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.author_stats ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.pipeline_runs ENABLE ROW LEVEL SECURITY;

-- Read-only RLS policies for public ArXiv scientific metadata (writes remain locked to postgres/service_role)
CREATE POLICY "public_read_papers" ON public.papers FOR SELECT TO anon, authenticated USING (true);
CREATE POLICY "public_read_trend_weekly" ON public.trend_weekly FOR SELECT TO anon, authenticated USING (true);
CREATE POLICY "public_read_keyword_trends" ON public.keyword_trends FOR SELECT TO anon, authenticated USING (true);
CREATE POLICY "public_read_author_stats" ON public.author_stats FOR SELECT TO anon, authenticated USING (true);
CREATE POLICY "public_read_pipeline_runs" ON public.pipeline_runs FOR SELECT TO anon, authenticated USING (true);

-- PostgreSQL RPC functions consumed by FastAPI via Supabase HTTPS PostgREST
CREATE OR REPLACE FUNCTION public.premis_overview()
RETURNS JSONB
LANGUAGE plpgsql
STABLE
SET search_path = public, pg_temp
AS $$
DECLARE
    v_total INTEGER;
    v_categories INTEGER;
    v_start TIMESTAMPTZ;
    v_end TIMESTAMPTZ;
    v_domains JSONB;
    v_top_topic JSONB;
    v_last_run JSONB;
BEGIN
    SELECT COUNT(*)::int, COUNT(DISTINCT primary_category)::int, MIN(published_at), MAX(published_at)
    INTO v_total, v_categories, v_start, v_end
    FROM public.papers;

    SELECT jsonb_agg(
        jsonb_build_object(
            'key', d.key,
            'label', d.label,
            'color', d.color,
            'count', COALESCE(c.cnt, 0),
            'share_pct', CASE WHEN v_total > 0 THEN ROUND((COALESCE(c.cnt, 0)::numeric / v_total) * 100, 1) ELSE 0.0 END
        )
        ORDER BY d.ord
    )
    INTO v_domains
    FROM (
        VALUES
            (1, 'cs', 'Ilmu Komputer / AI', '#2563eb'),
            (2, 'math', 'Matematika', '#b45309'),
            (3, 'physics', 'Fisika', '#0f766e')
    ) AS d(ord, key, label, color)
    LEFT JOIN (SELECT domain, COUNT(*)::int AS cnt FROM public.papers GROUP BY domain) c ON c.domain = d.key;

    SELECT jsonb_build_object('keyword', keyword, 'doc_freq', SUM(doc_freq)::int, 'mention_count', SUM(mention_count)::int)
    INTO v_top_topic
    FROM public.keyword_trends
    WHERE kind = 'tracked'
    GROUP BY keyword
    ORDER BY SUM(doc_freq) DESC, SUM(mention_count) DESC
    LIMIT 1;

    SELECT jsonb_build_object(
        'started_at', started_at, 'finished_at', finished_at, 'total_papers', total_papers,
        'cs_count', cs_count, 'math_count', math_count, 'physics_count', physics_count,
        'spark_duration_sec', spark_duration_sec
    )
    INTO v_last_run
    FROM public.pipeline_runs
    ORDER BY id DESC
    LIMIT 1;

    RETURN jsonb_build_object(
        'total_papers', COALESCE(v_total, 0),
        'total_categories', COALESCE(v_categories, 0),
        'domains', COALESCE(v_domains, '[]'::jsonb),
        'top_topic', v_top_topic,
        'date_range_start', v_start,
        'date_range_end', v_end,
        'last_run', v_last_run
    );
END;
$$;

CREATE OR REPLACE FUNCTION public.premis_categories(p_domain TEXT DEFAULT 'all')
RETURNS TABLE (primary_category TEXT, domain TEXT, paper_count INTEGER)
LANGUAGE sql
STABLE
SET search_path = public, pg_temp
AS $$
    SELECT p.primary_category, p.domain, COUNT(*)::int AS paper_count
    FROM public.papers p
    WHERE p_domain = 'all' OR p.domain = p_domain
    GROUP BY p.primary_category, p.domain
    ORDER BY paper_count DESC, p.primary_category ASC;
$$;

CREATE OR REPLACE FUNCTION public.premis_keywords(
    p_domain TEXT DEFAULT 'all',
    p_kind TEXT DEFAULT 'tracked',
    p_limit INTEGER DEFAULT 14
)
RETURNS TABLE (keyword TEXT, domain TEXT, kind TEXT, doc_freq INTEGER, mention_count INTEGER)
LANGUAGE sql
STABLE
SET search_path = public, pg_temp
AS $$
    SELECT
        k.keyword,
        CASE WHEN p_domain = 'all' THEN 'all' ELSE k.domain END AS domain,
        k.kind,
        SUM(k.doc_freq)::int AS doc_freq,
        SUM(k.mention_count)::int AS mention_count
    FROM public.keyword_trends k
    WHERE k.kind = p_kind
      AND (p_domain = 'all' OR k.domain = p_domain)
    GROUP BY k.keyword, CASE WHEN p_domain = 'all' THEN 'all' ELSE k.domain END, k.kind
    ORDER BY SUM(k.doc_freq) DESC, SUM(k.mention_count) DESC, k.keyword ASC
    LIMIT GREATEST(1, LEAST(p_limit, 50));
$$;

CREATE OR REPLACE FUNCTION public.premis_search_papers(
    p_q TEXT DEFAULT '',
    p_domain TEXT DEFAULT 'all',
    p_category TEXT DEFAULT '',
    p_sort TEXT DEFAULT 'relevance',
    p_page INTEGER DEFAULT 1,
    p_limit INTEGER DEFAULT 15
)
RETURNS JSONB
LANGUAGE plpgsql
STABLE
SET search_path = public, pg_temp
AS $$
DECLARE
    v_q TEXT := btrim(COALESCE(p_q, ''));
    v_cat TEXT := btrim(COALESCE(p_category, ''));
    v_limit INTEGER := GREATEST(1, LEAST(COALESCE(p_limit, 15), 50));
    v_page INTEGER := GREATEST(1, COALESCE(p_page, 1));
    v_offset INTEGER := (v_page - 1) * v_limit;
    v_total INTEGER := 0;
    v_mode TEXT := 'browse';
    v_rows JSONB := '[]'::jsonb;
    v_tsq TSQUERY;
BEGIN
    IF v_q = '' THEN
        SELECT COUNT(*)::int INTO v_total
        FROM public.papers p
        WHERE (p_domain = 'all' OR p.domain = p_domain)
          AND (v_cat = '' OR p.primary_category = v_cat);

        SELECT COALESCE(jsonb_agg(row_to_json(t)::jsonb), '[]'::jsonb) INTO v_rows
        FROM (
            SELECT
                p.arxiv_id, p.title, p.abstract,
                CASE WHEN length(p.abstract) > 280 THEN left(p.abstract, 280) || '...' ELSE p.abstract END AS snippet,
                p.domain, p.primary_category, p.categories, p.authors,
                p.published_at, p.pdf_url, p.abs_url,
                NULL::double precision AS rank
            FROM public.papers p
            WHERE (p_domain = 'all' OR p.domain = p_domain)
              AND (v_cat = '' OR p.primary_category = v_cat)
            ORDER BY p.published_at DESC, p.arxiv_id DESC
            LIMIT v_limit OFFSET v_offset
        ) t;
    ELSE
        v_tsq := websearch_to_tsquery('english', v_q);
        SELECT COUNT(*)::int INTO v_total
        FROM public.papers p
        WHERE p.search_vector @@ v_tsq
          AND (p_domain = 'all' OR p.domain = p_domain)
          AND (v_cat = '' OR p.primary_category = v_cat);

        IF v_total > 0 THEN
            v_mode := 'fts';
            SELECT COALESCE(jsonb_agg(row_to_json(t)::jsonb), '[]'::jsonb) INTO v_rows
            FROM (
                SELECT
                    p.arxiv_id, p.title, p.abstract,
                    ts_headline('english', p.abstract, v_tsq, 'StartSel=[[H]], StopSel=[[/H]], MaxWords=42, MinWords=18, ShortWord=2') AS snippet,
                    p.domain, p.primary_category, p.categories, p.authors,
                    p.published_at, p.pdf_url, p.abs_url,
                    ts_rank_cd(p.search_vector, v_tsq)::double precision AS rank
                FROM public.papers p
                WHERE p.search_vector @@ v_tsq
                  AND (p_domain = 'all' OR p.domain = p_domain)
                  AND (v_cat = '' OR p.primary_category = v_cat)
                ORDER BY
                    CASE WHEN p_sort = 'relevance' THEN ts_rank_cd(p.search_vector, v_tsq) ELSE 0 END DESC,
                    p.published_at DESC,
                    p.arxiv_id DESC
                LIMIT v_limit OFFSET v_offset
            ) t;
        ELSE
            v_mode := 'fallback_ilike';
            SELECT COUNT(*)::int INTO v_total
            FROM public.papers p
            WHERE (p_domain = 'all' OR p.domain = p_domain)
              AND (v_cat = '' OR p.primary_category = v_cat)
              AND (
                  p.title ILIKE '%' || v_q || '%' OR p.abstract ILIKE '%' || v_q || '%'
                  OR p.arxiv_id ILIKE '%' || v_q || '%' OR p.primary_category ILIKE '%' || v_q || '%'
                  OR array_to_string(p.authors, ' ') ILIKE '%' || v_q || '%'
              );

            SELECT COALESCE(jsonb_agg(row_to_json(t)::jsonb), '[]'::jsonb) INTO v_rows
            FROM (
                SELECT
                    p.arxiv_id, p.title, p.abstract,
                    CASE WHEN length(p.abstract) > 280 THEN left(p.abstract, 280) || '...' ELSE p.abstract END AS snippet,
                    p.domain, p.primary_category, p.categories, p.authors,
                    p.published_at, p.pdf_url, p.abs_url,
                    NULL::double precision AS rank
                FROM public.papers p
                WHERE (p_domain = 'all' OR p.domain = p_domain)
                  AND (v_cat = '' OR p.primary_category = v_cat)
                  AND (
                      p.title ILIKE '%' || v_q || '%' OR p.abstract ILIKE '%' || v_q || '%'
                      OR p.arxiv_id ILIKE '%' || v_q || '%' OR p.primary_category ILIKE '%' || v_q || '%'
                      OR array_to_string(p.authors, ' ') ILIKE '%' || v_q || '%'
                  )
                ORDER BY p.published_at DESC, p.arxiv_id DESC
                LIMIT v_limit OFFSET v_offset
            ) t;
        END IF;
    END IF;

    RETURN jsonb_build_object('query', v_q, 'search_mode', v_mode, 'total', v_total, 'data', v_rows);
END;
$$;

GRANT EXECUTE ON FUNCTION public.premis_overview() TO anon, authenticated;
GRANT EXECUTE ON FUNCTION public.premis_categories(TEXT) TO anon, authenticated;
GRANT EXECUTE ON FUNCTION public.premis_keywords(TEXT, TEXT, INTEGER) TO anon, authenticated;
GRANT EXECUTE ON FUNCTION public.premis_search_papers(TEXT, TEXT, TEXT, TEXT, INTEGER, INTEGER) TO anon, authenticated;
