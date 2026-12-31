-- =========================================================
-- VALÚ ERP - Gestión de clientes
-- Optimización de búsqueda y consulta paginada
-- =========================================================

CREATE EXTENSION IF NOT EXISTS pg_trgm WITH SCHEMA extensions;

-- Búsqueda por nombre, apellidos, correo, teléfono y documento.
CREATE INDEX IF NOT EXISTS customers_first_name_trgm_idx
ON public.customers
USING gin (first_name extensions.gin_trgm_ops);

CREATE INDEX IF NOT EXISTS customers_last_name_trgm_idx
ON public.customers
USING gin (last_name extensions.gin_trgm_ops);

CREATE INDEX IF NOT EXISTS customers_email_trgm_idx
ON public.customers
USING gin (email extensions.gin_trgm_ops)
WHERE email IS NOT NULL;

CREATE INDEX IF NOT EXISTS customers_phone_trgm_idx
ON public.customers
USING gin (phone extensions.gin_trgm_ops)
WHERE phone IS NOT NULL;

CREATE INDEX IF NOT EXISTS customers_document_number_trgm_idx
ON public.customers
USING gin (document_number extensions.gin_trgm_ops)
WHERE document_number IS NOT NULL;

CREATE INDEX IF NOT EXISTS customers_created_at_idx
ON public.customers (created_at DESC);

CREATE INDEX IF NOT EXISTS customers_active_created_idx
ON public.customers (is_active, created_at DESC);

-- ---------------------------------------------------------
-- Consulta paginada con búsqueda global.
-- SECURITY INVOKER conserva las políticas RLS del usuario.
-- ---------------------------------------------------------

CREATE OR REPLACE FUNCTION public.list_customers(
  p_query text DEFAULT NULL,
  p_status text DEFAULT 'all',
  p_sort text DEFAULT 'newest',
  p_page integer DEFAULT 1,
  p_page_size integer DEFAULT 20
)
RETURNS jsonb
LANGUAGE plpgsql
STABLE
SECURITY INVOKER
SET search_path = ''
AS $$
DECLARE
  v_query text := nullif(trim(p_query), '');
  v_page integer := greatest(coalesce(p_page, 1), 1);
  v_page_size integer := least(
    greatest(coalesce(p_page_size, 20), 1),
    100
  );
  v_total bigint;
  v_data jsonb;
BEGIN
  IF p_status NOT IN ('all', 'active', 'inactive') THEN
    RAISE EXCEPTION 'Estado de cliente inválido.';
  END IF;

  IF p_sort NOT IN ('newest', 'oldest', 'name') THEN
    RAISE EXCEPTION 'Ordenamiento inválido.';
  END IF;

  IF length(coalesce(v_query, '')) > 100 THEN
    RAISE EXCEPTION 'La búsqueda supera el límite permitido.';
  END IF;

  WITH filtered AS MATERIALIZED (
    SELECT
      c.id,
      c.first_name,
      c.last_name,
      c.document_type,
      c.document_number,
      c.email,
      c.phone,
      c.birth_date,
      c.notes,
      c.is_active,
      c.created_at,
      c.updated_at
    FROM public.customers AS c
    WHERE
      (
        v_query IS NULL
        OR c.first_name ILIKE '%' || v_query || '%'
        OR c.last_name ILIKE '%' || v_query || '%'
        OR (c.first_name || ' ' || c.last_name)
          ILIKE '%' || v_query || '%'
        OR c.email ILIKE '%' || v_query || '%'
        OR c.phone ILIKE '%' || v_query || '%'
        OR c.document_number ILIKE '%' || v_query || '%'
      )
      AND (
        p_status = 'all'
        OR (p_status = 'active' AND c.is_active)
        OR (p_status = 'inactive' AND NOT c.is_active)
      )
  ),
  page_rows AS (
    SELECT *
    FROM filtered
    ORDER BY
      CASE WHEN p_sort = 'name'
        THEN lower(last_name || ' ' || first_name)
      END ASC NULLS LAST,
      CASE WHEN p_sort = 'oldest'
        THEN created_at
      END ASC NULLS LAST,
      CASE WHEN p_sort = 'newest'
        THEN created_at
      END DESC NULLS LAST,
      id
    LIMIT v_page_size
    OFFSET (v_page - 1) * v_page_size
  )
  SELECT
    coalesce(
      (SELECT jsonb_agg(to_jsonb(pr)) FROM page_rows AS pr),
      '[]'::jsonb
    ),
    (SELECT count(*) FROM filtered)
  INTO v_data, v_total;

  RETURN jsonb_build_object(
    'data', v_data,
    'page', v_page,
    'pageSize', v_page_size,
    'totalCount', v_total,
    'hasMore', v_total > v_page * v_page_size
  );
END;
$$;

REVOKE ALL ON FUNCTION public.list_customers(text, text, text, integer, integer)
FROM PUBLIC, anon;

GRANT EXECUTE ON FUNCTION public.list_customers(text, text, text, integer, integer)
TO authenticated;