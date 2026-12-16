-- 02.03 Read-Only Migration Ledger & Schema Drift Audit
-- SAFETY INVARIANTS:
--   1. Strictly READ-ONLY (no ledger repair, no DDL/DML).
--   2. Execute ONLY against a confirmed DEV/local or approved read-only target.

-- 1. Check non-system schemas (verifies whether supabase_migrations exists)
SELECT nspname
FROM pg_namespace
WHERE nspname NOT LIKE 'pg_%'
  AND nspname <> 'information_schema'
ORDER BY nspname;

-- 2. Check commerce & nullable-tenant RLS policies
SELECT tablename, policyname, cmd, roles, qual, with_check
FROM pg_policies
WHERE schemaname = 'public'
  AND tablename IN (
    'users','tenants','plans','subscriptions','menus','menu_items',
    'carts','cart_items','coupons','orders','order_items',
    'wallets','wallet_transactions','payments','ratings_reviews'
  )
ORDER BY tablename, policyname;

-- 3. Check commerce & onboarding function definitions + ACL grants
SELECT
  p.proname AS function_name,
  pg_get_function_identity_arguments(p.oid) AS args,
  COALESCE(array_to_string(p.proacl, ', '), 'DEFAULT(PUBLIC)') AS acl,
  p.prosecdef AS security_definer,
  p.proconfig AS function_config
FROM pg_proc p
JOIN pg_namespace n ON n.oid = p.pronamespace
WHERE n.nspname = 'public'
  AND p.proname IN (
    'decrement_stock',
    'process_payment_success',
    'process_payment_failure',
    'process_refund',
    'join_mess',
    'confirm_subscription',
    'cancel_subscription',
    'onboard_new_tenant',
    'register_consumer'
  )
ORDER BY p.proname, args;

-- 4. Check commerce & tenant triggers and indexes
SELECT tgrelid::regclass::text AS table_name, tgname AS trigger_name
FROM pg_trigger t
JOIN pg_class c ON c.oid = t.tgrelid
JOIN pg_namespace n ON n.oid = c.relnamespace
WHERE n.nspname = 'public'
  AND NOT t.tgisinternal
  AND c.relname IN (
    'plans','subscriptions','menus','menu_items','carts',
    'orders','wallets','payments','ratings_reviews'
  )
ORDER BY table_name, trigger_name;

-- 5. Check pg_cron jobs without printing Authorization secrets
SELECT
  jobid,
  schedule,
  active,
  jobname,
  substring(command from 'https://[a-z0-9]+\.supabase\.co[^''"]*') AS target_url_redacted
FROM cron.job
ORDER BY jobid;
