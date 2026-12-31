/**
 * El correo se mantiene sincronizado con Auth incluso si cambia posteriormente.
 * La búsqueda puede utilizar índices trigram para nombre, correo y teléfono.
 * Los listados se filtran y paginan en PostgreSQL.
 * La asignación, retirada y edición generan auditoría en la misma transacción.
 * No se puede retirar el último rol de administrador activo.
 * No se puede desactivar al último administrador activo.
 * El rol ADMIN no puede perder profiles.manage ni profiles.read.
 */

-- =========================================================
-- VALÚ ERP - Cierre del control de usuarios y permisos
-- =========================================================

CREATE EXTENSION IF NOT EXISTS pg_trgm WITH SCHEMA extensions;

-- ---------------------------------------------------------
-- 1. Correo sincronizado con Supabase Auth
-- ---------------------------------------------------------

ALTER TABLE public.profiles
ADD COLUMN IF NOT EXISTS email text;

UPDATE public.profiles AS p
SET email = lower(trim(u.email))
FROM auth.users AS u
WHERE u.id = p.id
  AND p.email IS DISTINCT FROM lower(trim(u.email));

CREATE UNIQUE INDEX IF NOT EXISTS profiles_email_lower_uidx
ON public.profiles (lower(email))
WHERE email IS NOT NULL;

CREATE INDEX IF NOT EXISTS profiles_email_trgm_idx
ON public.profiles USING gin (email extensions.gin_trgm_ops);

CREATE INDEX IF NOT EXISTS profiles_full_name_trgm_idx
ON public.profiles USING gin (full_name extensions.gin_trgm_ops);

CREATE INDEX IF NOT EXISTS profiles_phone_trgm_idx
ON public.profiles USING gin (phone extensions.gin_trgm_ops);

-- ---------------------------------------------------------
-- 2. Sincronización Auth -> profiles
-- ---------------------------------------------------------

CREATE OR REPLACE FUNCTION private.handle_new_user()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $$
DECLARE
  v_full_name text;
BEGIN
  v_full_name := nullif(
    trim(
      coalesce(
        new.raw_user_meta_data ->> 'full_name',
        new.raw_user_meta_data ->> 'name',
        ''
      )
    ),
    ''
  );

  INSERT INTO public.profiles (
    id,
    email,
    full_name
  )
  VALUES (
    new.id,
    lower(nullif(trim(new.email), '')),
    v_full_name
  )
  ON CONFLICT (id)
  DO UPDATE SET
    email = excluded.email,
    full_name = coalesce(
      excluded.full_name,
      public.profiles.full_name
    );

  RETURN new;
END;
$$;

DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;

DROP TRIGGER IF EXISTS on_auth_user_sync ON auth.users;

CREATE TRIGGER on_auth_user_sync
AFTER INSERT OR UPDATE OF email, raw_user_meta_data
ON auth.users
FOR EACH ROW
EXECUTE FUNCTION private.handle_new_user();

-- ---------------------------------------------------------
-- 3. Consulta paginada y búsqueda global
-- ---------------------------------------------------------

CREATE OR REPLACE FUNCTION public.admin_list_users(
  p_query text DEFAULT NULL,
  p_status text DEFAULT 'all',
  p_role_id uuid DEFAULT NULL,
  p_sort text DEFAULT 'newest',
  p_page integer DEFAULT 1,
  p_page_size integer DEFAULT 20
)
RETURNS jsonb
LANGUAGE plpgsql
STABLE
SECURITY DEFINER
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
  IF auth.uid() IS NULL
     OR NOT private.has_permission('profiles.read') THEN
    RAISE EXCEPTION 'No autorizado.'
      USING ERRCODE = '42501';
  END IF;

  IF p_status NOT IN ('all', 'active', 'inactive') THEN
    RAISE EXCEPTION 'Estado inválido.';
  END IF;

  IF p_sort NOT IN ('newest', 'oldest', 'name') THEN
    RAISE EXCEPTION 'Ordenamiento inválido.';
  END IF;

  WITH filtered AS MATERIALIZED (
    SELECT
      p.id,
      p.email,
      p.full_name,
      p.phone,
      p.is_active,
      p.created_at
    FROM public.profiles AS p
    WHERE
      (
        v_query IS NULL
        OR p.email ILIKE '%' || v_query || '%'
        OR p.full_name ILIKE '%' || v_query || '%'
        OR p.phone ILIKE '%' || v_query || '%'
      )
      AND (
        p_status = 'all'
        OR (p_status = 'active' AND p.is_active)
        OR (p_status = 'inactive' AND NOT p.is_active)
      )
      AND (
        p_role_id IS NULL
        OR EXISTS (
          SELECT 1
          FROM public.user_roles AS ur
          WHERE ur.user_id = p.id
            AND ur.role_id = p_role_id
        )
      )
  ),
  page_rows AS (
    SELECT
      f.*,
      coalesce(
        (
          SELECT jsonb_agg(
            jsonb_build_object(
              'id', r.id,
              'name', r.name,
              'code', r.code
            )
            ORDER BY r.name
          )
          FROM public.user_roles AS ur
          JOIN public.roles AS r
            ON r.id = ur.role_id
          WHERE ur.user_id = f.id
        ),
        '[]'::jsonb
      ) AS roles
    FROM filtered AS f
    ORDER BY
      CASE WHEN p_sort = 'name'
        THEN lower(f.full_name)
      END ASC NULLS LAST,
      CASE WHEN p_sort = 'oldest'
        THEN f.created_at
      END ASC NULLS LAST,
      CASE WHEN p_sort = 'newest'
        THEN f.created_at
      END DESC NULLS LAST,
      f.id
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

-- ---------------------------------------------------------
-- 4. Actualizar datos básicos del perfil
-- ---------------------------------------------------------

CREATE OR REPLACE FUNCTION public.admin_update_user_profile(
  p_user_id uuid,
  p_full_name text,
  p_phone text DEFAULT NULL
)
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $$
DECLARE
  v_actor uuid := auth.uid();
  v_name text := trim(coalesce(p_full_name, ''));
  v_phone text := nullif(trim(coalesce(p_phone, '')), '');
BEGIN
  IF v_actor IS NULL
     OR NOT private.has_permission('profiles.manage') THEN
    RAISE EXCEPTION 'No autorizado.'
      USING ERRCODE = '42501';
  END IF;

  IF length(v_name) < 2 OR length(v_name) > 120 THEN
    RAISE EXCEPTION 'El nombre debe tener entre 2 y 120 caracteres.';
  END IF;

  IF v_phone IS NOT NULL AND length(v_phone) > 30 THEN
    RAISE EXCEPTION 'El teléfono supera el límite permitido.';
  END IF;

  UPDATE public.profiles
  SET
    full_name = v_name,
    phone = v_phone
  WHERE id = p_user_id;

  IF NOT FOUND THEN
    RAISE EXCEPTION 'El usuario no existe.';
  END IF;

  INSERT INTO public.security_events (
    user_id,
    event_type,
    severity,
    details
  )
  VALUES (
    v_actor,
    'USER_PROFILE_UPDATED',
    'INFO',
    jsonb_build_object('target_user_id', p_user_id)
  );
END;
$$;

-- ---------------------------------------------------------
-- 5. Asignar roles
-- ---------------------------------------------------------

CREATE OR REPLACE FUNCTION public.admin_assign_user_role(
  p_user_id uuid,
  p_role_id uuid
)
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $$
DECLARE
  v_actor uuid := auth.uid();
  v_role_code text;
  v_rows integer;
BEGIN
  IF v_actor IS NULL
     OR NOT private.has_permission('profiles.manage') THEN
    RAISE EXCEPTION 'No autorizado.'
      USING ERRCODE = '42501';
  END IF;

  PERFORM pg_advisory_xact_lock(7142, 1);

  IF NOT EXISTS (
    SELECT 1
    FROM public.profiles
    WHERE id = p_user_id
      AND is_active = true
  ) THEN
    RAISE EXCEPTION 'El usuario no existe o está inactivo.';
  END IF;

  SELECT code
  INTO v_role_code
  FROM public.roles
  WHERE id = p_role_id;

  IF NOT FOUND THEN
    RAISE EXCEPTION 'El rol no existe.';
  END IF;

  INSERT INTO public.user_roles (
    user_id,
    role_id,
    assigned_by
  )
  VALUES (
    p_user_id,
    p_role_id,
    v_actor
  )
  ON CONFLICT (user_id, role_id) DO NOTHING;

  GET DIAGNOSTICS v_rows = ROW_COUNT;

  IF v_rows = 0 THEN
    RAISE EXCEPTION 'El usuario ya tiene ese rol.';
  END IF;

  INSERT INTO public.security_events (
    user_id,
    event_type,
    severity,
    details
  )
  VALUES (
    v_actor,
    'USER_ROLE_ASSIGNED',
    'INFO',
    jsonb_build_object(
      'target_user_id', p_user_id,
      'role_id', p_role_id,
      'role_code', v_role_code
    )
  );
END;
$$;

-- ---------------------------------------------------------
-- 6. Retirar roles y proteger al último administrador
-- ---------------------------------------------------------

CREATE OR REPLACE FUNCTION public.admin_remove_user_role(
  p_user_id uuid,
  p_role_id uuid
)
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $$
DECLARE
  v_actor uuid := auth.uid();
  v_role_code text;
  v_target_active boolean;
  v_admin_count integer;
BEGIN
  IF v_actor IS NULL
     OR NOT private.has_permission('profiles.manage') THEN
    RAISE EXCEPTION 'No autorizado.'
      USING ERRCODE = '42501';
  END IF;

  PERFORM pg_advisory_xact_lock(7142, 1);

  SELECT code
  INTO v_role_code
  FROM public.roles
  WHERE id = p_role_id;

  IF NOT FOUND THEN
    RAISE EXCEPTION 'El rol no existe.';
  END IF;

  SELECT is_active
  INTO v_target_active
  FROM public.profiles
  WHERE id = p_user_id;

  IF NOT FOUND THEN
    RAISE EXCEPTION 'El usuario no existe.';
  END IF;

  IF v_role_code = 'ADMIN' AND v_target_active THEN
    PERFORM p.id
    FROM public.profiles AS p
    JOIN public.user_roles AS ur ON ur.user_id = p.id
    JOIN public.roles AS r ON r.id = ur.role_id
    WHERE r.code = 'ADMIN'
      AND p.is_active = true
    ORDER BY p.id
    FOR UPDATE OF p;

    SELECT count(*)
    INTO v_admin_count
    FROM public.profiles AS p
    JOIN public.user_roles AS ur ON ur.user_id = p.id
    JOIN public.roles AS r ON r.id = ur.role_id
    WHERE r.code = 'ADMIN'
      AND p.is_active = true;

    IF v_admin_count <= 1 THEN
      RAISE EXCEPTION 'No se puede retirar el último administrador activo.';
    END IF;
  END IF;

  DELETE FROM public.user_roles
  WHERE user_id = p_user_id
    AND role_id = p_role_id;

  IF NOT FOUND THEN
    RAISE EXCEPTION 'La asignación no existe.';
  END IF;

  INSERT INTO public.security_events (
    user_id,
    event_type,
    severity,
    details
  )
  VALUES (
    v_actor,
    'USER_ROLE_REMOVED',
    'WARNING',
    jsonb_build_object(
      'target_user_id', p_user_id,
      'role_id', p_role_id,
      'role_code', v_role_code
    )
  );
END;
$$;

-- ---------------------------------------------------------
-- 7. Activar y desactivar perfiles
-- ---------------------------------------------------------

CREATE OR REPLACE FUNCTION public.admin_set_user_active(
  p_user_id uuid,
  p_active boolean
)
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $$
DECLARE
  v_actor uuid := auth.uid();
  v_current_active boolean;
  v_is_admin boolean;
  v_admin_count integer;
BEGIN
  IF v_actor IS NULL
     OR NOT private.has_permission('profiles.manage') THEN
    RAISE EXCEPTION 'No autorizado.'
      USING ERRCODE = '42501';
  END IF;

  PERFORM pg_advisory_xact_lock(7142, 1);

  IF v_actor = p_user_id AND NOT p_active THEN
    RAISE EXCEPTION 'No puedes desactivar tu propia cuenta.';
  END IF;

  SELECT is_active
  INTO v_current_active
  FROM public.profiles
  WHERE id = p_user_id
  FOR UPDATE;

  IF NOT FOUND THEN
    RAISE EXCEPTION 'El usuario no existe.';
  END IF;

  IF v_current_active = p_active THEN
    RETURN;
  END IF;

  SELECT EXISTS (
    SELECT 1
    FROM public.user_roles AS ur
    JOIN public.roles AS r ON r.id = ur.role_id
    WHERE ur.user_id = p_user_id
      AND r.code = 'ADMIN'
  )
  INTO v_is_admin;

  IF v_is_admin AND v_current_active AND NOT p_active THEN
    PERFORM p.id
    FROM public.profiles AS p
    JOIN public.user_roles AS ur ON ur.user_id = p.id
    JOIN public.roles AS r ON r.id = ur.role_id
    WHERE r.code = 'ADMIN'
      AND p.is_active = true
    ORDER BY p.id
    FOR UPDATE OF p;

    SELECT count(*)
    INTO v_admin_count
    FROM public.profiles AS p
    JOIN public.user_roles AS ur ON ur.user_id = p.id
    JOIN public.roles AS r ON r.id = ur.role_id
    WHERE r.code = 'ADMIN'
      AND p.is_active = true;

    IF v_admin_count <= 1 THEN
      RAISE EXCEPTION 'No se puede desactivar el último administrador activo.';
    END IF;
  END IF;

  UPDATE public.profiles
  SET is_active = p_active
  WHERE id = p_user_id;

  INSERT INTO public.security_events (
    user_id,
    event_type,
    severity,
    details
  )
  VALUES (
    v_actor,
    CASE
      WHEN p_active THEN 'USER_ACCOUNT_ENABLED'
      ELSE 'USER_ACCOUNT_DISABLED'
    END,
    CASE
      WHEN p_active THEN 'INFO'
      ELSE 'WARNING'
    END,
    jsonb_build_object('target_user_id', p_user_id)
  );
END;
$$;

-- ---------------------------------------------------------
-- 8. Administrar permisos de roles
-- ---------------------------------------------------------

CREATE OR REPLACE FUNCTION public.admin_update_role_permissions(
  p_role_id uuid,
  p_permission_ids uuid[]
)
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $$
DECLARE
  v_actor uuid := auth.uid();
  v_role_code text;
  v_required_id uuid;
  v_ids uuid[] := coalesce(p_permission_ids, ARRAY[]::uuid[]);
BEGIN
  IF v_actor IS NULL
     OR NOT private.has_permission('profiles.manage') THEN
    RAISE EXCEPTION 'No autorizado.'
      USING ERRCODE = '42501';
  END IF;

  SELECT code
  INTO v_role_code
  FROM public.roles
  WHERE id = p_role_id
  FOR UPDATE;

  IF NOT FOUND THEN
    RAISE EXCEPTION 'El rol no existe.';
  END IF;

  IF cardinality(v_ids) <> (
    SELECT count(DISTINCT x.id)
    FROM unnest(v_ids) AS x(id)
  ) THEN
    RAISE EXCEPTION 'La lista contiene permisos duplicados.';
  END IF;

  IF EXISTS (
    SELECT 1
    FROM unnest(v_ids) AS x(id)
    LEFT JOIN public.permissions AS p ON p.id = x.id
    WHERE p.id IS NULL
  ) THEN
    RAISE EXCEPTION 'La lista contiene permisos inexistentes.';
  END IF;

  IF v_role_code = 'ADMIN' THEN
    SELECT id INTO v_required_id
    FROM public.permissions
    WHERE code = 'profiles.manage';

    IF v_required_id IS NULL OR NOT v_required_id = ANY(v_ids) THEN
      RAISE EXCEPTION 'El rol ADMIN debe conservar profiles.manage.';
    END IF;

    SELECT id INTO v_required_id
    FROM public.permissions
    WHERE code = 'profiles.read';

    IF v_required_id IS NULL OR NOT v_required_id = ANY(v_ids) THEN
      RAISE EXCEPTION 'El rol ADMIN debe conservar profiles.read.';
    END IF;
  END IF;

  DELETE FROM public.role_permissions
  WHERE role_id = p_role_id;

  INSERT INTO public.role_permissions (role_id, permission_id)
  SELECT p_role_id, x.id
  FROM unnest(v_ids) AS x(id);

  INSERT INTO public.security_events (
    user_id,
    event_type,
    severity,
    details
  )
  VALUES (
    v_actor,
    'ROLE_PERMISSIONS_UPDATED',
    'WARNING',
    jsonb_build_object(
      'role_id', p_role_id,
      'role_code', v_role_code,
      'permission_ids', to_jsonb(v_ids)
    )
  );
END;
$$;

-- ---------------------------------------------------------
-- 9. Restringir ejecución de funciones administrativas
-- ---------------------------------------------------------

REVOKE ALL ON FUNCTION public.admin_list_users(text, text, uuid, text, integer, integer)
FROM PUBLIC, anon;

REVOKE ALL ON FUNCTION public.admin_update_user_profile(uuid, text, text)
FROM PUBLIC, anon;

REVOKE ALL ON FUNCTION public.admin_assign_user_role(uuid, uuid)
FROM PUBLIC, anon;

REVOKE ALL ON FUNCTION public.admin_remove_user_role(uuid, uuid)
FROM PUBLIC, anon;

REVOKE ALL ON FUNCTION public.admin_set_user_active(uuid, boolean)
FROM PUBLIC, anon;

REVOKE ALL ON FUNCTION public.admin_update_role_permissions(uuid, uuid[])
FROM PUBLIC, anon;

GRANT EXECUTE ON FUNCTION public.admin_list_users(text, text, uuid, text, integer, integer)
TO authenticated;

GRANT EXECUTE ON FUNCTION public.admin_update_user_profile(uuid, text, text)
TO authenticated;

GRANT EXECUTE ON FUNCTION public.admin_assign_user_role(uuid, uuid)
TO authenticated;

GRANT EXECUTE ON FUNCTION public.admin_remove_user_role(uuid, uuid)
TO authenticated;

GRANT EXECUTE ON FUNCTION public.admin_set_user_active(uuid, boolean)
TO authenticated;

GRANT EXECUTE ON FUNCTION public.admin_update_role_permissions(uuid, uuid[])
TO authenticated;