Mealiez Platform – SRS v3.0 (Risk-Remediated Edition) 

### **Software Requirements Specification** 

Mealiez Consumer Marketplace & Online Ordering Platform 

_New repository: mealiez-online-ordering (order.mealiez.in) Modified repository: mealiez-saas (app.mealiez.in)_ Date: 13 July 2026 

**Document Version: 3.0 (Risk-Remediated Edition)** Prepared for: Mealiez Engineering & Leadership Prepared By : Harsh Potdar ( CEO & Lead Developer ) 

Classification: Internal — Product & Engineering 

_Incorporates all the independent Risk & Complexity Audit, plus a Capacity & Load Readiness plan for 1,000 concurrent users._ 

Page 1 of 46 

Mealiez Platform – SRS v3.0 (Risk-Remediated Edition) 

#### **Table of Contents** 

|Table of Contents................................................................................................................................................................ 2|
|---|
|1. Introduction .................................................................................................................................................................... 7|
|1.1 Purpose ..................................................................................................................................................................... 7|
|1.2 Document Scope ....................................................................................................................................................... 7|
|1.3 Intended Audience ................................................................................................................................................... 7|
|1.4 Product Overview ..................................................................................................................................................... 7|
|1.5 Definitions, Acronyms, Abbreviations ...................................................................................................................... 7|
|1.6 References ................................................................................................................................................................ 8|
|1.7 Document Conventions ............................................................................................................................................ 8|
|1.8 Executive Summary ...................................................................................................................................................... 9|
|1.9 Roles and Responsibilities (RACI Summary) ............................................................................................................. 9|
|1.10 Changelog — v2.0 to v3.0 (Risk-Remediated Edition) .............................................................................................. 10|
|1.11 What Changed for the 1,000-Concurrent-User Target ......................................................................................... 10|
|2. Overall Description ....................................................................................................................................................... 11|
|2.1 Product Perspective ................................................................................................................................................ 11|
|2.2 Product Functions (Summary) ................................................................................................................................ 11|
|2.3 User Classes and Characteristics ............................................................................................................................. 11|
|2.4 Operating Environment .......................................................................................................................................... 11|
|2.5 Design and Implementation Constraints ................................................................................................................ 11|
|2.6 Assumptions and Dependencies ............................................................................................................................. 12|
|2.7 Carried-Forward Business Rules ............................................................................................................................. 12|
|3. System Architecture ..................................................................................................................................................... 13|
|3.1 Repository Topology ............................................................................................................................................... 13|
|3.2 Architecture Decision Record — Backend Framework ........................................................................................... 13|
|3.3 Architecture Decision Record — Repository Strategy ............................................................................................ 13|
|3.4 Commerce API Contract Principle........................................................................................................................... 13|
|3.5 Logical Component View ........................................................................................................................................ 13|
|3.5.1 mealiez-online-ordering components ............................................................................................................. 13|
|3.5.2 mealiez-saas components (new/changed only) .............................................................................................. 13|
|3.6 Deployment Topology ............................................................................................................................................ 14|
|3.7 Component Responsibility Matrix .......................................................................................................................... 14|
|3.8 Key Sequence Flows (Narrative) ............................................................................................................................. 14|
|3.8.1 Consumer registration and marketplace browse ............................................................................................ 14|
|3.8.2 Subscription (join mess)................................................................................................................................... 14|
|3.8.3 Order placement .............................................................................................................................................. 14|
|3.8.4 Cross-domain SSO ............................................................................................................................................ 14|
|4. Identity, Membership and Authentication ................................................................................................................... 16|



Page 2 of 46 

|Mealiez Platform – SRS v3.0 (Risk-Remediated Edition)<br>4.1 Problem Statement ................................................................................................................................................. 16|
|---|
|4.2 Schema Change (the entire structural change required) ....................................................................................... 16|
|4.3 User States .............................................................................................................................................................. 16|
|4.4 Functional Requirements — Identity ...................................................................................................................... 16|
|4.5 Acknowledged Limitation ....................................................................................................................................... 17|
|4.6 Session and JWT Lifecycle ....................................................................................................................................... 17|
|4.7 Cross-Domain SSO Strategy .................................................................................................................................... 17|
|4.7.1 Cookie Governance [Fixes RA-09, RA-10] ........................................................................................................ 17|
|4.7.2 Cookie-Domain Rollback Consequence [Fixes RA-11] ..................................................................................... 17|
|5. Functional Requirements — mealiez-online-ordering (order.mealiez.in) .................................................................... 18|
|5.1 Marketplace ............................................................................................................................................................ 18|
|5.2 Consumer Registration and Profile ......................................................................................................................... 18|
|5.3 Subscription (Join Mess) ......................................................................................................................................... 18|
|5.4 Cart, Checkout, Orders ........................................................................................................................................... 18|
|5.5 Wallet, Payments and Coupons .............................................................................................................................. 19|
|5.6 Ratings and Reviews ............................................................................................................................................... 19|
|5.7 Notifications............................................................................................................................................................ 19|
|6. Functional Requirements — mealiez-saas Modifications (app.mealiez.in) .................................................................. 20|
|6.1 New Online Ordering Module ................................................................................................................................ 20|
|6.2 Commerce Client SDK ............................................................................................................................................. 20|
|6.3 requireTenantMembership Guard ......................................................................................................................... 20|
|6.4 Redirect and Session Behavior ............................................................................................................................... 20|
|6.5 Settings — Marketplace Listing Controls ................................................................................................................ 20|
|6.6 Cross-Repo Logic Discipline [Fixes RA-28] .............................................................................................................. 20|
|7. Data Model ................................................................................................................................................................... 22|
|7.1 Modified Table ........................................................................................................................................................ 22|
|7.2 New Commerce Tables — Detailed Schema .......................................................................................................... 22|
|7.2.1 plans ................................................................................................................................................................. 22|
|7.2.2 subscriptions .................................................................................................................................................... 22|
|7.2.3 menus .............................................................................................................................................................. 22|
|7.2.4 menu_items ..................................................................................................................................................... 22|
|7.2.5 carts ................................................................................................................................................................. 22|
|7.2.6 cart_items ........................................................................................................................................................ 23|
|7.2.7 orders ............................................................................................................................................................... 23|
|7.2.8 order_items ..................................................................................................................................................... 23|
|7.2.9 wallets .............................................................................................................................................................. 23|
|7.2.10 wallet_transactions ....................................................................................................................................... 23|
|7.2.11 payments ....................................................................................................................................................... 23|



Page 3 of 46 

|Mealiez Platform – SRS v3.0 (Risk-Remediated Edition)<br>7.2.12 coupons ......................................................................................................................................................... 23|
|---|
|7.2.13 ratings_reviews .............................................................................................................................................. 24|
|7.3 Tenant Marketplace Fields ..................................................................................................................................... 24|
|7.4 Entity Relationship Summary.................................................................................................................................. 24|
|7.5 RLS Approach for Commerce Tables....................................................................................................................... 24|
|7.5.1 Dual-Scoped Policy Discipline [Fixes RA-20] .................................................................................................... 24|
|7.5.2 RLS Helper NULL-Input Audit [Fixes RA-21] ..................................................................................................... 24|
|7.6 Indexing Strategy .................................................................................................................................................... 24|
|7.7 Migration Execution Order ..................................................................................................................................... 25|
|7.8 Storage Bucket Policy [Fixes RA-31] ....................................................................................................................... 25|
|8. External Interface Requirements — Commerce API..................................................................................................... 26|
|8.1 Versioning and Conventions ................................................................................................................................... 26|
|8.1.1 Contract Compatibility Policy [Fixes RA-06] .................................................................................................... 26|
|8.2 Authentication and Request-Scoping [Fixes RA-01] ............................................................................................... 26|
|8.3 Standard Error Format ............................................................................................................................................ 26|
|8.3.1 Error Code Reference [Fixes RA-07] ................................................................................................................ 26|
|8.4 Endpoint Specification ............................................................................................................................................ 27|
|8.5 Request/Response Examples .................................................................................................................................. 27|
|8.5.1 POST /api/v1/checkout .................................................................................................................................... 27|
|8.5.2 POST /api/v1/subscriptions ............................................................................................................................. 27|
|8.5.3 PATCH /api/v1/orders/:id/status ..................................................................................................................... 28|
|8.6 Rate Limiting ........................................................................................................................................................... 28|
|8.7 Payment Webhooks [Fixes RA-14, RA-15] .............................................................................................................. 28|
|8.8 Cross-Subdomain Session Sharing (Interface Risk) [Governed per Section 4.7.1] ................................................. 28|
|9. Non-Functional Requirements ...................................................................................................................................... 29|
|9.1 Performance ........................................................................................................................................................... 29|
|9.2 Security ................................................................................................................................................................... 29|
|9.3 Scalability ................................................................................................................................................................ 29|
|9.4 Availability and Reliability ....................................................................................................................................... 29|
|9.5 Maintainability ........................................................................................................................................................ 30|
|9.6 Usability and Accessibility ....................................................................................................................................... 30|
|9.7 Compliance ............................................................................................................................................................. 30|
|9.8 Logging and Monitoring .......................................................................................................................................... 30|
|10. System Requirements ................................................................................................................................................. 31|
|10.1 Development Environment .................................................................................................................................. 31|
|10.2 Staging Environment............................................................................................................................................. 31|
|10.3 Production Environment....................................................................................................................................... 31|
|10.4 Software and Tooling Requirements .................................................................................................................... 31|



Page 4 of 46 

|Mealiez Platform – SRS v3.0 (Risk-Remediated Edition)<br>10.5 Third-Party Service Requirements ........................................................................................................................ 31|
|---|
|10.6 Environment Variables (New/Changed) ............................................................................................................... 31|
|11. UI/UX Requirements Overview ................................................................................................................................... 33|
|11.1 order.mealiez.in — Key Screens ........................................................................................................................... 33|
|11.2 app.mealiez.in — New Screens ............................................................................................................................ 33|
|11.3 Design System Reuse ............................................................................................................................................ 33|
|12. Testing Strategy and Test Cases ................................................................................................................................. 34|
|12.1 Testing Levels ........................................................................................................................................................ 34|
|12.2 Test Environment Strategy ................................................................................................................................... 34|
|12.3 Entry and Exit Criteria ........................................................................................................................................... 34|
|12.4 Test Cases — Identity and Authentication ........................................................................................................... 34|
|12.5 Test Cases — Marketplace, Subscription, Ordering ............................................................................................. 34|
|12.6 Test Cases — ERP Online Ordering Module and Commerce SDK ......................................................................... 35|
|12.7 Test Cases — Cross-Domain SSO and Security ..................................................................................................... 35|
|12.8 Test Cases — Concurrency and Race Conditions [Fixes RA-12] ............................................................................ 36|
|12.9 Regression Suite and UAT Sign-off ....................................................................................................................... 36|
|13. Deployment Plan ........................................................................................................................................................ 37|
|13.1 Branching and Release Strategy ........................................................................................................................... 37|
|13.2 CI/CD Pipeline ....................................................................................................................................................... 37|
|13.3 Database Migration Procedure............................................................................................................................. 37|
|13.4 Deployment Sequence for Go-Live ....................................................................................................................... 37|
|13.5 DNS and Cookie Configuration Steps .................................................................................................................... 37|
|13.6 Rollback Plan [Scope Corrected per RA-23] .......................................................................................................... 38|
|13.7 Monitoring and Alerting ....................................................................................................................................... 38|
|13.8 Go-Live Checklist ................................................................................................................................................... 38|
|14. Risk Management ....................................................................................................................................................... 39|
|15. Migration Roadmap (Post-MVP) ................................................................................................................................. 40|
|15.1 Phase 1 — Current Scope (this document) ........................................................................................................... 40|
|15.2 Phase 2 — Shared Service Extraction ................................................................................................................... 40|
|15.3 Phase 3 — Introduce NestJS, One Module at a Time ........................................................................................... 40|
|15.4 Phase 4 — Retire Legacy Route Handlers ............................................................................................................. 40|
|15.5 Rationale ............................................................................................................................................................... 40|
|16. Capacity & Load Readiness — 1,000 Concurrent Users [Fixes RA-17, supports NFR-PERF-1] .................................... 41|
|16.1 Why This Section Exists ......................................................................................................................................... 41|
|16.2 Database Connection Pooling ............................................................................................................................... 41|
|16.3 Caching the Marketplace Read Path ..................................................................................................................... 41|
|16.4 Load Test Methodology ........................................................................................................................................ 41|
|16.5 What This Does Not Cover .................................................................................................................................... 41|



Page 5 of 46 

|Mealiez Platform – SRS v3.0 (Risk-Remediated Edition)|
|---|
|Appendix A — Glossary .................................................................................................................................................... 42|
|Appendix B — Requirements Traceability Matrix (Sample) ............................................................................................. 43|
|Appendix C — Full Commerce API Endpoint Inventory .................................................................................................... 44|
|Appendix D — Open Items for Engineering Sign-off ........................................................................................................ 45|
|Appendix E — Risk Remediation Traceability Matrix ....................................................................................................... 45|





Page 6 of 46 

Mealiez Platform – SRS v3.0 (Risk-Remediated Edition) 

#### **1. Introduction** 

##### **1.1 Purpose** 

This Software Requirements Specification (SRS) is the authoritative engineering reference for extending the Mealiez platform with a consumer-facing marketplace and online-ordering capability. It is written to CTO/architect-review depth: every architectural decision carried over from prior planning discussions is stated as a requirement with an ID, a rationale, and a test obligation, so that engineering, QA, and future hires can build, verify, and deploy against this document alone without re-deriving intent from chat history. 

This document governs two coordinated work-streams that must ship as one release train: 

- A new repository, mealiez-online-ordering, deployed at order.mealiez.in. 

- A scoped, backward-compatible modification of the existing production repository, mealiez-saas, deployed at app.mealiez.in. 

##### **1.2 Document Scope** 

In scope: consumer identity and membership model, marketplace, subscriptions, cart/checkout/orders, wallet/payments/coupons, ratings, the new Online Ordering module inside the ERP, the shared Commerce API contract, data model changes, non-functional requirements, environment/system requirements, the full test plan, and the deployment/cutover plan for go-live. 

Out of scope for this release (see Section 15, Migration Roadmap, for when these are revisited): migration to a NestJS backend, a Flutter or other native rewrite, multi-mess concurrent membership, and a live (non-mock) SMS provider. 

##### **1.3 Intended Audience** 

- Founding engineers and any freelance/contract developers onboarded to either repository. 

- QA engineers writing and executing the test plan in Section 12. 

- DevOps/release owner executing the deployment plan in Section 13. 

- Future technical reviewers (new CTO hire, investor technical due diligence) needing an accurate as-designed record. 

##### **1.4 Product Overview** 

Mealiez today is a single-tenant-per-user ERP SaaS for messes, canteens, hostels, and institutional food services — meal planning, QR-based attendance, inventory, and branch management, all isolated per tenant via Postgres RowLevel Security (RLS). This release adds a second, consumer-facing product surface: a marketplace where an independent person can discover a mess, subscribe, and order food, then move seamlessly into the existing ERP's Member Dashboard once subscribed. The two product surfaces share one identity system, one database, and one versioned HTTP contract between them. 

##### **1.5 Definitions, Acronyms, Abbreviations** 

|**Term**|**Definition**|
|---|---|
|Tenant|A mess/canteen/hostel business entity;a row in the tenants table.|
|Global user/Identity|A single users row representingoneperson,independent of anytenant.|
|Membership|The association between a user and a tenant, modeled as users.tenant_id + users.role in this<br>release.|
|Commerce API|The versioned HTTP API (/api/v1/*) owned by mealiez-online-ordering: marketplace, cart,<br>checkout,orders,subscriptions,wallet, payments,coupons,ratings.|



Page 7 of 46 

Mealiez Platform – SRS v3.0 (Risk-Remediated Edition) 

|**Term**|**Definition**|
|---|---|
|ERP|The existing business-management application (app.mealiez.in): inventory, attendance, kitchen,<br>reports,staff,and the new Online Orderingmodule.|
|RLS|PostgreSQL Row-Level Security— theplatform'sprimarydatabase-layer authorization boundary.|
|MVP/Phase 1|The release scoped bythis document(Section 15.1).|
|JWT|JSON Web Token issued by Supabase Auth; carries app_metadata.tenant_id and<br>app_metadata.role.|
|SSO|Single sign-on — one authenticated session recognized across order.mealiez.in and<br>app.mealiez.in.|
|FR / NFR / SR|Functional Requirement / Non-Functional Requirement / System Requirement — identifiers used<br>throughout this document.|
|TC|Test Case identifier, used in Section 12 and cross-referenced in the traceability matrix (Appendix<br>B).|



##### **1.6 References** 

- 01 — Current Architecture Audit (Mealiez production codebase reverse-engineering report, 2026-07-10). 

- Mealiez Student and Mess Owner Onboarding Flow (user-flow diagram: order.mealiez.in registration → marketplace → dashboard). 

- Internal architecture planning thread, 7–12 July 2026 (clone-and-extend decision, identity/schema decision, Commerce API decision). 

- Mealiez SRS v1.0 (predecessor document; this version supersedes it and adds system requirements, test cases, and the deployment plan). 

##### **1.7 Document Conventions** 

Requirement identifiers follow the pattern FR-<AREA>-<n> for functional requirements, NFR-<AREA>-<n> for nonfunctional requirements, SR-<AREA>-<n> for system/environment requirements, and TC-<AREA>-<n> for test cases. Every FR/NFR/SR in this document is traceable to at least one TC in Section 12 and Appendix B. The keywords shall, should, and may are used per common SRS convention: shall denotes a mandatory requirement, should a strong recommendation, and may an optional allowance. 

Page 8 of 46 

Mealiez Platform – SRS v3.0 (Risk-Remediated Edition) 

#### **1.8 Executive Summary** 

Mealiez is validating a second revenue line — a consumer marketplace and online-ordering product — on top of its existing mess/canteen ERP. The engineering strategy chosen prioritizes time-to-market over architectural purity: clone the proven ERP codebase into a new repository (mealiez-online-ordering), keep one Supabase project and one identity system, and connect the two applications with a small, versioned HTTP contract (the Commerce API) rather than a shared backend service or a database-level integration. 

The single structural change to the production database is making users.tenant_id nullable, which lets a person exist as a global identity before joining any mess — everything else is additive: new commerce-domain tables, a join_mess() RPC, and a small set of new guards and redirects. No existing ERP table, RLS policy, or route group is modified. 

This document's engineering commitment is: ship the MVP scope in Section 15.1 behind feature flags, prove the model with a pilot tenant before broad rollout (Section 13.4), and defer the more expensive architectural investments — a shared NestJS backend, multi-mess membership, a native rewrite — to a later phase funded by the marketplace's own revenue (Section 15). 

##### **1.9 Roles and Responsibilities (RACI Summary)** 

|**Activity**|**Responsible**|**Accountable**|**Consulted**|**Informed**|
|---|---|---|---|---|
|Identity/schema change(Section 4)|Backend engineer|Tech lead|DBA/architect|Whole team|
|Commerce API implementation<br>(Section 8)|mealiez-online-<br>orderingteam|Tech lead|ERP team (contract<br>shape)|Product|
|ERP Online Ordering module (Section<br>6)|<br>mealiez-saas team|Tech lead|Design|Product|
|Testplan execution(Section 12)|QA|QA lead|Engineering|Product,Tech lead|
|Deployment/cutover (Section 13)|DevOps/release<br>owner|Tech lead|QA, Product|Whole team|
|Paymentgatewayselection(OI-1)|Product|Founder/CTO|Engineering,Finance|Whole team|
|Cross-repo / RLS / payment-path<br>review (backup reviewer, RA-29)|Second engineer<br>(named, not solo Tech<br>Lead)|<br>Tech lead|Tech lead|Whole team|



|~~2~~|
|---|



Page 9 of 46 

Mealiez Platform – SRS v3.0 (Risk-Remediated Edition) 

#### **1.10 Changelog — v2.0 to v3.0 (Risk-Remediated Edition)** 

This revision incorporates all 31 findings from the independent QA/Architecture Risk & Complexity Audit conducted against v2.0 (finding IDs RA-01 through RA-31). Every finding is now closed by a specific requirement, schema change, or test case in this document; the full mapping is in Appendix E (Risk Remediation Traceability Matrix). At a glance, the fixes fall into five groups: 

- Authorization boundary: the Commerce API's request-scoping model is now explicit (Section 8.2) — caller-JWTscoped clients for all user/tenant paths, service-role reserved for the payment webhook only, with hand-written checks there (RA-01). 

- Concurrency and financial integrity: atomic stock decrement at checkout, a transactional payment webhook, a uniqueness constraint on active subscriptions, and an explicit order-status state machine (RA-05, RA-14, RA-15, RA-19, RA-22). 

- Session and cookie security: a scoped, governed cross-subdomain cookie policy with an explicit SameSite/CSRF stance, and forced session invalidation on both join and cancellation (RA-02, RA-09, RA-10, RA-11). 

- Test coverage: dedicated concurrency, cookie-security, and negative-path test categories added to Section 12, and a concrete load-test methodology added in the new Section 16 (RA-12, RA-13, RA-17, RA-18). 

- Everything else: refund requirements, contract-versioning policy, RLS helper NULL-audit, geospatial indexing, GST/compliance open item, and CI/type-check policy (remaining RA-xx items, see Appendix E). 

##### **1.11 What Changed for the 1,000-Concurrent-User Target** 

The predecessor document scoped performance to ≤ 500 concurrent consumers (v2.0 NFR-PERF-1). This revision raises that target to 1,000 concurrent consumers and adds the infrastructure required to make that target credible rather than aspirational: a mandated Postgres connection-pooling strategy, a caching layer for the read-heavy marketplace path, and a load-test plan with a stated tool, dataset, and pass/fail threshold. See the new Section 16, Capacity & Load Readiness. 

Page 10 of 46 

Mealiez Platform – SRS v3.0 (Risk-Remediated Edition) 

#### **2. Overall Description** 

##### **2.1 Product Perspective** 

Mealiez becomes two coordinated Next.js 14 applications sharing one Supabase project (Postgres + Auth + Storage + Edge Functions): 

|`Shared Supabase Auth`<br>`|`|
|---|
|<br>`Shared PostgreSQL DB (RLS-enforced)`<br>`|`<br>`+----------------+----------------+`<br>`|                                 |`<br>`order.mealiez.in                 app.mealiez.in`<br>`mealiez-online-ordering          mealiez-saas (existing, modified)`|
|`Marketplace / Consumer UI        ERP Dashboard / Business UI`|
|`Commerce API (/api/v1/*)         Online Ordering module (API consumer)`<br>`|                                 |`|
|<br>`+------------- HTTP only ---------+`|



app.mealiez.in never reads or writes commerce tables directly — it calls order.mealiez.in/api/v1/* with the caller's Supabase JWT and treats the response as the source of truth. This preserves the ERP's existing RLS/guard model without modification beyond what Section 4 and Section 6 specify. 

##### **2.2 Product Functions (Summary)** 

- Global registration/login shared by both applications — one identity, no separate consumer auth system. 

- Consumer marketplace: browse/search nearby messes, view details/menus/ratings, subscribe to a plan. 

- Online ordering: cart, checkout, payment, order tracking, order history. 

- Wallet, coupons, and provider-agnostic payments supporting the ordering flow. 

- Mess-owner-side Online Ordering dashboard module inside the existing ERP, fed entirely by the Commerce API. 

- Seamless SSO redirect of a subscribed member into the ERP's existing Member Dashboard, unchanged in behavior from today. 

##### **2.3 User Classes and Characteristics** 

|**User Class**|**tenant_id**|**role**|**Primary Surface**|**Technical Sophistication**|
|---|---|---|---|---|
|Prospective / unsubscribed<br>consumer|NULL|member|order.mealiez.in|Low — general public, mobile-first|
|Subscribed mess member|set|member|order.mealiez.in + app.mealiez.in<br>(SSO)|Low — general public, mobile-first|
|Mess owner/admin|set|admin|app.mealiez.in|Medium — small business operator|
|Manager/staff|set|manager|app.mealiez.in|Medium|
|Platform super admin|n/a|super_adm|in<br>app.mealiez.in/super/*|High — Mealiez internal team|



##### **2.4 Operating Environment** 

Both applications: Next.js 14 (App Router), TypeScript 5.x, Supabase JS SDK (@supabase/ssr, @supabase/supabasejs), deployed as separate builds of separate repositories pointed at the same Supabase project via shared environment variables. Consumer-facing surfaces must render correctly on modern mobile browsers (Chrome/Safari, last 2 major versions) and desktop browsers (Chrome, Edge, Safari, Firefox, last 2 major versions), consistent with the existing PWA's supported-browser posture. 

##### **2.5 Design and Implementation Constraints** 

Page 11 of 46 

Mealiez Platform – SRS v3.0 (Risk-Remediated Edition) 

- No new database or auth provider — one Supabase project serves both apps (Rule: share the database). 

- No duplicated business logic across repos for pricing, subscription validation, or attendance/inventory rules; if temporarily copied for speed, it must be isolated behind a named service so it is mechanically extractable later. 

- Backend implementation is Next.js Route Handlers for this release; NestJS is an explicit future phase, not a v1 dependency (Section 15). 

- The ERP repository's existing route groups, guards, and RLS policies must not be broken by the schema change in Section 4. 

- All new Commerce API endpoints must be namespaced /api/v1/... from first deployment (Section 8.1). 

##### **2.6 Assumptions and Dependencies** 

- Supabase Auth JWT cookies can be shared across order.mealiez.in and app.mealiez.in via a common parentdomain cookie configuration (.mealiez.in) — validated as SR-ENV-4 / TC-SSO-1. 

- A payment gateway (e.g., Razorpay or equivalent PCI-DSS-compliant provider) is available for integration behind /api/v1/payments; provider selection does not change this SRS's contract shape. 

- The existing tenant_features feature-flag mechanism is reused, unchanged, to gate the new Online Ordering module per tenant. 

##### **2.7 Carried-Forward Business Rules** 

**RULE-1** Business logic (pricing, subscription validation, attendance rules) must not be duplicated with divergent implementations across the two repositories. 

**RULE-2** Both applications operate on the same Supabase project/database. No second database is introduced. 

**RULE-3** Authentication stays unified — one Supabase Auth identity per person, no parallel consumer auth system. 

**RULE-4** The two applications are separated by route/deployment, not by duplicating logic for the same domain concept. 

Page 12 of 46 

Mealiez Platform – SRS v3.0 (Risk-Remediated Edition) 

#### **3. System Architecture** 

##### **3.1 Repository Topology** 

|**Repository**|**Deployment**|**Owns**|
|---|---|---|
|mealiez-saas (existing, modified)|app.mealiez.in|Inventory, attendance, kitchen, recipes, CRM, analytics, reports,<br>staff, settings, super-admin panel, and the new Online Ordering<br>dashboard module(consumer of Commerce API only).|
|mealiez-online-ordering (new)|order.mealiez.in|Landing page, marketplace, mess discovery, consumer<br>registration/auth entry, subscriptions, cart, checkout, orders, wallet,<br>payments, coupons, ratings/reviews, and the Commerce API<br>(/api/v1/*)that both apps consume.|



##### **3.2 Architecture Decision Record — Backend Framework** 

Decision: Next.js Route Handlers, not NestJS, for this release. Rationale: for a small team on a fast timeline, standing up a new backend framework, a new deployment, and a big-bang integration effort would delay market validation without a v1 benefit. Endpoints are treated as a first-class backend (not page helpers) and versioned from day one specifically so the external contract can migrate to NestJS later without either frontend changing meaningfully (Section 15). 

##### **3.3 Architecture Decision Record — Repository Strategy** 

Decision: clone mealiez-saas into mealiez-online-ordering and strip non-consumer routes, rather than a full monorepo/shared-package refactor. Rationale: reuses proven auth plumbing, Supabase client setup, and UI primitives (shadcn/ui, Tailwind config, Capacitor scaffolding) instead of rebuilding them from scratch. The two repos are treated as a temporary product branch (Section 15), governed by the four rules in Section 2.7. 

##### **3.4 Commerce API Contract Principle** 

order.mealiez.in is not “the marketplace calling the ERP,” and app.mealiez.in is not “the ERP calling the marketplace.” Both are clients of a Commerce API that happens to be implemented inside the mealiez-online-ordering repository today. Endpoints are versioned (/api/v1/...) so the implementation can move to api.mealiez.in and later to NestJS without changing the contract either frontend depends on (Section 8). 

##### **3.5 Logical Component View** 

###### **3.5.1 mealiez-online-ordering components** 

- Public marketplace pages (SSR) — mess discovery, search, detail. 

- Consumer auth entry (registration/login, shared Supabase Auth). 

- Cart/checkout/orders client UI + server actions. 

- Account area — profile, subscriptions, wallet, order history. 

- Commerce API route handlers (app/api/v1/*) — first-class backend surface. 

- Payment provider adapter (isolated module, swappable). 

###### **3.5.2 mealiez-saas components (new/changed only)** 

- Online Ordering sidebar module (feature-flagged). 

- services/commerce.ts — Commerce API client SDK. 

- requireTenantMembership() guard (lib/auth/guards.ts). 

- Updated middleware.ts / DeviceRedirector.tsx for the tenant_id = NULL branch. 

Page 13 of 46 

Mealiez Platform – SRS v3.0 (Risk-Remediated Edition) 

##### **3.6 Deployment Topology** 

```
Internet
```

```
   |
   +--> DNS: order.mealiez.in --> mealiez-online-ordering (Netlify/Vercel deployment)
   +--> DNS: app.mealiez.in   --> mealiez-saas (Netlify/Vercel deployment, existing)
                                        |
                                        v
                          Shared Supabase Project (single region)
                          - Postgres (RLS enforced)
                          - Auth (cookie domain: .mealiez.in)
                          - Storage (avatar bucket, existing; new: menu-images, cover-images)
                          - Edge Functions (existing: process-attendance-schedules)
                                        |
                                        v
                          Third-party: Payment Gateway, Resend Email
```

##### **3.7 Component Responsibility Matrix** 

|**Component**|**Repository**|**Responsibility**|**Talks To**|
|---|---|---|---|
|Marketplace UI|mealiez-online-ordering|Discovery,search,mess detail rendering|Commerce API(internal)|
|Consumer Auth Entry|mealiez-online-ordering|Registration/login via Supabase Auth|Supabase Auth|
|Cart/Checkout UI|mealiez-online-ordering|Cart state, checkout flow, payment<br>initiation|Commerce API, Payment<br>gateway|
|Commerce API (route handlers|)<br>mealiez-online-ordering|Authoritative commerce logic and data<br>access|Supabase Postgres,<br>Paymentgateway,Resend|
|Online Ordering Module|mealiez-saas|Staff-facing order/menu management<br>UI|services/commerce.ts|
|services/commerce.ts (SDK)|mealiez-saas|Single integration point to Commerce<br>API|Commerce API (HTTP)|
|requireTenantMembership<br>guard|mealiez-saas|Blocks unsubscribed users from ERP<br>routes|Supabase Auth (JWT)|
|Existing ERP modules<br>(unchanged)|mealiez-saas|Inventory, attendance, kitchen, reports,<br>staff|<br>Supabase Postgres (direct,<br>existing pattern)|



##### **3.8 Key Sequence Flows (Narrative)** 

###### **3.8.1 Consumer registration and marketplace browse** 

User visits order.mealiez.in → registers via Supabase Auth (signUp) → a users row is created with tenant_id = NULL, role = 'member' → user browses marketplace pages served by SSR reading listed tenants → no ERP interaction occurs at this stage. 

###### **3.8.2 Subscription (join mess)** 

User selects a mess and plan → checkout/payment completes → API calls join_mess(user_id, tenant_id) → users.tenant_id and role are set → client forces supabase.auth.refreshSession() → subscriptions row created → user is redirected to app.mealiez.in Member Dashboard using the shared session (no re-login). 

###### **3.8.3 Order placement** 

Subscribed or one-off consumer adds items to cart (scoped to one tenant) → checkout creates an order → payment provider adapter processes payment → order status begins at ‘placed’ → mess staff update status from the ERP's Online Ordering module, which calls PATCH /api/v1/orders/:id/status through services/commerce.ts. 

###### **3.8.4 Cross-domain SSO** 

Because order.mealiez.in and app.mealiez.in are different subdomains of mealiez.in, Supabase auth cookies are issued against the shared parent domain so that a session established on one subdomain is recognized on the other without a second login prompt (Section 4.7, Section 8.4). 

Page 14 of 46 

Mealiez Platform – SRS v3.0 (Risk-Remediated Edition) 



Page 15 of 46 

Mealiez Platform – SRS v3.0 (Risk-Remediated Edition) 

#### **4. Identity, Membership and Authentication** 

##### **4.1 Problem Statement** 

The existing ERP's identity model assumes a user exists because a mess owner created or invited them (users.tenant_id NOT NULL, set at creation). The new platform requires a user to exist independently and only later, optionally, join a mess. A full global-identity/tenant-membership join table was considered and rejected for this release in favor of a single, minimal, additive schema change that preserves the current JWT/RLS model. 

##### **4.2 Schema Change (the entire structural change required)** 

```
ALTER TABLE users ALTER COLUMN tenant_id DROP NOT NULL;
```

Because get_tenant_id() and existing RLS policies compare tenant_id = <jwt tenant_id>, a user row with tenant_id = NULL automatically fails every tenant-scoped RLS check (NULL = anything evaluates to NULL/false in PostgreSQL). Deny-by-default for unsubscribed consumers is a side effect of existing policies, not new code. 

##### **4.3 User States** 



<!-- Start of picture text -->
State role tenant_id Access<br>Registered, not subscribed member NULL order.mealiez.in only — login, browse<br>marketplace, order food, view profile/orders.<br>Subscribed member member <tenant uuid> order.mealiez.in ordering + redirected into<br>app.mealiez.in Member Dashboard.<br>Mess owner admin <tenant uuid> app.mealiez.in ERP, unchanged from current<br>behavior.<br>4.4 Functional Requirements — Identity<br>FR-ID-1   The system shall allow account registration on order.mealiez.in without requiring an associated tenant.<br>FR-ID-2   The system shall provide a join_mess(user_id, tenant_id) RPC that sets tenant_id and role='member' on an<br>meanie existing user row when a subscription/checkout completes, mirroring the shape of the existing onboard_new_tenant z<br>RPC but operating on an existing identity rather than creating one. [Fixes RA-19] join_mess() shall execute the<br>users.tenant_id update and the subscriptions row insert inside a single database transaction, and subscriptions shall<br>carry a partial unique index on (user_id) WHERE status='active' so the database itself rejects a second concurrent<br>active membership rather than relying on application-level checking alone.<br><!-- End of picture text -->

**FR-ID-3** The existing onboard_new_tenant RPC (owner path) shall be extended with a branch for “existing global user creates a business,” in addition to its current “brand-new signup” path. 

**FR-ID-4** After join_mess (or any server-side tenant_id/role change), the client shall force a session refresh (supabase.auth.refreshSession()) or re-authentication before relying on app_metadata.tenant_id, since the JWT caches this value at sign-in. 

**FR-ID-5** app.mealiez.in shall introduce a requireTenantMembership() guard, distinct from the existing requireAuth(), that redirects an authenticated-but-unsubscribed user (tenant_id NULL) to order.mealiez.in's marketplace rather than rendering a dashboard. 

**FR-ID-6** DeviceRedirector / middleware on both applications shall support a third branch — authenticated with tenant_id NULL — in addition to the existing unauthenticated and authenticated-with-tenant branches. 

**FR-ID-7** Subscription cancellation or expiry shall clear users.tenant_id (or otherwise revoke ERP access per the policy decided in Open Item OI-3) without deleting the underlying global identity or order history. 

**FR-ID-8** [Fixes RA-02] On subscription cancellation/expiry, the system shall force-invalidate the affected session server-side (or force a client-side refreshSession() at the point of cancellation, mirroring FR-ID-4) so a previously cached JWT cannot continue to grant ERP access until natural token expiry. 

Page 16 of 46 

Mealiez Platform – SRS v3.0 (Risk-Remediated Edition) 

**FR-ID-9** [Fixes RA-03] requireTenantMembership() shall have two explicitly defined behaviors depending on context: for page routes, redirect an unsubscribed user (tenant_id NULL) to order.mealiez.in's marketplace; for API routes, return HTTP 403 with error code NOT_A_MEMBER rather than attempting a redirect. Both behaviors are covered by dedicated test cases (Section 12.4). 

##### **4.5 Acknowledged Limitation** 

This model supports exactly one active mess membership per user at a time (a single tenant_id column, not a set). This matches the observed user flow (subscribe to one mess) and is deferred, not blocked: a future tenant_members join table can be introduced without reworking this phase's RLS or guards if multi-mess-at-once membership ever becomes a real requirement. 

##### **4.6 Session and JWT Lifecycle** 

Supabase issues a JWT at sign-in containing app_metadata.tenant_id and app_metadata.role, cached client-side and refreshed periodically. Any server-side mutation of these claims (join_mess, subscription cancellation, invite acceptance) does not retroactively update a JWT already in the client's possession — the client must explicitly refresh. This is the single most important operational detail in the identity model and is covered by TC-ID-4 in Section 12. 

##### **4.7 Cross-Domain SSO Strategy** 

Supabase's sb-* auth cookies must be issued with Domain=.mealiez.in (not scoped to a single subdomain) so a session established on order.mealiez.in is recognized by app.mealiez.in and vice versa, enabling the redirect described in FRSUB-2 (Section 5) without a second login. This is configuration, not new code, but must be validated against both apps' Supabase client setup (lib/supabase/server.ts, lib/supabase/middleware.ts) before broader feature work begins — see SR-ENV-4 and TC-SSO-1. 

###### **4.7.1 Cookie Governance [Fixes RA-09, RA-10]** 

Because a Domain=.mealiez.in cookie is readable by any current or future subdomain of mealiez.in, the following governance rules apply and are treated as hard requirements, not configuration suggestions: 

**NFR-SEC-6** Every subdomain provisioned under mealiez.in (staging, marketing, or any future subdomain) shall meet the same security baseline as the two production applications — HTTPS-only, no third-party script injection without review, and no subdomain shall be granted DNS delegation to a party outside the engineering team. 

**NFR-SEC-7** Auth cookies shall be issued with Secure, HttpOnly, and SameSite=Lax attributes at minimum. SameSite=Lax (not None) is selected because the SSO redirect (3.8.2, 3.8.4) is a top-level navigation, which Lax permits, while still blocking the cookie from being attached to cross-site subrequests — closing the CSRF vector RA-10 identified. 

**NFR-SEC-8** All state-changing Commerce API requests (POST/PATCH/DELETE) shall require the Authorization: Bearer header in addition to any cookie present, and shall not accept cookie-only authentication for mutations, so that CSRF via cookie-riding is not viable even under the shared-cookie-domain model. 

###### **4.7.2 Cookie-Domain Rollback Consequence [Fixes RA-11]** 

If the .mealiez.in cookie-domain configuration must be reverted for any reason after launch, all previously issued cross-domain sessions become invalid and affected users will need to re-authenticate once. This is an accepted, documented consequence, not an open unknown — it is restated in the Rollback Plan (Section 13.6). 

Page 17 of 46 

Mealiez Platform – SRS v3.0 (Risk-Remediated Edition) 

#### **5. Functional Requirements — mealiez-online-ordering (order.mealiez.in)** 

##### **5.1 Marketplace** 

Actors: anonymous visitor, registered consumer. Preconditions: at least one tenant has is_listed = true. 

**FR-MKT-1** Display nearby/browsable messes to an authenticated or anonymous visitor (public read of listed tenants). 

**FR-MKT-2** Show mess detail pages: menu, plans/pricing, ratings, location, operating hours. 

**FR-MKT-3** Support search/filter by location, cuisine, price range, and rating. 

**FR-MKT-4** Tenants control marketplace visibility via a new tenants.is_listed flag (default false), set from the ERP's settings module. 

**FR-MKT-5** Marketplace listing pages shall be paginated (default page size 20) to remain performant as tenant count grows (see NFR-PERF-2). 

##### **5.2 Consumer Registration and Profile** 

**FR-ACC-1** A visitor can register with email/phone + password via Supabase Auth, creating a users row with tenant_id = NULL. 

**FR-ACC-2** A registered consumer can view/edit their profile (name, phone, avatar) from an Account area. 

**FR-ACC-3** A registered consumer can view their current membership status (none / subscribed to <mess name>). 

##### **5.3 Subscription (Join Mess)** 

**FR-SUB-1** A logged-in consumer can subscribe to a mess's plan, triggering payment and then join_mess(). 

**FR-SUB-2** [Fixes RA-04] On successful checkout, the subscription shall enter status='pending_confirmation' and the client shall display a brief “confirming your subscription” state. The redirect into app.mealiez.in's Member Dashboard via SSO shall occur only after the server confirms subscription status='active' following the payment webhook (Section 8.7/8.8) — never immediately on the client-side checkout call returning — so a user is never sent into a dashboard for a membership that is not yet confirmed. 

**FR-SUB-3** Subscription cancellation/expiry shall clear users.tenant_id (or mark the membership inactive per the policy in Open Item OI-3) so ERP access is revoked without deleting the global identity. 

**FR-SUB-4** The system shall prevent a consumer from holding two simultaneous active subscriptions, consistent with the single-tenant_id limitation in Section 4.5, and shall present a clear error if attempted. 

##### **5.4 Cart, Checkout, Orders** 

**FR-ORD-1** A subscribed or one-off consumer can add menu items to a cart scoped to a single mess at a time. 

**FR-ORD-2** Checkout creates an order, applies coupons if present, and integrates with the selected payment gateway behind the /api/v1/payments boundary. 

**FR-ORD-3** Consumers can view order status and order history (/api/v1/orders, scoped to their own user_id). 

**FR-ORD-4** Mess owners/staff can update order status (placed → preparing → ready → delivered / cancelled) via the ERP's Online Ordering module, which calls PATCH /api/v1/orders/:id/status. 

**FR-ORD-5** The system shall prevent checkout of an empty cart and shall re-validate item availability at checkout time (an item may have gone unavailable since being added). 

**FR-ORD-6** [Fixes RA-05, RA-22] menu_items shall carry a nullable stock_qty column. Where stock_qty is set (finitecapacity items), checkout shall decrement it via a single atomic, row-locking statement (e.g., UPDATE menu_items SET stock_qty = stock_qty - :n WHERE id = :id AND stock_qty >= :n RETURNING stock_qty) rather than a separate readthen-write availability check, so two simultaneous checkouts of the last unit cannot both succeed. Where stock_qty is NULL, the item is treated as unlimited-availability by explicit design. 

Page 18 of 46 

Mealiez Platform – SRS v3.0 (Risk-Remediated Edition) 

**FR-ORD-7** [Fixes RA-08] Order status shall follow an explicit, server-enforced state machine: pending_payment → placed → preparing → ready → delivered, with cancelled reachable from pending_payment, placed, or preparing only. Any PATCH request for a transition not in this table shall be rejected with HTTP 409 and error code INVALID_STATUS_TRANSITION; validation occurs server-side regardless of what the UI allows. 

##### **5.5 Wallet, Payments and Coupons** 

**FR-WAL-1** Each consumer has a wallet balance usable at checkout; transactions are recorded in wallet_transactions. 

**FR-WAL-2** All payment provider interaction is isolated behind /api/v1/payments so the provider can be swapped without touching order/cart logic. 

**FR-WAL-3** A failed or pending payment shall not create a confirmed order; the order shall remain in a pending_payment state until the provider confirms success via webhook. 

**FR-WAL-4** [Fixes RA-14] Payment webhook processing shall update order status, record the wallet_transaction (if applicable), and mark coupon consumption inside a single database transaction, keyed idempotently on payments.provider_ref, so a crash or duplicate delivery mid-sequence cannot leave order/wallet/coupon state inconsistent with each other. 

**FR-WAL-5** [Fixes RA-15] Payment status success and failed are terminal states once set from a verified webhook; a later-arriving webhook event for the same provider_ref that would overwrite a terminal state (e.g., a delayed failed after success) shall be logged and discarded, not applied. 

**FR-WAL-6** [Fixes RA-16] Refunds may be initiated by tenant staff (via the ERP Online Ordering module) for an order in status placed, preparing, or ready, or by platform support for any order within a defined refund window. A refund transitions the order to cancelled (if not yet delivered) or leaves status unchanged with a linked refund record (if already delivered), and always credits wallet_transactions with type='credit' and ref=<order id>. 

**FR-CPN-1** A consumer can apply a valid, unexpired coupon code at checkout; invalid/expired codes are rejected with a clear message. 

##### **5.6 Ratings and Reviews** 

**FR-RVW-1** A consumer who has completed at least one order or subscription period with a mess can submit a rating and review, surfaced on the mess's marketplace detail page. 

**FR-RVW-2** A consumer may edit or delete only their own review; mess owners may respond to but not delete a consumer's review. 

##### **5.7 Notifications** 

**FR-NTF-1** The system shall notify a consumer (in-app, and email via the existing Resend integration) on order status changes and subscription confirmation. 

Page 19 of 46 

Mealiez Platform – SRS v3.0 (Risk-Remediated Edition) 

#### **6. Functional Requirements — mealiez-saas Modifications (app.mealiez.in)** 

##### **6.1 New Online Ordering Module** 

**FR-ERP-1** Add a new sidebar section “Online Ordering” visible to admin/manager roles, gated by a new online_ordering entry in tenant_features (default disabled, consistent with the existing feature-gate pattern for inventory_management, pre_meal_requests, etc.). 

**FR-ERP-2** The module shall display incoming online orders, order status controls, and basic online-order menu management — all rendered from data fetched via the Commerce API, never from local tables. 

**FR-ERP-3** The ERP shall not create tables for carts, orders, subscriptions, wallet, or payments — these remain exclusively owned by mealiez-online-ordering's schema domain even though both live in the same physical database. 

**FR-ERP-4a** The module shall show a real-time-ish (polling or Supabase Realtime subscription) count of new/unacknowledged online orders in the sidebar badge. 

##### **6.2 Commerce Client SDK** 

**FR-ERP-4** Introduce services/commerce.ts in mealiez-saas as the single integration point for all Commerce API calls (getOrders, updateOrderStatus, createMenu, getCustomers, etc.), replacing ad-hoc fetch() calls scattered through the module. 

<mark>`// services/commerce.ts export async function getOrders(tenantId: string) { /* GET /api/v1/orders */ } export async function updateOrderStatus(orderId: string, status: string) { /* PATCH /api/v1/orders/:id/status */ } export async function createMenu(payload: MenuInput) { /* POST /api/v1/menus */ } export async function getCustomers(tenantId: string)`</mark> <u><mark>`{ /* GET /api/v1/customers */ }`</mark></u> **FR-ERP-5** Every Commerce API call from the ERP shall forward the current user's Supabase access token as Authorization: Bearer <token>; the Commerce API re-validates identity, tenant membership, and role server-side. The ERP frontend is never trusted as the authorization boundary. ~~mealiez~~ **6.3 requireTenantMembership Guard** As specified in FR-ID-5, this guard is added to lib/auth/guards.ts alongside the existing 

requireAuth/requireAdmin/requireManager/requireSuperAdmin, following the same rank-check pattern already in use. 

##### **6.4 Redirect and Session Behavior** 

**FR-ERP-6** middleware.ts and DeviceRedirector.tsx shall be updated to route authenticated users with tenant_id = NULL to order.mealiez.in rather than /dashboard or /m/home. 

**FR-ERP-7** No changes are required to existing RLS policies, meal/attendance/inventory tables, or the (mobile)/(web)/(superadmin) route groups beyond the guard and redirect additions above. 

##### **6.5 Settings — Marketplace Listing Controls** 

**FR-ERP-8** The existing Settings module shall gain a Marketplace Listing panel where an admin toggles tenants.is_listed and edits description/cover_image/location fields consumed by FR-MKT-2. 

##### **6.6 Cross-Repo Logic Discipline [Fixes RA-28]** 

**FR-ERP-9** All pricing, discount, and coupon-total calculations shall be performed exclusively by the Commerce API (mealiez-online-ordering). The ERP shall never re-implement this calculation client-side, even for a read-only order- 

Page 20 of 46 

Mealiez Platform – SRS v3.0 (Risk-Remediated Edition) 

total display — it shall render the total returned by the API. This is the single mechanical safeguard against RULE-1 drift until Phase 2 (Section 15.2) extracts a shared service. 

**FR-ERP-10** [Fixes RA-24] Disabling the online_ordering feature flag for a tenant shall stop new cart/checkout activity for that tenant but shall not interrupt orders already in placed, preparing, or ready status — staff retain access to update in-flight orders to completion even while the flag is off. 



Page 21 of 46 

Mealiez Platform – SRS v3.0 (Risk-Remediated Edition) 

#### **7. Data Model** 

##### **7.1 Modified Table** 

|**Table**|**Change**|**Reason**|
|---|---|---|
|users|tenant_id: NOT NULL → NULLABLE|Allow an identity to exist before any mess<br>membership (Section 4).|



##### **7.2 New Commerce Tables — Detailed Schema** 

Unless otherwise noted, every table below also carries created_at timestamptz default now() and updated_at timestamptz default now() (updated via trigger, matching the existing platform convention). 

###### **7.2.1 plans** 

|**Column**|**Type**|**Notes**|
|---|---|---|
|id|uuid,PK|defaultgen_random_uuid()|
|tenant_id|uuid,FK → tenants.id|not null|
|name|text|e.g. “MonthlyFull Board”|
|price|numeric|not null|
|billing_cycle|text|monthly |weekly |one_time|
|is_active|boolean|default true|



###### **7.2.2 subscriptions** 

|**Column**|**Type**|**Notes**|
|---|---|---|
|id|uuid,PK|defaultgen_random_uuid()|
|user_id|uuid,FK → users.id|not null|
|tenant_id|uuid,FK → tenants.id|not null|
|plan_id|uuid,FK→ plans.id|not null|
|status|text|active|cancelled|expired|
|started_at|timestamptz|not null|
|ends_at|timestamptz|nullable|
|cancelled_at|timestamptz|nullable|



## ~~<u>N</u>~~ 

###### **7.2.3 menus** 

|**Column**|**Type**|**Notes**|
|---|---|---|
|id|uuid,PK|defaultgen_random_uuid()|
|tenant_id|uuid,FK→tenants.id|not null|
|name|text|e.g. “Lunch Menu”|
|is_active|boolean|default true|



###### **7.2.4 menu_items** 

|**Column**|**Type**|**Notes**|
|---|---|---|
|id|uuid,PK|defaultgen_random_uuid()|
|menu_id|uuid,FK→menus.id|not null|
|name|text|not null|
|price|numeric|not null|
|is_available|boolean|default true|
|stock_qty|integer, nullable|[Fixes RA-05, RA-22] NULL = unlimited; when set, decremented<br>atomicallyat checkoutper FR-ORD-6|
|image_url|text|nullable,Supabase Storage reference|



###### **7.2.5 carts** 

|**Column**|**Type**|**Notes**|
|---|---|---|
|id|uuid,PK|defaultgen_random_uuid()|
|user_id|uuid, FK → users.id|not null, one open cart per user (unique partial index WHERE<br>status='open')|
|tenant_id|uuid,FK→tenants.id|cart is single-mess scoped(FR-ORD-1)|
|status|text|open|converted|abandoned|



Page 22 of 46 

Mealiez Platform – SRS v3.0 (Risk-Remediated Edition) 

###### **7.2.6 cart_items** 

|**Column**|**Type**|**Notes**|
|---|---|---|
|id|uuid,PK|defaultgen_random_uuid()|
|cart_id|uuid,FK→carts.id|not null|
|menu_item_id|uuid,FK→menu_items.id|not null|
|qty|integer|not null,> 0|



###### **7.2.7 orders** 

|**Column**|**Type**|**Notes**|
|---|---|---|
|id|uuid,PK|defaultgen_random_uuid()|
|user_id|uuid,FK→users.id|not null|
|tenant_id|uuid,FK → tenants.id|not null|
|status|text|pending_payment | placed | preparing | ready | delivered |<br>cancelled|
|total|numeric|not null|
|coupon_id|uuid,FK→coupons.id|nullable|
|placed_at|timestamptz|nullable untilpayment confirmed|



###### **7.2.8 order_items** 

|**Column**|**Type**|**Notes**|
|---|---|---|
|id|uuid,PK|defaultgen_random_uuid()|
|order_id|uuid,FK→orders.id|not null|
|menu_item_id|uuid,FK→menu_items.id|not null|
|qty|integer|not null|
|unit_price|numeric|not null,snapshot at order time|



###### **7.2.9 wallets** 

|**Column**|**Type**|**Notes**|
|---|---|---|
|id|uuid,PK|defaultgen_random_uuid()|
|user_id|uuid,FK → users.id|unique,one walletper user|
|balance|numeric|not null,default 0|



# ~~<u>Z</u>~~ 

###### **7.2.10 wallet_transactions** 

|**Column**|**Type**|**Notes**|
|---|---|---|
|id|uuid,PK|defaultgen_random_uuid()|
|wallet_id|uuid,FK→wallets.id|not null|
|amount|numeric|not null|
|type|text|credit|debit|
|ref|text|order id or refund reference|



###### **7.2.11 payments** 

|**Column**|**Type**|**Notes**|
|---|---|---|
|id|uuid,PK|defaultgen_random_uuid()|
|order_id|uuid,FK→orders.id|not null|
|provider|text|e.g. razorpay|
|provider_ref|text|gatewaytransaction id,unique(idempotencykey)|
|status|text|initiated|success|failed|refunded|
|amount|numeric|not null|



###### **7.2.12 coupons** 

|**Column**|**Type**|**Notes**|
|---|---|---|
|id|uuid,PK|defaultgen_random_uuid()|
|tenant_id|uuid,nullable|null =platform-wide coupon|
|code|text|unique,not null|
|discount_type|text|percentage|flat|
|value|numeric|not null|
|expires_at|timestamptz|nullable|



Page 23 of 46 

Mealiez Platform – SRS v3.0 (Risk-Remediated Edition) 

###### **7.2.13 ratings_reviews** 

|**Column**|**Type**|**Notes**|
|---|---|---|
|id|uuid,PK|defaultgen_random_uuid()|
|user_id|uuid,FK→users.id|not null|
|tenant_id|uuid,FK→tenants.id|not null|
|rating|integer|1–5,not null|
|comment|text|nullable|
|owner_reply|text|nullable(FR-RVW-2)|



##### **7.3 Tenant Marketplace Fields** 

The existing tenants table gains marketplace-facing columns: is_listed (boolean, default false), description, cover_image_url, and location fields (lat/long or address) to support FR-MKT-1 through FR-MKT-3, without altering existing tenant management flows in the ERP. 

##### **7.4 Entity Relationship Summary** 



<!-- Start of picture text -->
users (1) — (0..1 active) subscriptions (n..1) tenants; users (1) — (0..1) carts (1) — (n) cart_items; users (1) — (n)<br>orders (1) — (n) order_items; orders (1) — (0..1) payments; users (1) — (1) wallets (1) — (n) wallet_transactions;<br>tenants (1) — (n) menus (1) — (n) menu_items; tenants (1) — (n) coupons; users (n) — (n) tenants via<br>ratings_reviews.<br>7.5 RLS Approach for Commerce Tables<br>Commerce tables are scoped two ways: tenant-side rows (menus, order visibility for staff) reuse the existing<br>get_tenant_id()/get_user_role() RLS functions unchanged; consumer-owned rows (cart, orders, wallet, subscriptions)<br>are scoped by auth.uid() = user_id, since a consumer accessing their own order is not necessarily a tenant member<br>with a role-ranked JWT claim. Both patterns coexist on the same table where relevant (e.g., orders visible to the<br>owning consumer AND to staff of the order's tenant).<br>mealiez -- Example: orders visible to owner OR tenant staff<br>CREATE POLICY orders_select ON orders FOR SELECT<br>USING (<br>  user_id = auth.uid()<br>  OR tenant_id = get_tenant_id()<br>);<br><!-- End of picture text -->

###### **7.5.1 Dual-Scoped Policy Discipline [Fixes RA-20]** 

**NFR-SEC-9** Every table combining tenant-scoped and user-owned access via an OR condition (orders, order_items) shall have its RLS policy written out explicitly and peer-reviewed individually — no policy is copy-pasted across tables without re-verifying both branches of the OR against that specific table's semantics. Each such table has a dedicated negative-test entry in Section 12 (not just a single representative example). 

###### **7.5.2 RLS Helper NULL-Input Audit [Fixes RA-21]** 

**NFR-SEC-10** get_tenant_id() and get_user_role() shall be explicitly unit-tested against a JWT with tenant_id = NULL (the new unsubscribed-consumer state introduced by Section 4.2) before this release ships, and the full existing ERP regression suite (Section 12.9) shall include at least one NULL-tenant test account, not only accounts exercising the new feature paths. This closes the risk that a helper function written for a pre-nullable tenant_id world behaves unpredictably on NULL input and silently regresses existing ERP RLS policies that were never touched by this project. 

##### **7.6 Indexing Strategy** 

- orders(tenant_id, status) — ERP incoming-orders list, filtered by status. 

- orders(user_id, placed_at desc) — consumer order history, paginated. 

Page 24 of 46 

Mealiez Platform – SRS v3.0 (Risk-Remediated Edition) 

- menus(tenant_id), menu_items(menu_id, is_available) — marketplace detail + cart validation. 

- subscriptions(user_id) UNIQUE partial index WHERE status='active' — [Fixes RA-19] database-enforced single active membership, not just an FR-level rule. 

- tenants(is_listed) partial index WHERE is_listed = true — marketplace listing query. 

- [Fixes RA-26] tenants(location) geospatial index (PostGIS earthdistance/cube extension, or a bounding-box index if PostGIS is unavailable on the hosting tier) — required before FR-MKT-1/3 “nearby mess” search ships, not added reactively after a performance incident. 

##### **7.7 Migration Execution Order** 

- 1. ALTER TABLE users (drop NOT NULL) — additive, zero downtime. 

- 2. Create new commerce tables and indexes, including the subscriptions active-membership unique index and the tenants geospatial index — additive, zero downtime. 

- 3. Add tenants marketplace columns and menu_items.stock_qty — additive, zero downtime. 

- 4. Create/replace RPCs (join_mess as a single transaction, updated onboard_new_tenant) — additive. 

- 5. Add new RLS policies on new tables only, peer-reviewed per Section 7.5.1 — no existing policy is altered. 

- 6. [Fixes RA-21] Run the NULL-tenant-JWT unit tests against get_tenant_id()/get_user_role() and the full existing ERP regression suite before promoting this migration set to production. 

##### **7.8 Storage Bucket Policy [Fixes RA-31]** 

**NFR-SEC-11** New Supabase Storage buckets introduced for this release (menu-images, cover-images) shall apply the same tenant-scoping discipline as table RLS — a tenant's staff may only write to paths scoped to their own tenant_id, and public read access is limited to buckets intentionally serving marketplace-public content. Uploads shall be validated for file type and a maximum size limit (e.g., 5MB) at upload time to prevent abuse. 

Page 25 of 46 

Mealiez Platform – SRS v3.0 (Risk-Remediated Edition) 

#### **8. External Interface Requirements — Commerce API** 

##### **8.1 Versioning and Conventions** 

All endpoints are namespaced /api/v1/... from initial launch. Requests and responses are JSON. Timestamps are ISO8601 UTC. Pagination uses ?page= and ?page_size= query params with { data, page, page_size, total } response envelopes for list endpoints. 

###### **8.1.1 Contract Compatibility Policy [Fixes RA-06]** 

**NFR-MAINT-4** Because mealiez-online-ordering and mealiez-saas deploy independently (NFR-SCALE-2), changes to /api/v1/* shall be additive-only within v1 (new optional fields, new endpoints) — no field removal, type change, or required-field addition to an existing v1 response without a version bump to /api/v2/*. Both repositories' CI shall run automated contract tests against a shared schema definition (e.g., a checked-in OpenAPI/Zod schema in both repos, or a generated client) so a breaking change is caught in CI before it reaches a deployed environment, not discovered by the ERP failing at runtime. 

##### **8.2 Authentication and Request-Scoping [Fixes RA-01]** 

Every request carries Authorization: Bearer <supabase_access_token>. The API independently validates identity, tenant membership, and role — it never trusts tenant_id or role claims asserted by the calling frontend, only the verified JWT. Unauthenticated requests to consumer-owned or tenant-owned endpoints return 401; authenticated but unauthorized requests return 403. 

**NFR-SEC-12** All Commerce API route handlers, with the sole exception of the payment webhook (8.7), shall construct their Supabase client using the caller's forwarded JWT (an anon-key client authenticated as that user), not the servicerole key — so RLS is actually enforced on every query the handler makes, and the “RLS as defense-in-depth” posture stated throughout this document (NFR-SEC-2) is true in practice, not just in policy text. 

**NFR-SEC-13** The payment webhook handler is the only route permitted to use the service-role key (it has no end-user JWT to forward, since the caller is the payment provider). Because this bypasses RLS, the handler shall perform its own explicit, hand-written authorization checks (verify the order belongs to the tenant/user referenced in the payload) before any write, and its code path shall be flagged for mandatory second-reviewer sign-off (see RACI, Section 1.9). 

##### **8.3 Standard Error Format** 

```
{ "error": { "code": "ORDER_NOT_FOUND", "message": "Order does not exist or is not visible to this
user." } }
```

###### **8.3.1 Error Code Reference [Fixes RA-07]** 

|**HTTP Status**|**Error Code**|**Meaning / When Returned**|
|---|---|---|
|401|UNAUTHENTICATED|Missingor invalid/expired Bearer token.|
|403|NOT_A_MEMBER|Authenticated but tenant_id is NULL and the route requires<br>membership (mirrors FR-ID-9).|
|403|FORBIDDEN_TENANT|Authenticated staff token does not match the resource's tenant_id.|
|404|ORDER_NOT_FOUND /<br>TENANT_NOT_FOUND /<br>ITEM_NOT_FOUND|Resource does not exist or is not visible to this caller.|
|409|OUT_OF_STOCK|Checkout attempted against a menu_item with insufficient stock_qty<br>(FR-ORD-6).|
|409|INVALID_STATUS_TRANSITION|Order status PATCH requests a transition not permitted by the state<br>machine(FR-ORD-7).|
|409|ALREADY_SUBSCRIBED|Consumer alreadyhas an active subscription(FR-SUB-4).|
|422|INVALID_COUPON|Coupon code does not exist,is expired,or is not applicable.|
|429|RATE_LIMITED|Request exceeds the limits in Section 8.6; Retry-After header<br>included.|



Page 26 of 46 

Mealiez Platform – SRS v3.0 (Risk-Remediated Edition) 

##### **8.4 Endpoint Specification** 

|**Endpoint**|**Method**|**Auth**|**Request**|**Response(200)**|
|---|---|---|---|---|
|/api/v1/marketplace|GET|Public|?q=&lat=&lng=&page=|{ data: Tenant[], page,<br>total}|
|/api/v1/marketplace/:tenantI|d<br>GET|Public|-|Tenant detail + menu<br>summary+ ratingavg|
|/api/v1/menus|GET|Public/Consumer|?tenantId=|MenuItem[]|
|/api/v1/menus|POST|Tenant staff(Bearer)|MenuItempayload|Created MenuItem|
|/api/v1/cart|GET|Consumer(Bearer)|-|Cart with items|
|/api/v1/cart|POST|Consumer(Bearer)|{menuItemId, qty }|Updated Cart|
|/api/v1/cart|PATCH|Consumer(Bearer)|{itemId, qty }|Updated Cart|
|/api/v1/checkout|POST|Consumer (Bearer)|{ cartId, couponCode? }|{ orderId, paymentIntent<br>}|
|/api/v1/orders|GET|Consumer or Tenant staff<br>(Bearer)|?tenantId= or own user|Order[]|
|/api/v1/orders/:id/status|PATCH|Tenant staff(Bearer)|{status}|Updated Order|
|/api/v1/subscriptions|POST|Consumer (Bearer)|{ tenantId, planId }|Subscription (triggers<br>join_mess)|
|/api/v1/subscriptions|GET|Consumer (Bearer)|-|Current subscription or<br>null|
|/api/v1/wallet|GET|Consumer (Bearer)|-|{ balance, transactions[]<br>}|
|/api/v1/payments/webhook|POST|Provider signature|Providerpayload|200 ack|
|/api/v1/refunds<br>|POST<br>|Tenant staff or platform<br>support(Bearer)<br>|{ orderId, reason }<br>|Refund record (FR-WAL-<br>6)<br>|
|/api/v1/customers<br>|GET<br>|Tenant staff (Bearer)<br>|?tenantId=<br>|Customer[] (online-order<br>customers)<br>|
|**8.5 Request/Respo**<br>**8.5.1 POST /api/v1/ch**<br>`Rt`<br>~~m~~|**nse Exa**<br>**eckout**<br>|**mples**<br>~~ea~~|~~l~~|~~ez~~|



```
// Request
```

```
POST /api/v1/checkout
Authorization: Bearer <token>
{ "cartId": "c1a2...", "couponCode": "WELCOME10" }
```

```
// Response 200
{
  "orderId": "o9f3...",
  "status": "pending_payment",
```

```
  "total": 342.00,
  "paymentIntent": { "provider": "razorpay", "clientSecret": "..." }
}
```

```
// Response 409 (stock race lost)
```

```
{ "error": { "code": "OUT_OF_STOCK", "message": "Item no longer available in requested quantity." } }
```

###### **8.5.2 POST /api/v1/subscriptions** 

```
// Request
POST /api/v1/subscriptions
Authorization: Bearer <token>
{ "tenantId": "t44c...", "planId": "p001..." }
```

```
// Response 200 (status pending_confirmation until webhook confirms — FR-SUB-2)
```

```
{
  "subscriptionId": "s772...",
  "status": "pending_confirmation",
  "redirectTo": null
}
```

Page 27 of 46 

Mealiez Platform – SRS v3.0 (Risk-Remediated Edition) 

###### **8.5.3 PATCH /api/v1/orders/:id/status** 

```
// Request (called from services/commerce.ts in the ERP)
PATCH /api/v1/orders/o9f3.../status
Authorization: Bearer <staff token>
{ "status": "preparing" }
```

```
// Response 200
{ "orderId": "o9f3...", "status": "preparing", "updatedAt": "2026-07-12T10:15:00Z" }
// Response 409 (invalid transition, e.g. delivered -> preparing)
{ "error": { "code": "INVALID_STATUS_TRANSITION", "message": "Cannot move from delivered to
preparing." } }
```

##### **8.6 Rate Limiting** 

Public marketplace endpoints are rate-limited per IP (e.g., 60 req/min) to protect against scraping/abuse; authenticated endpoints are rate-limited per user_id (e.g., 120 req/min). Exceeding the limit returns 429 with a RetryAfter header. See Section 16 for rate-limiting's role in the 1,000-concurrent-user capacity plan. 

##### **8.7 Payment Webhooks [Fixes RA-14, RA-15]** 

The payment provider's webhook is the sole source of truth for payment success/failure; the client-side checkout response is advisory only. /api/v1/payments/webhook verifies the provider's signature before mutating any order/payment row, and is idempotent against provider retries (keyed on provider_ref). Per FR-WAL-4, the order/wallet/coupon effects of a successful webhook are applied inside a single transaction. Per FR-WAL-5, success and failed are terminal states. 

##### **8.8 Cross-Subdomain Session Sharing (Interface Risk) [Governed per Section 4.7.1]** 

order.mealiez.in and app.mealiez.in are different subdomains; Supabase's sb-* auth cookies must be issued with a shared parent domain (.mealiez.in) for SSO redirects to work without forcing re-login. This is a configuration item to validate early (SR-ENV-4, TC-SSO-1), governed by the cookie-security requirements NFR-SEC-6 through NFR-SEC-8 in Section 4.7.1 — not an unmanaged risk. 

Page 28 of 46 

Mealiez Platform – SRS v3.0 (Risk-Remediated Edition) 

#### **9. Non-Functional Requirements** 

##### **9.1 Performance** 

**NFR-PERF-1** [Revised, was ≤ 500] Commerce API route handlers are stateless and horizontally scalable under the existing hosting pattern (no in-memory session state). The platform shall be designed and load-tested to sustain 1,000 concurrent consumers; see Section 16 for the connection-pooling, caching, and load-test plan that makes this target verifiable rather than aspirational. 

**NFR-PERF-2** Marketplace listing/search endpoints shall be paginated from launch (default 20/page) to avoid full-table scans as tenant count grows. 

**NFR-PERF-3** p95 API response time for read endpoints (marketplace, menus, orders list) shall be under 500ms under the 1,000-concurrent-consumer target load (Section 16.4). 

**NFR-PERF-4** Checkout/payment-initiation endpoint p95 shall be under 1.5s excluding third-party gateway latency, under the same target load. 

**NFR-PERF-5** [New, Section 16] All database access from Commerce API route handlers shall go through Supabase's connection pooler (Supavisor, transaction mode) rather than direct Postgres connections, to avoid connection exhaustion under concurrent serverless invocations. 

##### **9.2 Security** 

**NFR-SEC-1** The Commerce API must independently verify every request's JWT and never trust client-asserted tenant_id/role. 

**NFR-SEC-2** RLS remains the defense-in-depth layer under the API layer for all new commerce tables, enforced in practice via the JWT-scoped client pattern mandated in NFR-SEC-12 (Section 8.2), consistent with the existing platform's security posture. 

**NFR-SEC-3** Payment provider secrets/webhook signing keys are isolated to the /api/v1/payments boundary and never exposed to either frontend bundle (server-only, dynamic env access per existing convention). 

**NFR-SEC-4** All new server routes shall use the dynamic process.env[KEY] access pattern already established in the codebase to prevent Webpack from inlining secrets into client bundles. 

**NFR-SEC-5** Input validation on all Commerce API request bodies via Zod schemas, matching the existing lib/validations/ convention. 

Additional security requirements NFR-SEC-6 through NFR-SEC-13, covering cookie governance, CSRF posture, RLS request-scoping, and Storage bucket policy, are specified alongside their originating sections (4.7.1, 7.5, 7.8, 8.2) and consolidated in Appendix E. 

##### **9.3 Scalability** 

**NFR-SCALE-1** Database indexes (Section 7.6) shall be in place before launch, not added reactively after a performance incident. 

**NFR-SCALE-2** The Commerce API shall be deployable independently of the ERP so consumer-side traffic spikes (e.g., marketing campaigns) do not affect ERP availability. 

**NFR-SCALE-3** [New, Section 16] The marketplace read path (listing, search, tenant detail) shall be served through a caching layer (HTTP cache headers plus an in-memory or edge cache) so that read traffic at the 1,000-concurrent target does not translate 1:1 into database load. 

##### **9.4 Availability and Reliability** 

**NFR-AVAIL-1** Target uptime for both applications: 99.5% monthly, consistent with a single-region Supabase/hosting deployment. 

Page 29 of 46 

Mealiez Platform – SRS v3.0 (Risk-Remediated Edition) 

**NFR-AVAIL-2** Payment webhook processing shall be idempotent and retry-safe (Section 8.7), and transactional per FR-WAL-4. 

**NFR-AVAIL-3** Daily automated Supabase database backups shall be enabled and retained per the hosting plan's included window. 

##### **9.5 Maintainability** 

**NFR-MAINT-1** All ERP-to-Commerce-API calls go through services/commerce.ts (FR-ERP-4) so a future host/protocol change is a one-file edit. 

**NFR-MAINT-2** API versioning (Section 8.1) is mandatory from the first deployed endpoint, not retrofitted later. 

**NFR-MAINT-3** New commerce-domain migrations shall follow the existing numbered-migration-file convention already used in supabase/migrations/. 

**NFR-MAINT-4** See Section 8.1.1 — additive-only v1 contract policy with automated contract tests. 

**NFR-MAINT-5** [Fixes RA-25] Blocking lint and TypeScript type-check gates shall be enabled in CI for all new commerce-domain code paths in both repositories (Commerce API handlers, services/commerce.ts, and the Online Ordering module), even though the existing production CI configuration ignores build-time errors elsewhere. This is resolved as a requirement, not deferred as Open Item OI-4. 

##### **9.6 Usability and Accessibility** 

**NFR-UX-1** Consumer-facing pages on order.mealiez.in shall be mobile-first and usable one-handed, consistent with the existing mobile PWA's design language. 

**NFR-UX-2** Core marketplace and checkout flows shall meet WCAG 2.1 AA contrast and tap-target-size guidance. 

##### **9.7 Compliance** 

**NFR-COMP-1** Card/payment data shall never touch Mealiez servers directly; the chosen gateway must be PCI-DSS compliant and tokenize card data client-side or via hosted checkout. 

**NFR-COMP-2** Consumer personal data handling (name, phone, location) shall follow the same data-minimization posture as the existing ERP's member data. 

**NFR-COMP-3** [Fixes RA-27] Tax/GST invoicing applicability for consumer food-ordering transactions shall be reviewed with Product/Finance before the payment gateway integration (OI-1) is finalized, since invoicing requirements may affect the orders/payments schema (e.g., an invoice_number or tax_breakdown field). Tracked as Open Item OI-6 (Appendix D) pending that review. 

##### **9.8 Logging and Monitoring** 

**NFR-LOG-1** All Commerce API requests shall be logged with request id, user id (if authenticated), endpoint, status code, and latency, without logging payment card data or secrets. 

**NFR-LOG-2** Payment webhook failures and signature-verification failures shall trigger an alert (Section 13.7). 

**NFR-LOG-3** [Fixes RA-30] Order-status-change notifications (FR-NTF-1) shall be rate-limited/batched per recipient to avoid a notification burst (e.g., a bulk kitchen delay affecting many orders at once), and failed email sends shall be retried with a bounded backoff and moved to a dead-letter log after exhaustion rather than silently dropped. 

Page 30 of 46 

Mealiez Platform – SRS v3.0 (Risk-Remediated Edition) 

#### **10. System Requirements** 

##### **10.1 Development Environment** 

**SR-ENV-1** Node.js LTS (matching mealiez-saas's current version), npm, Supabase CLI for local DB emulation (project_id, DB port 54322, API port 54321, matching existing supabase/config.toml). 

**SR-ENV-2** Both repositories shall be runnable locally against a shared local Supabase instance (supabase start) with seed data covering: a listed tenant, a menu, a test consumer with tenant_id NULL, and a test consumer with an active subscription. 

##### **10.2 Staging Environment** 

**SR-ENV-3** A staging Supabase project (or a clearly isolated schema/branch) mirroring production migrations, with staging deployments of both order.mealiez.in and app.mealiez.in equivalents (e.g., staging-order.mealiez.in, stagingapp.mealiez.in) for pre-release verification (Section 12) and UAT. 

**SR-ENV-4** Cross-subdomain cookie sharing (.mealiez.in) shall be validated in staging before production cutover — this is the single highest-priority environment validation item (see Risk R-1, Section 14). 

##### **10.3 Production Environment** 

**SR-ENV-5** One production Supabase project shared by both deployments, per Rule RULE-2. 

**SR-ENV-6** Both applications deployed on the existing hosting pattern (Netlify/Vercel, per the current mealiez-saas configuration) as independent deployments of independent repositories. 

**SR-ENV-7** TLS/HTTPS enforced on both subdomains; HSTS enabled consistent with current production configuration. 

##### **10.4 Software and Tooling Requirements** 

|**Component**|**Requirement**|
|---|---|
|Framework|Next.js 14.x(AppRouter),React 18.x,TypeScript 5.x — matchingexistingstack|
|Database/Auth|Supabase(PostgreSQL,Auth,Storage,Edge Functions)— single sharedproject|
|Validation|zod,matchingexistinglib/validations/convention|
|Email|Resend(existingintegration,reused for order/subscription notifications)|
|Payments|PCI-DSS compliantgatewaywith webhook support(provider TBD,Open Item OI-1)|
|CI/CD|Existing build pipeline pattern (node scripts/inject-version.js && next build) reused for the new<br>repo|



##### **10.5 Third-Party Service Requirements** 

- Payment gateway account with sandbox/test mode for staging. 

- Resend account/API key (existing) reused, with a new sender identity if desired for consumer-facing emails (e.g., orders@notify.mealiez.in). 

- DNS control over mealiez.in to configure order.mealiez.in and the shared-cookie domain. 

##### **10.6 Environment Variables (New/Changed)** 

|**Variable**|**Repo**|**Purpose**|
|---|---|---|
|NEXT_PUBLIC_SUPABASE_URL|Both(shared value)|Supabaseproject API URL|
|NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY|Both(shared value)|Supabase anon key|
|SUPABASE_SECRET_KEY|Both (shared value, server-<br>only)|Service-role key|
|COMMERCE_API_BASE_URL|mealiez-saas|Base URL used by services/commerce.ts<br>(order.mealiez.in/api/v1)|
|PAYMENT_PROVIDER_SECRET /<br>WEBHOOK_SIGNING_KEY|mealiez-online-ordering|Payment gateway credentials, server-only|



Page 31 of 46 

Mealiez Platform – SRS v3.0 (Risk-Remediated Edition) 

|**Variable**|**Repo**|**Purpose**|
|---|---|---|
|AUTH_COOKIE_DOMAIN|Both|.mealiez.in — enables cross-subdomain SSO (Section<br>4.7)|





Page 32 of 46 

Mealiez Platform – SRS v3.0 (Risk-Remediated Edition) 

#### **11. UI/UX Requirements Overview** 

- **11.1 order.mealiez.in — Key Screens** 

- Landing / marketplace home (search, featured messes). 

- Mess detail (menu, plans, ratings, subscribe CTA). 

- Registration / login. 

- Cart / checkout / payment. 

- Order tracking / order history. 

- Account (profile, subscription status, wallet). 

##### **11.2 app.mealiez.in — New Screens** 

- Online Ordering: incoming orders list with status controls. 

- Online Ordering: online-menu management. 

- Settings: Marketplace Listing panel (is_listed toggle, description, cover image, location). 

##### **11.3 Design System Reuse** 

Both applications reuse the existing shadcn/ui component set, Tailwind configuration, and Inter font already established in mealiez-saas, so the consumer app is visually consistent with the ERP's mobile PWA without introducing a second design system. 

Page 33 of 46 

Mealiez Platform – SRS v3.0 (Risk-Remediated Edition) 

#### **12. Testing Strategy and Test Cases** 

##### **12.1 Testing Levels** 

- Unit tests — RPCs (join_mess, updated onboard_new_tenant), pricing/coupon calculation, wallet debit/credit logic. 

- Integration tests — Commerce API route handlers against a local Supabase instance, including RLS behavior. 

- Contract tests — services/commerce.ts against the live /api/v1 shape, to catch breaking changes early. 

- End-to-end (E2E) tests — full user journeys across both applications (registration → subscribe → SSO redirect → ERP dashboard). 

- Security tests — RLS bypass attempts, JWT tampering, cross-tenant data access attempts. 

- Performance tests — load test on marketplace and checkout endpoints against NFR-PERF targets. 

- User Acceptance Testing (UAT) — mess owner and consumer personas on staging. 

##### **12.2 Test Environment Strategy** 

Unit and integration tests run against the local Supabase CLI instance in CI. E2E, security, and performance tests run against the staging environment described in Section 10.2, which must mirror production migrations and cookiedomain configuration exactly. **12.3 Entry and Exit Criteria** Entry: all migrations from Section 7.7 applied to staging; seed data present. Exit: 100% of Critical/High priority test cases in this section pass; no open Sev-1/Sev-2 defects; UAT sign-off obtained per Section 12.9. **12.4 Test Cases — Identity and Authentication** **<mark>TC ID Description Steps (summary) Expected Result Priority</mark>** ~~<u>zamea</u>~~ i 

|Entry: all mig<br>cases in this<br>**12.4 Test**<br>**TC ID**<br>|rations from Section 7.7 a<br>section pass; no open Sev-<br>**Cases — Identity and**<br>**Description**<br>~~a~~|pplied to staging; seed data<br>1/Sev-2 defects; UAT sign-o<br>**Authentication**<br>**Steps (summary)**<br>~~m~~|present. Exit: 100% of Critica<br>ff obtained per Section 12.9.<br>**Expected Result**<br>~~e~~|l/High priority test<br>**Priority**<br>~~a~~|
|---|---|---|---|---|
|TC-ID-1<br>|Register new consumer, no<br>tenant assigned<br>|Register on order.mealiez.in with<br>new email<br>|users row created with tenant_id =<br>NULL,role = member<br>|Critical<br>|
|TC-ID-2|Unsubscribed consumer<br>cannot access ERP data|As TC-ID-1 user, query any<br>tenant-scoped table|RLS denies all rows (empty result),<br>no error leak|Critical|
|TC-ID-3|join_mess sets tenant_id and<br>role|Complete a subscription checkout|users.tenant_id and role updated;<br>subscriptions row created|Critical|
|TC-ID-4|Stale JWT after tenant_id<br>change|Complete subscription without<br>manual refresh|Client forces refreshSession(); new<br>JWT reflects tenant_id|Critical|
|TC-ID-5|requireTenantMembership<br>blocks unsubscribed user|As TC-ID-1 user, visit<br>app.mealiez.in/dashboard|Redirected to order.mealiez.in<br>marketplace,not dashboard|Critical|
|TC-ID-6|Existing owner onboarding<br>path unaffected|Register as a brand-new mess<br>owner(noprior identity)|Tenant + admin user created as in<br>currentproduction behavior|Critical|
|TC-ID-7|Existing global user becomes a<br>mess owner|As a subscribed consumer, create<br>a business|<br>New tenant created; owner<br>membership set on the existing<br>identity|High|
|TC-ID-8|Subscription cancellation<br>revokes ERP access|Cancel an active subscription|tenant_id cleared (or membership<br>marked inactive); ERP access denied<br>on next request|<br>High|
|TC-ID-9|[RA-03] Guard behavior differs<br>by route type|<br>Unsubscribed user hits an ERP<br>page route, then an ERP API<br>route directly|Page route redirects to<br>marketplace; API route returns 403<br>NOT_A_MEMBER|High|
|TC-ID-10|[RA-02] Session invalidated on<br>cancellation|Cancel subscription without a<br>manual client refresh|Cached JWT stops granting ERP<br>access without waiting for natural<br>expiry|High|



##### **12.5 Test Cases — Marketplace, Subscription, Ordering** 

Page 34 of 46 

Mealiez Platform – SRS v3.0 (Risk-Remediated Edition) 

|**TC ID**|**Description**|**Steps (summary)**|**Expected Result**|**Priority**|
|---|---|---|---|---|
|TC-MKT-1|Anonymous visitor sees listed<br>messes only|Load marketplace with mixed<br>listed/unlisted tenants|Only is_listed = true tenants appear|Critical|
|TC-MKT-2|Marketplace pagination|Seed > 20 listed tenants, load<br>page 2|Correct second page of results<br>returned|Medium|
|TC-ORD-1|Cart is single-tenant scoped|Add items from Mess A, then<br>attempt to add from Mess B|System blocks or clears cart per FR-<br>ORD-1 rule,with clear messaging|High|
|TC-ORD-2|Checkout blocks empty cart|Attempt checkout with 0 items|Checkout rejected with validation<br>error|Medium|
|TC-ORD-3|Checkout re-validates item<br>availability|Item goes unavailable after add-<br>to-cart,before checkout|Checkout fails gracefully, item<br>flagged as unavailable|High|
|TC-ORD-4|Order status update visible to<br>consumer in near-real-time|Staff updates order status in ERP|Consumer's order tracking view<br>reflects new status|High|
|TC-ORD-5|Payment webhook<br>idempotency|Provider sends the same<br>webhook twice|Order/payment state changes<br>exactly once, no duplicate wallet<br>credit|Critical|
|TC-ORD-6|Coupon validation|Apply expired coupon code|Rejected with clear error, order total<br>unaffected|<br>Medium|
|TC-WAL-1|Wallet balance updates on<br>refund|Trigger a refund on a completed<br>order|wallet_transactions records credit;<br>balance increases correctly|High|
|TC-SUB-1|[RA-04] SSO redirect gated on<br>webhook confirmation|Complete checkout; delay the<br>payment webhook artificially|User sees 'confirming' state, not<br>redirected until status=active post-<br>webhook|High|
|TC-ORD-7|[RA-08] Invalid status<br>transition rejected|Staff attempts delivered →<br>preparingvia PATCH|409 INVALID_STATUS_TRANSITION;<br>order status unchanged|Medium|
|TC-PAY-1|[RA-15] Out-of-order<br>webhook delivery|A delayed 'failed' webhook<br>arrives after a 'success' webhook<br>for the sameprovider_ref|<br>Terminal 'success' state is preserved;<br>late event logged and discarded|<br>High|
|TC-WAL-2<br>|[RA-16] Refund on an already-<br>|Staff initiates refund on a<br>|Order status unchanged, linked<br>|Medium<br>|
||delivered order<br>|delivered order<br>|refund record created, wallet<br>||
||||ditd<br>||
|**12.6 Tes**<br>**TC ID**<br>~~K~~|**t Cases — ERP Online**<br>**Description**<br>~~g~~|**Ordering Module and**<br>**Steps (summary)**<br>~~me~~|cree<br>**Commerce SDK**<br>**Expected Result**<br>~~au~~|**Priority**<br>~~e~~z|
|TC-ERP-1<br>|Feature flag gates Online<br>Orderingmodule<br>|Disable online_ordering flag for a<br>tenant<br>|<br>Sidebar section hidden for that<br>tenant's users<br>|High<br>|
|TC-ERP-2|ERP never queries commerce<br>tables directly|Code review / static check of ERP<br>repo|<br>No direct Supabase queries against<br>orders/cart/subscriptions tables<br>found outside services/commerce.ts|Critical|
|TC-ERP-3|Commerce API rejects<br>unauthenticated ERP calls|Call getOrders() with an<br>expired/invalid token|API returns 401; ERP surfaces a clear<br>re-authprompt|<br>Critical|
|TC-ERP-4|Staff can update order status<br>end to end|Staff clicks status transition<br>button|PATCH call succeeds; UI reflects new<br>state;consumer notified(FR-NTF-1)|<br>High|



##### **12.7 Test Cases — Cross-Domain SSO and Security** 

|**TC ID**|**Description**|**Steps (summary)**|**Expected Result**|**Priority**|
|---|---|---|---|---|
|TC-SSO-1|Session recognized across<br>subdomains|Log in on order.mealiez.in, then<br>navigate to app.mealiez.in|User is recognized without a second<br>loginprompt|<br>Critical|
|TC-SEC-1|Cross-tenant data isolation|Tenant A staff attempts to read<br>Tenant B's orders via API|403/empty result; no data leak|Critical|
|TC-SEC-2|JWT tampering rejected|Send a request with a manually<br>edited tenant_id claim|Server-side validation rejects the<br>token;RLS/API denyaccess|Critical|
|TC-SEC-3|Payment secrets not present<br>in client bundle|Inspect built client JS for both<br>apps|No payment provider secret/signing<br>key present|<br>Critical|
|TC-SEC-4|[RA-13] Logout on one<br>subdomain invalidates session<br>on the other|<br>Log in via SSO, then log out on<br>app.mealiez.in|order.mealiez.in session is also<br>invalidated on next request|High|
|TC-SEC-5|[RA-13] Auth cookie not<br>accessible to third-party script<br>context|<br>Attempt to read the sb-* cookie<br>via a script on a non-mealiez.in<br>origin|Cookie is not accessible<br>(Secure/HttpOnly enforced)|High|



Page 35 of 46 

Mealiez Platform – SRS v3.0 (Risk-Remediated Edition) 

|**TC ID**|**Description**|**Steps (summary)**|**Expected Result**|**Priority**|
|---|---|---|---|---|
|TC-SEC-6|[RA-10] CSRF via cookie-riding<br>blocked|Issue a state-changing request<br>from a third-party origin using<br>only the ambient cookie, no<br>Authorization header|Request rejected (401/403);<br>mutation requires Bearer token|High|



##### **12.8 Test Cases — Concurrency and Race Conditions [Fixes RA-12]** 

|**TC ID**|**Description**|**Steps (summary)**|**Expected Result**|**Priority**|
|---|---|---|---|---|
|TC-CONC-1|Simultaneous checkout of last<br>stock unit|Two clients checkout the same<br>menu_item with stock_qty=1 at<br>the same instant|Exactly one checkout succeeds; the<br>other receives 409 OUT_OF_STOCK|Critical|
|TC-CONC-2|Simultaneous subscribe-to-<br>two-tenants attempt|Same user fires two subscribe<br>requests to different tenants<br>concurrently|Exactly one subscription becomes<br>active; the other is rejected with<br>409 ALREADY_SUBSCRIBED (unique<br>index enforced)|Critical|
|TC-CONC-3|Simultaneous order-status<br>updates from two staff<br>sessions|Two staff members PATCH the<br>same order to different statuses<br>at once|State machine (FR-ORD-7) allows<br>only a valid sequential transition;<br>the losing request receives 409 or a<br>consistent final state, no corrupted<br>intermediate state|High|
|TC-CONC-4|Duplicate webhook delivery<br>under load|Payment provider redelivers the<br>same webhook concurrently with<br>itself(retrystorm)|<br>Idempotency on provider_ref<br>ensures exactly-once effect (ties to<br>TC-ORD-5)|Critical|



##### **12.9 Regression Suite and UAT Sign-off** 

The regression suite executed before every release includes, at minimum, all Critical-priority test cases above plus the existing mealiez-saas regression suite (attendance, inventory, RLS) to confirm zero impact from the guard/redirect changes in Section 6, run with at least one NULL-tenant test account per RA-21/NFR-SEC-10. UAT sign-off requires a mess owner persona completing tenant creation, listing, and one full order lifecycle, and a consumer persona completing registration, subscription, SSO redirect, and one full order, on staging, with no Critical/High defects open. 

[Fixes RA-18] In addition to the happy-path lifecycle, UAT sign-off requires at least one negative-path scenario per persona: a consumer experiencing a failed payment and a cancelled subscription, and a mess owner encountering an out-of-stock item at checkout and issuing a refund. Sign-off is not granted on happy-path completion alone. 

Page 36 of 46 

Mealiez Platform – SRS v3.0 (Risk-Remediated Edition) 

#### **13. Deployment Plan** 

##### **13.1 Branching and Release Strategy** 

Both repositories follow trunk-based development with short-lived feature branches, merged to main via pull request. Releases are cut from main and deployed to staging first, then production, per the gate in Section 12.3. 

##### **13.2 CI/CD Pipeline** 

- 1. [Fixes RA-25] Lint + type-check, blocking for all new commerce-domain code paths per NFR-MAINT-5 — this is resolved as a requirement, not left as an open recommendation, even though the existing production config ignores build-time errors elsewhere in the ERP. 

- 2. Unit + integration tests (Section 12.1) against a local Supabase instance spun up in CI, including the concurrency test suite (Section 12.8) and contract tests (Section 8.1.1). 

- 3. Build (node scripts/inject-version.js && next build) — reused pattern from mealiez-saas. 

- 4. Deploy to staging automatically on merge to main. 

- 5. Manual promotion to production after Section 12.3 exit criteria are met. 

##### **13.3 Database Migration Procedure** 

- Migrations are additive-only for this release (Section 7.7) — no destructive changes to existing tables beyond the single NOT NULL removal. 

- Apply migrations to staging first; run the full test suite (Section 12) against staging before promoting the same migration files to production. 

- Apply to production during a low-traffic maintenance window; the NOT NULL removal and new-table creation are expected to be near-instant and non-locking on the existing production data volume. 

- Rollback: because changes are additive, rollback is a matter of not routing traffic to the new code paths (featureflag off) rather than reverting schema; a documented down-migration is still maintained for each new migration file. 

##### **13.4 Deployment Sequence for Go-Live** 

- 1. Deploy mealiez-online-ordering to order.mealiez.in in a soft-launch (not linked from app.mealiez.in yet). 

- 2. Apply database migrations to production (Section 13.3). 

- 3. Validate cross-subdomain cookie/SSO behavior in production with an internal test account (TC-SSO-1 repeated in prod). 

- 4. Deploy the modified mealiez-saas (Online Ordering module + guards + redirects) with the online_ordering feature flag left disabled for all tenants. 

- 5. Enable the online_ordering feature flag for one pilot tenant; run the full order lifecycle end-to-end with real staff. 

- 6. Gradually enable the flag tenant-by-tenant; monitor per Section 13.7. If a flag is disabled mid-rollout for any tenant (incident response), in-flight orders continue to completion per FR-ERP-10 — only new cart/checkout activity stops. 

- 7. Announce marketplace publicly once a critical mass of tenants have is_listed = true. 

##### **13.5 DNS and Cookie Configuration Steps** 

- Provision order.mealiez.in DNS record pointing to the new deployment. 

- Configure Supabase Auth cookie domain as .mealiez.in on both applications' Supabase client setup (lib/supabase/server.ts, lib/supabase/middleware.ts) per FR from Section 4.7. 

Page 37 of 46 

Mealiez Platform – SRS v3.0 (Risk-Remediated Edition) 

- Verify HTTPS/TLS certificates cover both subdomains. 

##### **13.6 Rollback Plan [Scope Corrected per RA-23]** 

Rollback is genuinely low-risk only up to the point where a production user first registers with tenant_id = NULL. Before that point, rollback is achieved by disabling the online_ordering flag and/or reverting the deployed build — no data migration reversal is required, since no NULL-tenant data yet exists. 

After real consumers have registered with tenant_id = NULL and placed orders, the NOT NULL constraint cannot be cleanly restored without a data decision: either those users are assigned a placeholder tenant (semantically wrong) or blocked from the ERP entirely (a real functional regression for anyone who has since subscribed). Post-go-live rollback is therefore feature-flag-only — disable online_ordering and/or stop routing to order.mealiez.in — the schema change itself is not reversed. This distinction is treated as an explicit, accepted operational fact from go-live onward, not an open question. 

##### **13.7 Monitoring and Alerting** 

- API error-rate and latency dashboards for /api/v1/* (per NFR-PERF-1–4), including the Section 16 capacity dashboards (pool utilization, cache hit rate). 

- Alert on payment webhook signature-verification failures (NFR-LOG-2). 

- Alert on RLS-denial spikes on commerce tables (possible misconfiguration or attack). 

- Alert on OUT_OF_STOCK / 409 rate spikes on checkout (possible stock-decrement contention under load). 

- Daily backup success/failure alert (NFR-AVAIL-3). 

##### **13.8 Go-Live Checklist** 

|**Item**|**Owner**|**Status Gate**|
|---|---|---|
|All Critical/High test cases(Section 12) passingon staging|QA|Blocking|
|Cross-subdomain SSO verified on stagingandproduction|DevOps|Blocking|
|Payment gateway live credentials configured and webhook<br>verified|Engineering|Blocking|
|Database migrations applied and verified onproduction|DevOps|Blocking|
|Rollbackplan reviewed with the team|EngineeringLead|Blocking|
|Pilot tenant order lifecycle completed successfully|Product|Blocking|



Page 38 of 46 

Mealiez Platform – SRS v3.0 (Risk-Remediated Edition) 

#### **14. Risk Management** 

|**ID**|**Risk**|**Impact**|**Mitigation**|
|---|---|---|---|
|R-1|Cross-subdomain cookie<br>sharing misconfigured|Broken SSO redirect between<br>order.mealiez.in and app.mealiez.in|Validate .mealiez.in cookie domain configuration<br>early (SR-ENV-4, TC-SSO-1), before broader<br>feature work.|
|R-2|Stale JWT after tenant_id<br>change|User appears<br>unsubscribed/subscribed incorrectly<br>until token refresh|Enforce FR-ID-4 (forced session refresh) at the<br>exact point join_mess() succeeds; covered by TC-<br>ID-4.|
|R-3|Business logic duplicated<br>instead of servicified|Divergent pricing/subscription<br>behavior between repos over time|Enforce RULE-1 in code review; track duplicated<br>logic as explicit tech debt.|
|R-4|Schema/data drift between<br>repos' expectations of shared<br>tables|Runtime errors as one repo evolves<br>faster than the other|Commerce-domain tables owned exclusively by<br>mealiez-online-ordering; ERP only reaches them<br>via the API(TC-ERP-2).|
|R-5|Payment webhook double-<br>processing|Duplicate wallet credit or order state<br>corruption|<br>Idempotency keyed on provider_ref (Section 8.6);<br>covered byTC-ORD-5.|
|R-6|Single-tenant_id limits future<br>multi-mess membership|Cannot support a user subscribed to<br>two messes concurrently|Acknowledged and deferred (Section 4.5); future<br>tenant_members table is a clean extension, not a<br>rework.|
|R-7|Build-time lint/type errors<br>ignored(existingconfig)|New commerce code paths ship with<br>undetected type errors|<br>Recommend enabling blocking checks for new<br>code(Open Item OI-4).|





Page 39 of 46 

Mealiez Platform – SRS v3.0 (Risk-Remediated Edition) 

#### **15. Migration Roadmap (Post-MVP)** 

##### **15.1 Phase 1 — Current Scope (this document)** 

Launch order.mealiez.in with marketplace + ordering; ship the Online Ordering module in app.mealiez.in; apply the users.tenant_id schema change; keep the Commerce API inside the ordering repo under /api/v1/*. 

##### **15.2 Phase 2 — Shared Service Extraction** 

Refactor common business logic (pricing, subscription rules, attendance/inventory calculations, payment integration) into clearly named services, still within Next.js, so they are copy-free between repos going forward. 

##### **15.3 Phase 3 — Introduce NestJS, One Module at a Time** 

Migrate Authentication, Users, Orders, Inventory, and Attendance into a NestJS backend incrementally. Because the contract was versioned from day one, frontends switch backends per-module without a big-bang rewrite. 

##### **15.4 Phase 4 — Retire Legacy Route Handlers** 

Once every module is served by NestJS, the Next.js API routes are retired. Neither frontend requires significant change at this point, since both have only ever consumed HTTP endpoints. 

##### **15.5 Rationale** 

This sequencing lets revenue generated by the marketplace fund the eventual backend migration, instead of delaying revenue to build the “clean” architecture first. 

Page 40 of 46 

Mealiez Platform – SRS v3.0 (Risk-Remediated Edition) 

#### **16. Capacity & Load Readiness — 1,000 Concurrent Users [Fixes RA-17, supports NFR-PERF-1]** 

##### **16.1 Why This Section Exists** 

The predecessor SRS (v2.0) stated a performance target (≤ 500 concurrent consumers, NFR-PERF-1) with no load-test methodology to verify it, and no infrastructure requirement addressing the two most common causes of failure at this scale: database connection exhaustion and unnecessary read load on the primary database. This section closes both gaps and raises the target to 1,000 concurrent consumers. 

##### **16.2 Database Connection Pooling** 

**SR-CAP-1** All Commerce API route handlers shall connect to Postgres exclusively through Supabase's connection pooler (Supavisor) in transaction mode, not via direct database connections. Serverless/edge route handlers open and close connections per invocation; without pooling, 1,000 concurrent requests can exhaust Postgres's connection limit well before the application layer shows any error, producing failures that look unrelated to load. 

**SR-CAP-2** The Supabase project tier and pooler connection limits shall be sized against the target load before go-live, not discovered reactively; this sizing exercise is a go-live checklist item (Section 13.8). 

##### **16.3 Caching the Marketplace Read Path** 

**NFR-SCALE-3** (Restated from Section 9.3) The marketplace listing, search, and tenant-detail endpoints — public, readheavy, and tolerant of a few seconds' staleness — shall sit behind a caching layer (HTTP Cache-Control headers at minimum; an edge/in-memory cache such as Next.js's built-in data cache or a CDN layer where available) so that 1,000 concurrent browse requests do not translate 1:1 into 1,000 concurrent database queries. 

**SR-CAP-3** Cache invalidation for a tenant's marketplace listing shall occur on write (is_listed toggle, menu update) rather than relying purely on a time-based TTL, so staff-facing changes are not perceived as delayed by consumers. 

##### **16.4 Load Test Methodology** 

This methodology is a requirement, not a suggestion — NFR-PERF-1/3/4 are not considered verified until this test has been executed against staging with a passing result. 

|**Parameter**|**Value**|
|---|---|
|Tool|k6(or Artillery),scripted against the/api/v1 contract|
|Target load|1,000 virtual users rampingover 2 minutes,sustained for 10 minutes|
|Dataset|Staging seeded with ≥ 200 listed tenants, ≥ 5,000 menu items, ≥ 10,000 historical orders —<br>representative ofpost-pilot scale,not an emptydatabase|
|Scenario mix|60% marketplace browse/search, 20% cart/checkout, 15% order-status read, 5% order-status<br>write(staff)|
|Pass threshold|p95 read latency < 500ms (NFR-PERF-3), p95 checkout latency < 1.5s excluding gateway (NFR-<br>PERF-4),error rate < 0.5%,zero connection-pool exhaustion errors|
|Concurrency-specific check|TC-CONC-1 (stock race) executed at full load, not just in isolation — confirms the atomic<br>decrement(FR-ORD-6)holds under contention,not onlyin a two-request unit test|



##### **16.5 What This Does Not Cover** 

This section addresses request-handling capacity. It does not size the payment gateway's own throughput limits (a third-party dependency, tracked under OI-1) or multi-region/geo-distributed deployment (out of scope for this release per Section 2.4's single-region assumption). Both are reasonable follow-ups once 1,000-concurrent-singleregion is demonstrated, not prerequisites for it. 

Page 41 of 46 

Mealiez Platform – SRS v3.0 (Risk-Remediated Edition) 

#### **Appendix A — Glossary** 

See Section 1.5 for the primary glossary. Additional terms: 

|**Term**|**Definition**|
|---|---|
|Pending payment|Order state beforepaymentprovider confirmation;notyet a confirmed order.|
|Feature flag|A tenant_features row controllingvisibilityof a module,e.g. online_ordering.|
|Webhook|Server-to-server callback from thepaymentprovider confirming payment outcome.|





Page 42 of 46 

Mealiez Platform – SRS v3.0 (Risk-Remediated Edition) 

#### **Appendix B — Requirements Traceability Matrix (Sample)** 

A representative slice of the full matrix maintained in the project tracker; every FR/NFR/SR shall have at least one corresponding row. 

|**Requirement ID**|**Description(short)**|**Test Case ID(s)**|
|---|---|---|
|FR-ID-1|Register without tenant|TC-ID-1|
|FR-ID-2|join_mess RPC|TC-ID-3|
|FR-ID-4|Forced session refresh|TC-ID-4|
|FR-ID-5|requireTenantMembership guard|TC-ID-5|
|FR-MKT-1|Listed messes visible|TC-MKT-1|
|FR-ORD-1|Cart single-tenant scope|TC-ORD-1|
|FR-ORD-5|Checkout re-validation|TC-ORD-3|
|FR-WAL-3|Payment confirms order|TC-ORD-5|
|FR-ERP-3|No direct commerce table access from ERP|TC-ERP-2|
|FR-ERP-5|Bearer token on everyCommerce API call|TC-ERP-3|
|NFR-SEC-1|JWT independentlyverified|TC-SEC-2|
|NFR-SEC-3|Payment secrets isolated|TC-SEC-3|





Page 43 of 46 

Mealiez Platform – SRS v3.0 (Risk-Remediated Edition) 

#### **Appendix C — Full Commerce API Endpoint Inventory** 

Consolidated from Section 8.4; authoritative endpoint list for client SDK generation and API documentation. 

|**Endpoint**|**Method(s)**|
|---|---|
|/api/v1/auth/*|POST|
|/api/v1/marketplace|GET|
|/api/v1/marketplace/:tenantId|GET|
|/api/v1/menus|GET,POST|
|/api/v1/cart|GET,POST,PATCH|
|/api/v1/checkout|POST|
|/api/v1/orders|GET|
|/api/v1/orders/:id/status|PATCH|
|/api/v1/subscriptions|GET,POST|
|/api/v1/wallet|GET,POST|
|/api/v1/payments|POST|
|/api/v1/payments/webhook|POST|
|/api/v1/customers|GET|
|/api/v1/coupons/validate|POST|
|/api/v1/ratings|GET,POST|





Page 44 of 46 

Mealiez Platform – SRS v3.0 (Risk-Remediated Edition) 

#### **Appendix D — Open Items for Engineering Sign-off** 

- OI-1: Confirm payment gateway provider(s) for /api/v1/payments before checkout implementation begins. 

- OI-2: Confirm cookie-domain / SSO configuration approach for Supabase Auth across subdomains (Section 4.7.1, 8.8) with a spike before Phase 1 feature work — governance rules are now specified (NFR-SEC-6–8); the spike validates implementation against them. 

- OI-3: Confirm whether subscription cancellation clears users.tenant_id immediately or on a grace period (affects FR-SUB-3, FR-ID-7/8, and RLS timing). 

- OI-4: RESOLVED in v3.0 — blocking lint/type-check is now mandatory for commerce-domain code paths (NFRMAINT-5, Section 13.2). 

- OI-5: Confirm hosting target for mealiez-online-ordering (same provider/pattern as mealiez-saas, per Section 2.4); confirm the Supabase tier sizing against Section 16.2's connection-pooling requirement. 

- OI-6: [New, RA-27] GST/tax invoicing applicability review with Product/Finance, owned outside pure engineering, before OI-1 is finalized (NFR-COMP-3). 

- OI-7: [New, RA-06] Select and adopt the shared schema mechanism (checked-in OpenAPI spec vs. generated Zod/TypeScript client) for the contract-compatibility tests required by NFR-MAINT-4. 

#### **Appendix E — Risk Remediation Traceability Matrix** 

Maps every finding from the independent Risk & Complexity Audit to the specific requirement(s) in this revision that close it. This is the authoritative cross-reference for confirming the audit is fully addressed. 

|**Finding**|**Category**|**Closed By**<br>|
|---|---|---|
|RA-01|JWT vs. service-role ambiguity|NFR-SEC-12,NFR-SEC-13(Section 8.2)<br>|
|RA-02|No session invalidation on cancellation|FR-ID-8,TC-ID-10<br>|
|RA-03|Guard behavior undefined for API routes|FR-ID-9,TC-ID-9<br>|
|RA-04|SSO redirect may precede webhook confirmation|FR-SUB-2(revised),TC-SUB-1|
|RA-05|No concurrencycontrol on limited items|FR-ORD-6,TC-CONC-1|
|RA-06|No contract-compatibility policy|NFR-MAINT-4,Section 8.1.1,OI-7|
|RA-07|Error codes unspecifiedper endpoint|Section 8.3.1 Error Code Reference|
|RA-08|No formal order-status state machine|FR-ORD-7,TC-ORD-7|
|RA-09|Cookie-domain widens session-theft surface|NFR-SEC-6,Section 4.7.1|
|RA-10|No CSRF model for shared-cookie requests|NFR-SEC-7,NFR-SEC-8,TC-SEC-6|
|RA-11|Cookie-domain rollback impact unaddressed|Section 4.7.2|
|RA-12|No concurrencytest cases|Section 12.8(TC-CONC-1–4)|
|RA-13|No cookie-securitytest cases|TC-SEC-4,TC-SEC-5|
|RA-14|Webhook effects notguaranteed atomic|FR-WAL-4|
|RA-15|No out-of-order webhook handling|FR-WAL-5,TC-PAY-1|
|RA-16|Refund flow undefined at requirements level|FR-WAL-6,TC-WAL-2|
|RA-17|NFR-PERF targets unverifiable|Section 16(Capacity& Load Readiness)|
|RA-18|UAT omits negative-path scenarios|Section 12.9(revised UAT criteria)|
|RA-19|No constraint against multiple active subscriptions|FR-ID-2(revised),Section 7.6 unique index|
|RA-20|Dual-scoped RLS under-specified/under-tested|NFR-SEC-9(Section 7.5.1)|
|RA-21|RLS helpers unaudited for NULL-tenant JWTs|NFR-SEC-10(Section 7.5.2),Section 7.7 step6|
|RA-22|No stock/quantity concurrency model|FR-ORD-6, menu_items.stock_qty (Section<br>7.2.4)|
|RA-23|Rollbackplan ignorespost-go-live NULL data|Section 13.6(rescoped)|
|RA-24|Flag-disable behavior for in-flight orders undefined|FR-ERP-10|
|RA-25|Non-blockingCI combined withpayment code|NFR-MAINT-5,Section 13.2 step1|
|RA-26|Nogeospatial index forgeo search|Section 7.6(geospatial index line item)|
|RA-27|GST/tax invoicingcompliancegap|NFR-COMP-3,OI-6|
|RA-28|No automated enforcement of RULE-1|FR-ERP-9(Section 6.6)|
|RA-29|Single Tech Lead accountable across both repos|RACI backup-reviewer row(Section 1.9)|
|RA-30|No backpressure/retry policyfor notifications|NFR-LOG-3|



Page 45 of 46 

Mealiez Platform – SRS v3.0 (Risk-Remediated Edition) 

|**Finding**|**Category**|**Closed By**|
|---|---|---|
|RA-31|Storage bucket access-control unspecified|NFR-SEC-11(Section 7.8)|



_End of document._ 



Page 46 of 46 

