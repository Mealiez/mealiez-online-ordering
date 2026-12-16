-- 02.02 Read-Only ERP Schema & Legacy Identity Mapping Audit (BL-03 / BL-04)
-- SAFETY INVARIANTS:
--   1. Strictly READ-ONLY (SELECT only; no DDL, no DML, no COPY).
--   2. Zero personal row exports (no emails, phones, names, or raw user rows).
--   3. Execute ONLY against a confirmed DEV/local or approved read-only target.

-- 1. public.users column inventory (BL-03)
SELECT
  c.column_name,
  c.data_type,
  c.is_nullable,
  c.column_default
FROM information_schema.columns c
WHERE c.table_schema = 'public'
  AND c.table_name = 'users'
ORDER BY c.ordinal_position;

-- 2. public.users constraints (PK, UNIQUE, CHECK, FK) and indexes
SELECT
  con.conname AS constraint_name,
  con.contype AS constraint_type,
  pg_get_constraintdef(con.oid) AS definition
FROM pg_constraint con
JOIN pg_class rel ON rel.oid = con.conrelid
JOIN pg_namespace nsp ON nsp.oid = rel.relnamespace
WHERE nsp.nspname = 'public'
  AND rel.relname = 'users'
ORDER BY con.contype, con.conname;

SELECT
  indexname,
  indexdef
FROM pg_indexes
WHERE schemaname = 'public'
  AND tablename = 'users'
ORDER BY indexname;

-- 3. Inbound foreign keys referencing public.users (attendance, QR, branches, commerce)
SELECT
  src_ns.nspname AS referencing_schema,
  src_rel.relname AS referencing_table,
  con.conname AS constraint_name,
  pg_get_constraintdef(con.oid) AS definition
FROM pg_constraint con
JOIN pg_class src_rel ON src_rel.oid = con.conrelid
JOIN pg_namespace src_ns ON src_ns.oid = src_rel.relnamespace
JOIN pg_class tgt_rel ON tgt_rel.oid = con.confrelid
JOIN pg_namespace tgt_ns ON tgt_ns.oid = tgt_rel.relnamespace
WHERE con.contype = 'f'
  AND tgt_ns.nspname = 'public'
  AND tgt_rel.relname = 'users'
ORDER BY src_ns.nspname, src_rel.relname, con.conname;

-- 4. Inbound foreign keys referencing auth.users
SELECT
  src_ns.nspname AS referencing_schema,
  src_rel.relname AS referencing_table,
  con.conname AS constraint_name,
  pg_get_constraintdef(con.oid) AS definition
FROM pg_constraint con
JOIN pg_class src_rel ON src_rel.oid = con.conrelid
JOIN pg_namespace src_ns ON src_ns.oid = src_rel.relnamespace
JOIN pg_class tgt_rel ON tgt_rel.oid = con.confrelid
JOIN pg_namespace tgt_ns ON tgt_ns.oid = tgt_rel.relnamespace
WHERE con.contype = 'f'
  AND tgt_ns.nspname = 'auth'
  AND tgt_rel.relname = 'users'
ORDER BY src_ns.nspname, src_rel.relname, con.conname;

-- 5. Aggregate null / duplicate / orphan counts (ZERO personal row exports)
SELECT
  COUNT(*) AS total_users,
  COUNT(*) FILTER (WHERE auth_id IS NULL) AS null_auth_id_count,
  COUNT(*) FILTER (WHERE tenant_id IS NULL) AS null_tenant_id_count,
  COUNT(*) FILTER (WHERE role IS NULL) AS null_role_count,
  COUNT(*) FILTER (WHERE id = auth_id) AS id_equals_auth_id_count,
  COUNT(*) FILTER (WHERE id IS DISTINCT FROM auth_id AND auth_id IS NOT NULL) AS id_differs_from_auth_id_count
FROM public.users;

SELECT
  COUNT(*) AS duplicate_auth_id_groups,
  COALESCE(SUM(row_cnt - 1), 0) AS duplicate_auth_id_excess_rows
FROM (
  SELECT auth_id, COUNT(*) AS row_cnt
  FROM public.users
  WHERE auth_id IS NOT NULL
  GROUP BY auth_id
  HAVING COUNT(*) > 1
) dup_auth;

SELECT
  COUNT(*) AS orphan_auth_id_count
FROM public.users u
LEFT JOIN auth.users au ON au.id = u.auth_id
WHERE u.auth_id IS NOT NULL
  AND au.id IS NULL;

SELECT
  COUNT(*) AS orphan_tenant_id_count
FROM public.users u
LEFT JOIN public.tenants t ON t.id = u.tenant_id
WHERE u.tenant_id IS NOT NULL
  AND t.id IS NULL;

-- 6. Role & user_type distribution (aggregate only)
SELECT
  role,
  COUNT(*) AS row_count
FROM public.users
GROUP BY role
ORDER BY row_count DESC;

-- 7. Legacy auth helpers & ERP/commerce RPC catalog metadata (BL-04)
SELECT
  n.nspname AS schema_name,
  p.proname AS function_name,
  pg_get_function_identity_arguments(p.oid) AS arguments,
  p.prosecdef AS security_definer,
  p.proconfig AS function_config
FROM pg_proc p
JOIN pg_namespace n ON n.oid = p.pronamespace
WHERE n.nspname = 'public'
  AND p.proname IN (
    'get_tenant_id',
    'get_user_role',
    'is_super_admin',
    'get_user_role_rank',
    'get_role_rank',
    'onboard_new_tenant',
    'join_mess',
    'register_consumer',
    'confirm_subscription',
    'cancel_subscription',
    'seed_tenant_features',
    'is_feature_enabled',
    'process_attendance_schedules',
    'repair_user_metadata'
  )
ORDER BY p.proname;
