-- 02.06 Pre/Post-Restore Side-Effect Audit & Guarded DEV Containment SQL
-- SAFETY INVARIANTS:
--   1. DO NOT run Section 2 against PROD (jplvixcpovpsjgsjgpks) or unconfirmed targets.
--   2. Physical Supabase restores (Method A) DO NOT automatically disable pg_cron or clear pg_net queues.
--   3. Section 1 is strictly READ-ONLY; Section 2 mutates ONLY cron.job & net.http_request_queue inside DEV.

-- ============================================================================
-- SECTION 1: READ-ONLY POST-PROVISION / POST-RESTORE AUDIT
-- ============================================================================

-- 1a. Redacted cron inventory (never prints Authorization bearer secrets from command)
SELECT
  jobid,
  jobname,
  schedule,
  active,
  substring(command FROM 'https://[a-z0-9]+\.supabase\.co[^''"]*') AS target_url_redacted
FROM cron.job
ORDER BY jobid;

-- 1b. Side-effect queues & Vault secret count (never selects decrypted_secrets)
SELECT
  (SELECT count(*) FROM cron.job) AS cron_jobs_total,
  (SELECT count(*) FROM cron.job WHERE active) AS cron_jobs_active,
  (SELECT count(*) FROM net.http_request_queue) AS net_http_queue_count,
  (SELECT count(*) FROM net._http_response) AS net_http_response_count,
  (SELECT count(*) FROM vault.secrets) AS vault_secrets_count;

-- ============================================================================
-- SECTION 2: GUARDED DEV CONTAINMENT (EXECUTE ON CONFIRMED NON-PROD DEV ONLY)
-- Requires explicit session guard: SET LOCAL app.confirm_dev_containment = 'DEV_ONLY';
-- ============================================================================

DO $$
BEGIN
  IF current_setting('app.confirm_dev_containment', true) IS DISTINCT FROM 'DEV_ONLY' THEN
    RAISE EXCEPTION 'ABORTED: Set app.confirm_dev_containment = DEV_ONLY after verifying target ref != PROD.';
  END IF;

  -- Disable every inherited cron job rather than assuming restore paused them
  IF EXISTS (SELECT 1 FROM pg_namespace WHERE nspname = 'cron') THEN
    UPDATE cron.job SET active = false WHERE active = true;
    DELETE FROM cron.job WHERE command ILIKE '%jplvixcpovpsjgsjgpks%';
  END IF;

  -- Purge any restored queued pg_net outbound HTTP requests
  IF EXISTS (SELECT 1 FROM pg_namespace WHERE nspname = 'net') THEN
    DELETE FROM net.http_request_queue;
  END IF;
END
$$;
