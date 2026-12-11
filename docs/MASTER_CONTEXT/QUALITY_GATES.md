## 13. Quality gates and test plan

### 13.1 Testing levels and tools

- **Unit:** Vitest/Jest as approved, Zod DTO, pricing, state machine, role permissions, HMAC verification, cancellation policy.
- **DB integration:** Supabase CLI local database; migration idempotence, RLS, transaction RPC, identity mapping, stock reservations, webhook event dedupe.
- **Contract:** OpenAPI schema compatibility, generated TypeScript SDK and ERP API mock/real tests; block breaking changes.
- **E2E:** Playwright for marketing CTA → marketplace login → paid order → ERP staff fulfillment → consumer tracking; subscription → ERP member dashboard.
- **Security:** JWT tamper, spoofed tenant ID, cross-tenant isolation, `SECURITY DEFINER` grants, CSRF/CORS, auth redirect, signed/unsigned webhooks, cloned-data leakage, file upload.
- **Financial/race:** k6/test harness for last unit, duplicate webhook, out-of-order events, retry idempotency, stale status version, refund overrun.
- **Regression:** existing ERP attendance, inventory, QR scanning, branch/channel/geofence flows, worker scheduling, invites, superadmin.
- **Performance:** same evidence-based 1,000 concurrent scenario from SRS v3.

### 13.2 1,000-user load target from SRS v3

- 1,000 virtual users, 2-minute ramp, 10-minute sustained load.
- Dataset >= 200 listed tenants, >= 5,000 items, >= 10,000 historical orders.
- Traffic: 60% browse, 20% cart/checkout, 15% status reads, 5% staff status writes.
- p95 GET/read < 500 ms, p95 checkout < 1.5 s **excluding gateway latency**, error rate < 0.5%, zero connection exhaustion.
- Cache public read paths with explicit invalidation. Supabase JS via Data API/PostgREST does not mean each Route Handler opens its own direct PostgreSQL connection; assess actual connection path and Supavisor requirements with real metrics.
- Run concurrency-sensitive last-stock scenario under sustained load.

### 13.3 Security / payment gate checklist

- [ ] Cross-tenant RLS verified via real JWT, not mocked role.
- [ ] Global consumer with zero memberships can order but cannot read ERP tenant data.
- [ ] Dual-member user has accurate role A vs B; suspended status immediately respected.
- [ ] No service-role access in ordinary customer/staff API handlers.
- [ ] All webhook payloads use raw-body HMAC verification and unique event ID.
- [ ] Financial state updates are atomic/idempotent; webhook retries safe.
- [ ] Razorpay capture verified before paid status or entitlement.
- [ ] Order price/quantity/tenant snapshots immutable after checkout.
- [ ] No credit-card data handled by Mealiez servers.
- [ ] No PROD customer contact, old payment IDs, or production webhooks accessible in DEV.
- [ ] No secrets in `NEXT_PUBLIC` bundles, JS bundles, Git history or logs.
- [ ] Refund/tax/cancellation policy and merchant-of-record signed off.
- [ ] All legacy attendance/inventory/branch/channel workflows pass regression.
- [ ] New ordering disabled for tenant still permits fulfillment of existing paid orders.

### 13.4 Launch definition of done

All critical/high functional, security, payment and ERP regression cases pass on staging; no Sev-1/Sev-2 defects; verified restore point; signed live Razorpay webhook; owner + consumer UAT with successful and failure journeys; measured load test meets thresholds; pilot tenant signs off; incident on-call and disable/rollback runbooks published.

---

## 14. CI/CD, migration deploy, monitoring and rollback

### 14.1 CI pipeline per pull request

```text
PR -> dependency install (locked) -> lint -> tsc --noEmit
   -> unit tests -> OpenAPI lint/diff -> generated SDK check
   -> local Supabase migrations + RLS/DB integration
   -> API integration + payment mock tests
   -> production build -> secret scan -> deploy preview (DEV only)
```

Use protected environments, mandatory reviews, separate DEV/PROD secret sets, private preview auth, and artifact provenance. Existing ERP audit indicates ESLint/TypeScript build failures were ignored; **new commerce-related code and identity changes must have blocking checks**, and ideally restore whole-repository checks progressively.

### 14.2 Release and migration sequence

1. Approve backup and verify DEV/staging migration replay.
2. Apply reviewed additive production migration set with feature flags off; verify counts, RLS and function grants.
3. Deploy new consumer API and UI (soft launch, no public marketing CTA yet).
4. Deploy ERP guards/SDK/module hidden behind disabled `online_ordering` feature.
5. Validate login/SSO and payment live-configuration with approved internal test identities and legitimate transaction handling.
6. Enable one pilot provider, list their menu, confirm one order end-to-end and refund/failure path.
7. Enable marketing CTA and gradually expand providers with monitoring.

### 14.3 Observability SLOs and alerts

Collect request ID, route, latency, identity and tenant IDs in **redacted** logs, build/version and safe payment/order correlation IDs. Dashboards: API latency/error, checkout conversion, pending payments aged > threshold, webhook lag/retries/dead letters, reservations expired, refund disputes, tenant order queue aging, cache hit ratio, DB connection utilization, auth failures, SSO loops and order state conflicts. Alert critical payment webhook signature spike, repeated webhook processing failure, reconciliation backlog, cross-tenant auth anomalies and backup failure.

### 14.4 Emergency controls and rollback

- Set global or tenant `online_ordering` flag **off** to disable new checkout, but continue existing paid order handling.
- Disable new subscription purchases if entitlement activation defective; preserve already paid entitlement and refunds.
- If Razorpay unavailable, stop gateway initiation and show honest maintenance state; do not silently create COD/unpaid fulfilled orders.
- Roll back application deploy only if compatible with live DB schema/contract and existing financial state.
- Keep DB additive changes after real consumer registration; **never drop payment orders or rewrite financial ledger** as rollback.
- For corrupted financial state, fail closed on future writes, reconcile provider vs DB from immutable events, issue forward repair migration and reviewed refund actions.
- If cross-domain SSO cookie changes require revocation, document user reauthentication impact.

---

