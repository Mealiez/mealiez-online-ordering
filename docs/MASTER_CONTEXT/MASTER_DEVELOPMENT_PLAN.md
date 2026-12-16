# Approved development plan

Continue existing repository. 13 phases, 160 prompts.

- Phase 01: REPOSITORY_RECOVERY — 10 prompts
- Phase 02: ENVIRONMENT_DATABASE — 12 prompts
- Phase 03: AUTHORIZATION_V2 — 16 prompts
- Phase 04: AUTHENTICATION_ONBOARDING — 12 prompts
- Phase 05: COMMERCE_ARCHITECTURE — 10 prompts
- Phase 06: MARKETPLACE — 12 prompts
- Phase 07: MENU_CART_STOCK — 14 prompts
- Phase 08: CHECKOUT_RAZORPAY — 18 prompts
- Phase 09: ORDERS_REFUNDS — 12 prompts
- Phase 10: ERP_INTEGRATION — 12 prompts
- Phase 11: SUBSCRIPTIONS_ENTITLEMENTS — 12 prompts
- Phase 12: CONSUMER_EXPERIENCE — 10 prompts
- Phase 13: TESTING_RELEASE — 10 prompts

## 12. Parallel execution roadmap and ownership

### 12.1 Workstreams

| Stream | Lead function | Owns | Parallel dependency |
|---|---|---|---|
| A — DB/Security | Backend/security engineer | DEV clone, V2, RLS, migrations, transactional SQL | Begins day 1 |
| B — Commerce API | Backend engineer | OpenAPI, application services, catalog/cart/orders/subscriptions | Begins with contract mocks; integration after A schema |
| C — Consumer UI | Frontend engineer | Marketplace, cart/checkout, account and order tracking | Begins immediately against mocks |
| D — ERP integration | SaaS engineer | V2 compatibility, Online Ordering module, SDK, feature gates | Begins with contract and V2 migration plan |
| E — Payments/DevOps | Backend + release engineer | Razorpay adapter, webhook worker, DEV/PROD infra, CI/monitoring | Begins immediately with sandbox |
| F — QA/Product | QA + founder/product | E2E journeys, acceptance, compliance decisions, pilot feedback | Begins with contract/test cases |

One developer can carry multiple streams, but each stream should retain its acceptance criteria and independent review requirements.

### 12.2 Dependency graph

```mermaid
flowchart LR
  G0[Gate 0: Audit + locked contract + SSO POC] --> V2[V2 identity/RLS foundation]
  G0 --> UI[Consumer UI mock-first]
  G0 --> PAY[Razorpay sandbox adapter]
  G0 --> ERP[ERP SDK/UX mock-first]
  V2 --> CAT[Catalog and marketplace APIs]
  CAT --> CART[Cart + atomic checkout]
  PAY --> CART
  CART --> ORD[Order states + staff integration]
  ERP --> ORD
  CART --> SUB[Paid subscriptions + entitlement]
  V2 --> SUB
  ORD --> TEST[Security / load / E2E UAT]
  SUB --> TEST
  UI --> TEST
  TEST --> PILOT[Pilot tenant production rollout]
  PILOT --> LATER[Wallet / coupons / kitchen / inventory]
```

### 12.3 Phase-by-phase execution plan

#### Phase 0 — Architecture, backups and security baseline (**P0 blocker**)

**Tasks:** BL-01..12; identify current V2 status; decide exact SSO cookie/broker approach through real cross-subdomain demo; audit marketing repo and domain redirects; record Razorpay merchant-of-record and GST decision; select pickup-only or explicitly model delivery (default **pickup-only pilot**, pending product sign-off); designate migration owner; produce OpenAPI v1 skeleton and common DTO fixtures; production backup/restore rehearsal; establish Git branch protection and CI.

**Outputs:** source-code snapshot, environment inventory, RLS matrix, API contract v1 baseline, SSO POC test recording, approved Razorpay merchant/payee flow, schema migration risk register, go/no-go for DEV clone.

**Exit gate:** no unknown production-side-effect path in cloning; auth handoff proven; identity source keys understood; API contract approved for parallel streams.

#### Phase 1 — Isolated DEV + V2 identity (**P0 blocker**)

**Stream A:** create DEV Supabase (Method A/B), sanitize; add profiles/memberships/grants/permissions, backfill and shadow checks; migrate selected ERP guards.  
**Stream C:** build design system/app shell/login prototypes using mocks.  
**Stream E:** create Razorpay test account/test webhook endpoints and secret manager, independent DEV deployments.  
**Stream D:** ERP SDK shell and sidebar behind disabled feature flag.

**Exit:** consumer without tenant can sign in; multi-membership tenant A/B verified; suspended access denied; existing ERP regression green; no DEV calls to production.

#### Phase 2 — Marketplace and catalog (**P0 core**)

**Stream B:** public listing, geo search, pagination, menu item API, availability, tenant listing APIs; storage policies.  
**Stream C:** discover, search, mess detail, menu and cart UI; fixture contract tests.  
**Stream D:** provider menu editor, listing settings.  
**Stream A:** public projection/RLS policies, geo indexes, upload validations.

**Exit:** an owner publishes a listing and menu; anonymous visitor sees only published tenants; disabled/hidden items do not become purchasable.

#### Phase 3 — Atomic cart, order and Razorpay (**P0 core**)

**Stream B:** carts, validation, priced order snapshot, stock reservation, idempotent checkout, status machine.  
**Stream E:** Razorpay Orders API, Standard Checkout signature verification, signed webhook inbox, retries, reconciliation and refunds.  
**Stream C:** cart, checkout, confirming and success/failed UX.  
**Stream A:** financial SQL transaction functions, RLS and race tests.

**Exit:** test-mode complete paid one-off order; last-item race; duplicate webhook; callback delay; no phantom placed order; refund and failure tests pass.

#### Phase 4 — ERP staff fulfillment (**P0 core**)

**Stream D:** complete Online Ordering menu/queue/status, order badge, filters, customer privacy, staff permissions; use only SDK.  
**Stream B:** tenant staff APIs, conditional status transitions, order event outbox.  
**Stream C:** consumer tracking/history.  
**Stream E:** email notifications and monitoring.

**Exit:** authenticated staff sees correct tenant's paid orders, marks preparing/ready/delivered; consumer tracking updates; wrong-tenant attempts denied.

#### Phase 5 — Meal subscription + ERP member access (**P1 required for full SRS scope**)

**Stream B:** plans, prepaid subscription checkout, captured activation, entitlement grants, cancellation/expiry and renewal.  
**Stream A:** transactional grant membership, legacy ERP member provisioning only where required; no legacy ID breakage.  
**Stream D:** Member Dashboard authorization and SSO redirect; plan management.  
**Stream C:** subscription choice, confirming, active account and link to ERP.

**Exit:** paid subscription activates only after verified capture; consumer can enter authorized member dashboard; cancellation cannot revoke independent staff/enterprise access; concurrency prevents conflicting paid subscriptions.

#### Phase 6 — Hardening, load, launch and pilot (**P0 release gate**)

Run all critical integration/RLS/financial tests; staging SSO across real subdomains; production-compatible backup restore and migration rehearsal; k6 target; Razorpay LIVE credentials only after finance and compliance sign-off; soft launch `order.mealiez.in` unlisted; staff onboarding; pilot one tenant behind `online_ordering` flag; monitor webhook/error/fulfillment, then expand tenant-by-tenant. In-flight orders remain serviceable if flag disabled.

**Exit:** signed UAT, security review, incident/rollback runbook, tested backup restoration, observed pilot payment/order lifecycle and monitoring dashboards.

#### Phase 7 — Explicitly deferred post-pilot

Wallets/credits, coupons, loyalty, reviews, push/SMS, Razorpay recurring mandates, provider delivery logistics, kitchen recipe linkage, inventory deduction by purchased item, fulfillment forecasting, advanced analytics and combined financial reports, and future NestJS migration. Each feature receives an addendum rather than silently altering initial financial or identity schema.

### 12.4 Parallel sprint board (dependency order, not duration promise)

| Sequence | Stream A DB/Auth | Stream B API | Stream C Consumer | Stream D ERP | Stream E Payments/Ops | Release gate |
|---|---|---|---|---|---|---|
| 0 | Baseline audit | OpenAPI schemas | Wireframes/mocks | Existing guards audit | DEV secrets + Razorpay test | Architecture sign-off |
| 1 | Clone DEV, V2 migrations | Auth/resource context | App shell/auth | Compatibility guards | DEV deployments, SSO test | Security parity |
| 2 | Catalog RLS/index | Marketplace/menu endpoints | Discover, detail, cart UI | Listing/menu admin | Storage/alerts | Catalog E2E |
| 3 | Checkout transactions | Cart/checkout/order | Checkout + confirming | Order queue mocks | Razorpay + webhooks | Financial race tests |
| 4 | Staff/order RLS | Status/notifications | Order tracking | Full order queue/status | Outbox/resilience | Staff-to-consumer E2E |
| 5 | Entitlement/grants | Subscription endpoints | Plans/account | Member dashboard SSO | Subscription payment | Activation/cancel E2E |
| 6 | Migration rehearsal | Load hardening | Accessibility/device | ERP regression | Alerting/live switch | Pilot go-live |

### 12.5 RACI (execution governance)

| Work item | Responsible | Accountable | Mandatory reviewer |
|---|---|---|---|
| DEV database clone & sanitization | DBA/Backend | Technical lead | Security/data owner |
| V2 RLS and membership migration | Backend | Technical lead | Independent security engineer |
| Commerce API contract | Backend | Technical lead | ERP integration lead |
| Consumer UX | Frontend | Product owner | Accessibility reviewer |
| ERP Online Ordering | SaaS engineer | Product owner | API contract owner |
| Razorpay checkout/webhook/refunds | Payments engineer | Technical lead | **Second engineer + finance** |
| Gateway merchant/tax/settlement | Finance/Founder | Business owner | Legal/accountant |
| Staging/performance/security test | QA | QA lead | Engineering/product |
| Production cutover | DevOps/release owner | Technical lead | QA + security + business |

---

