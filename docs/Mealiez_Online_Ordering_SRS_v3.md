**Software Requirements Specification**

Mealiez Consumer Marketplace & Online Ordering Platform

_New repository: mealiez-online-ordering (order.mealiez.in)_

_Modified repository: mealiez-saas (app.mealiez.in)_

Date: 13 July 2026

**Document Version: 3.0 (Risk-Remediated Edition)**

Prepared for: Mealiez Engineering & Leadership

Prepared By : Harsh Potdar ( CEO & Lead Developer )

Classification: Internal — Product & Engineering

_Incorporates all the independent Risk & Complexity Audit, plus a Capacity & Load Readiness plan for 1,000 concurrent users._

# Table of Contents

[Table of Contents 2](#_Toc234866086)

[1\. Introduction 7](#_Toc234866087)

[1.1 Purpose 7](#_Toc234866088)

[1.2 Document Scope 7](#_Toc234866089)

[1.3 Intended Audience 7](#_Toc234866090)

[1.4 Product Overview 7](#_Toc234866091)

[1.5 Definitions, Acronyms, Abbreviations 7](#_Toc234866092)

[1.6 References 8](#_Toc234866093)

[1.7 Document Conventions 8](#_Toc234866094)

[1.8 Executive Summary 9](#_Toc234866095)

[1.9 Roles and Responsibilities (RACI Summary) 9](#_Toc234866096)

[1.10 Changelog — v2.0 to v3.0 (Risk-Remediated Edition) 10](#_Toc234866097)

[1.11 What Changed for the 1,000-Concurrent-User Target 10](#_Toc234866098)

[2\. Overall Description 11](#_Toc234866099)

[2.1 Product Perspective 11](#_Toc234866100)

[2.2 Product Functions (Summary) 11](#_Toc234866101)

[2.3 User Classes and Characteristics 11](#_Toc234866102)

[2.4 Operating Environment 11](#_Toc234866103)

[2.5 Design and Implementation Constraints 11](#_Toc234866104)

[2.6 Assumptions and Dependencies 12](#_Toc234866105)

[2.7 Carried-Forward Business Rules 12](#_Toc234866106)

[3\. System Architecture 13](#_Toc234866107)

[3.1 Repository Topology 13](#_Toc234866108)

[3.2 Architecture Decision Record — Backend Framework 13](#_Toc234866109)

[3.3 Architecture Decision Record — Repository Strategy 13](#_Toc234866110)

[3.4 Commerce API Contract Principle 13](#_Toc234866111)

[3.5 Logical Component View 13](#_Toc234866112)

[3.5.1 mealiez-online-ordering components 13](#_Toc234866113)

[3.5.2 mealiez-saas components (new/changed only) 13](#_Toc234866114)

[3.6 Deployment Topology 14](#_Toc234866115)

[3.7 Component Responsibility Matrix 14](#_Toc234866116)

[3.8 Key Sequence Flows (Narrative) 14](#_Toc234866117)

[3.8.1 Consumer registration and marketplace browse 14](#_Toc234866118)

[3.8.2 Subscription (join mess) 14](#_Toc234866119)

[3.8.3 Order placement 14](#_Toc234866120)

[3.8.4 Cross-domain SSO 14](#_Toc234866121)

[4\. Identity, Membership and Authentication 16](#_Toc234866122)

[4.1 Problem Statement 16](#_Toc234866123)

[4.2 Schema Change (the entire structural change required) 16](#_Toc234866124)

[4.3 User States 16](#_Toc234866125)

[4.4 Functional Requirements — Identity 16](#_Toc234866126)

[4.5 Acknowledged Limitation 17](#_Toc234866127)

[4.6 Session and JWT Lifecycle 17](#_Toc234866128)

[4.7 Cross-Domain SSO Strategy 17](#_Toc234866129)

[4.7.1 Cookie Governance \[Fixes RA-09, RA-10\] 17](#_Toc234866130)

[4.7.2 Cookie-Domain Rollback Consequence \[Fixes RA-11\] 17](#_Toc234866131)

[5\. Functional Requirements — mealiez-online-ordering (order.mealiez.in) 18](#_Toc234866132)

[5.1 Marketplace 18](#_Toc234866133)

[5.2 Consumer Registration and Profile 18](#_Toc234866134)

[5.3 Subscription (Join Mess) 18](#_Toc234866135)

[5.4 Cart, Checkout, Orders 18](#_Toc234866136)

[5.5 Wallet, Payments and Coupons 19](#_Toc234866137)

[5.6 Ratings and Reviews 19](#_Toc234866138)

[5.7 Notifications 19](#_Toc234866139)

[6\. Functional Requirements — mealiez-saas Modifications (app.mealiez.in) 20](#_Toc234866140)

[6.1 New Online Ordering Module 20](#_Toc234866141)

[6.2 Commerce Client SDK 20](#_Toc234866142)

[6.3 requireTenantMembership Guard 20](#_Toc234866143)

[6.4 Redirect and Session Behavior 20](#_Toc234866144)

[6.5 Settings — Marketplace Listing Controls 20](#_Toc234866145)

[6.6 Cross-Repo Logic Discipline \[Fixes RA-28\] 20](#_Toc234866146)

[7\. Data Model 22](#_Toc234866147)

[7.1 Modified Table 22](#_Toc234866148)

[7.2 New Commerce Tables — Detailed Schema 22](#_Toc234866149)

[7.2.1 plans 22](#_Toc234866150)

[7.2.2 subscriptions 22](#_Toc234866151)

[7.2.3 menus 22](#_Toc234866152)

[7.2.4 menu\_items 22](#_Toc234866153)

[7.2.5 carts 22](#_Toc234866154)

[7.2.6 cart\_items 23](#_Toc234866155)

[7.2.7 orders 23](#_Toc234866156)

[7.2.8 order\_items 23](#_Toc234866157)

[7.2.9 wallets 23](#_Toc234866158)

[7.2.10 wallet\_transactions 23](#_Toc234866159)

[7.2.11 payments 23](#_Toc234866160)

[7.2.12 coupons 23](#_Toc234866161)

[7.2.13 ratings\_reviews 24](#_Toc234866162)

[7.3 Tenant Marketplace Fields 24](#_Toc234866163)

[7.4 Entity Relationship Summary 24](#_Toc234866164)

[7.5 RLS Approach for Commerce Tables 24](#_Toc234866165)

[7.5.1 Dual-Scoped Policy Discipline \[Fixes RA-20\] 24](#_Toc234866166)

[7.5.2 RLS Helper NULL-Input Audit \[Fixes RA-21\] 24](#_Toc234866167)

[7.6 Indexing Strategy 24](#_Toc234866168)

[7.7 Migration Execution Order 25](#_Toc234866169)

[7.8 Storage Bucket Policy \[Fixes RA-31\] 25](#_Toc234866170)

[8\. External Interface Requirements — Commerce API 26](#_Toc234866171)

[8.1 Versioning and Conventions 26](#_Toc234866172)

[8.1.1 Contract Compatibility Policy \[Fixes RA-06\] 26](#_Toc234866173)

[8.2 Authentication and Request-Scoping \[Fixes RA-01\] 26](#_Toc234866174)

[8.3 Standard Error Format 26](#_Toc234866175)

[8.3.1 Error Code Reference \[Fixes RA-07\] 26](#_Toc234866176)

[8.4 Endpoint Specification 27](#_Toc234866177)

[8.5 Request/Response Examples 27](#_Toc234866178)

[8.5.1 POST /api/v1/checkout 27](#_Toc234866179)

[8.5.2 POST /api/v1/subscriptions 27](#_Toc234866180)

[8.5.3 PATCH /api/v1/orders/:id/status 28](#_Toc234866181)

[8.6 Rate Limiting 28](#_Toc234866182)

[8.7 Payment Webhooks \[Fixes RA-14, RA-15\] 28](#_Toc234866183)

[8.8 Cross-Subdomain Session Sharing (Interface Risk) \[Governed per Section 4.7.1\] 28](#_Toc234866184)

[9\. Non-Functional Requirements 29](#_Toc234866185)

[9.1 Performance 29](#_Toc234866186)

[9.2 Security 29](#_Toc234866187)

[9.3 Scalability 29](#_Toc234866188)

[9.4 Availability and Reliability 29](#_Toc234866189)

[9.5 Maintainability 30](#_Toc234866190)

[9.6 Usability and Accessibility 30](#_Toc234866191)

[9.7 Compliance 30](#_Toc234866192)

[9.8 Logging and Monitoring 30](#_Toc234866193)

[10\. System Requirements 31](#_Toc234866194)

[10.1 Development Environment 31](#_Toc234866195)

[10.2 Staging Environment 31](#_Toc234866196)

[10.3 Production Environment 31](#_Toc234866197)

[10.4 Software and Tooling Requirements 31](#_Toc234866198)

[10.5 Third-Party Service Requirements 31](#_Toc234866199)

[10.6 Environment Variables (New/Changed) 31](#_Toc234866200)

[11\. UI/UX Requirements Overview 33](#_Toc234866201)

[11.1 order.mealiez.in — Key Screens 33](#_Toc234866202)

[11.2 app.mealiez.in — New Screens 33](#_Toc234866203)

[11.3 Design System Reuse 33](#_Toc234866204)

[12\. Testing Strategy and Test Cases 34](#_Toc234866205)

[12.1 Testing Levels 34](#_Toc234866206)

[12.2 Test Environment Strategy 34](#_Toc234866207)

[12.3 Entry and Exit Criteria 34](#_Toc234866208)

[12.4 Test Cases — Identity and Authentication 34](#_Toc234866209)

[12.5 Test Cases — Marketplace, Subscription, Ordering 34](#_Toc234866210)

[12.6 Test Cases — ERP Online Ordering Module and Commerce SDK 35](#_Toc234866211)

[12.7 Test Cases — Cross-Domain SSO and Security 35](#_Toc234866212)

[12.8 Test Cases — Concurrency and Race Conditions \[Fixes RA-12\] 36](#_Toc234866213)

[12.9 Regression Suite and UAT Sign-off 36](#_Toc234866214)

[13\. Deployment Plan 37](#_Toc234866215)

[13.1 Branching and Release Strategy 37](#_Toc234866216)

[13.2 CI/CD Pipeline 37](#_Toc234866217)

[13.3 Database Migration Procedure 37](#_Toc234866218)

[13.4 Deployment Sequence for Go-Live 37](#_Toc234866219)

[13.5 DNS and Cookie Configuration Steps 37](#_Toc234866220)

[13.6 Rollback Plan \[Scope Corrected per RA-23\] 38](#_Toc234866221)

[13.7 Monitoring and Alerting 38](#_Toc234866222)

[13.8 Go-Live Checklist 38](#_Toc234866223)

[14\. Risk Management 39](#_Toc234866224)

[15\. Migration Roadmap (Post-MVP) 40](#_Toc234866225)

[15.1 Phase 1 — Current Scope (this document) 40](#_Toc234866226)

[15.2 Phase 2 — Shared Service Extraction 40](#_Toc234866227)

[15.3 Phase 3 — Introduce NestJS, One Module at a Time 40](#_Toc234866228)

[15.4 Phase 4 — Retire Legacy Route Handlers 40](#_Toc234866229)

[15.5 Rationale 40](#_Toc234866230)

[16\. Capacity & Load Readiness — 1,000 Concurrent Users \[Fixes RA-17, supports NFR-PERF-1\] 41](#_Toc234866231)

[16.1 Why This Section Exists 41](#_Toc234866232)

[16.2 Database Connection Pooling 41](#_Toc234866233)

[16.3 Caching the Marketplace Read Path 41](#_Toc234866234)

[16.4 Load Test Methodology 41](#_Toc234866235)

[16.5 What This Does Not Cover 41](#_Toc234866236)

[Appendix A — Glossary 42](#_Toc234866237)

[Appendix B — Requirements Traceability Matrix (Sample) 43](#_Toc234866238)

[Appendix C — Full Commerce API Endpoint Inventory 44](#_Toc234866239)

[Appendix D — Open Items for Engineering Sign-off 45](#_Toc234866240)

[Appendix E — Risk Remediation Traceability Matrix 45](#_Toc234866241)

# 1\. Introduction

## 1.1 Purpose

This Software Requirements Specification (SRS) is the authoritative engineering reference for extending the Mealiez platform with a consumer-facing marketplace and online-ordering capability. It is written to CTO/architect-review depth: every architectural decision carried over from prior planning discussions is stated as a requirement with an ID, a rationale, and a test obligation, so that engineering, QA, and future hires can build, verify, and deploy against this document alone without re-deriving intent from chat history.

This document governs two coordinated work-streams that must ship as one release train:

- A new repository, mealiez-online-ordering, deployed at order.mealiez.in.
- A scoped, backward-compatible modification of the existing production repository, mealiez-saas, deployed at app.mealiez.in.

## 1.2 Document Scope

In scope: consumer identity and membership model, marketplace, subscriptions, cart/checkout/orders, wallet/payments/coupons, ratings, the new Online Ordering module inside the ERP, the shared Commerce API contract, data model changes, non-functional requirements, environment/system requirements, the full test plan, and the deployment/cutover plan for go-live.

Out of scope for this release (see Section 15, Migration Roadmap, for when these are revisited): migration to a NestJS backend, a Flutter or other native rewrite, multi-mess concurrent membership, and a live (non-mock) SMS provider.

## 1.3 Intended Audience

- Founding engineers and any freelance/contract developers onboarded to either repository.
- QA engineers writing and executing the test plan in Section 12.
- DevOps/release owner executing the deployment plan in Section 13.
- Future technical reviewers (new CTO hire, investor technical due diligence) needing an accurate as-designed record.

## 1.4 Product Overview

Mealiez today is a single-tenant-per-user ERP SaaS for messes, canteens, hostels, and institutional food services — meal planning, QR-based attendance, inventory, and branch management, all isolated per tenant via Postgres Row-Level Security (RLS). This release adds a second, consumer-facing product surface: a marketplace where an independent person can discover a mess, subscribe, and order food, then move seamlessly into the existing ERP's Member Dashboard once subscribed. The two product surfaces share one identity system, one database, and one versioned HTTP contract between them.

## 1.5 Definitions, Acronyms, Abbreviations

| **Term** | **Definition** |
| --- | --- |
| Tenant | A mess/canteen/hostel business entity; a row in the tenants table. |
| Global user / Identity | A single users row representing one person, independent of any tenant. |
| Membership | The association between a user and a tenant, modeled as users.tenant\_id + users.role in this release. |
| Commerce API | The versioned HTTP API (/api/v1/\*) owned by mealiez-online-ordering: marketplace, cart, checkout, orders, subscriptions, wallet, payments, coupons, ratings. |
| ERP | The existing business-management application (app.mealiez.in): inventory, attendance, kitchen, reports, staff, and the new Online Ordering module. |
| RLS | PostgreSQL Row-Level Security — the platform's primary database-layer authorization boundary. |
| MVP / Phase 1 | The release scoped by this document (Section 15.1). |
| JWT | JSON Web Token issued by Supabase Auth; carries app\_metadata.tenant\_id and app\_metadata.role. |
| SSO | Single sign-on — one authenticated session recognized across order.mealiez.in and app.mealiez.in. |
| FR / NFR / SR | Functional Requirement / Non-Functional Requirement / System Requirement — identifiers used throughout this document. |
| TC | Test Case identifier, used in Section 12 and cross-referenced in the traceability matrix (Appendix B). |

## 1.6 References

- 01 — Current Architecture Audit (Mealiez production codebase reverse-engineering report, 2026-07-10).
- Mealiez Student and Mess Owner Onboarding Flow (user-flow diagram: order.mealiez.in registration → marketplace → dashboard).
- Internal architecture planning thread, 7–12 July 2026 (clone-and-extend decision, identity/schema decision, Commerce API decision).
- Mealiez SRS v1.0 (predecessor document; this version supersedes it and adds system requirements, test cases, and the deployment plan).

## 1.7 Document Conventions

Requirement identifiers follow the pattern FR-<AREA>-<n> for functional requirements, NFR-<AREA>-<n> for non-functional requirements, SR-<AREA>-<n> for system/environment requirements, and TC-<AREA>-<n> for test cases. Every FR/NFR/SR in this document is traceable to at least one TC in Section 12 and Appendix B. The keywords shall, should, and may are used per common SRS convention: shall denotes a mandatory requirement, should a strong recommendation, and may an optional allowance.

# 1.8 Executive Summary

Mealiez is validating a second revenue line — a consumer marketplace and online-ordering product — on top of its existing mess/canteen ERP. The engineering strategy chosen prioritizes time-to-market over architectural purity: clone the proven ERP codebase into a new repository (mealiez-online-ordering), keep one Supabase project and one identity system, and connect the two applications with a small, versioned HTTP contract (the Commerce API) rather than a shared backend service or a database-level integration.

The single structural change to the production database is making users.tenant\_id nullable, which lets a person exist as a global identity before joining any mess — everything else is additive: new commerce-domain tables, a join\_mess() RPC, and a small set of new guards and redirects. No existing ERP table, RLS policy, or route group is modified.

This document's engineering commitment is: ship the MVP scope in Section 15.1 behind feature flags, prove the model with a pilot tenant before broad rollout (Section 13.4), and defer the more expensive architectural investments — a shared NestJS backend, multi-mess membership, a native rewrite — to a later phase funded by the marketplace's own revenue (Section 15).

## 1.9 Roles and Responsibilities (RACI Summary)

| **Activity** | **Responsible** | **Accountable** | **Consulted** | **Informed** |
| --- | --- | --- | --- | --- |
| Identity/schema change (Section 4) | Backend engineer | Tech lead | DBA/architect | Whole team |
| Commerce API implementation (Section 8) | mealiez-online-ordering team | Tech lead | ERP team (contract shape) | Product |
| ERP Online Ordering module (Section 6) | mealiez-saas team | Tech lead | Design | Product |
| Test plan execution (Section 12) | QA | QA lead | Engineering | Product, Tech lead |
| Deployment/cutover (Section 13) | DevOps/release owner | Tech lead | QA, Product | Whole team |
| Payment gateway selection (OI-1) | Product | Founder/CTO | Engineering, Finance | Whole team |
| Cross-repo / RLS / payment-path review (backup reviewer, RA-29) | Second engineer (named, not solo Tech Lead) | Tech lead | Tech lead | Whole team |

# 1.10 Changelog — v2.0 to v3.0 (Risk-Remediated Edition)

This revision incorporates all 31 findings from the independent QA/Architecture Risk & Complexity Audit conducted against v2.0 (finding IDs RA-01 through RA-31). Every finding is now closed by a specific requirement, schema change, or test case in this document; the full mapping is in Appendix E (Risk Remediation Traceability Matrix). At a glance, the fixes fall into five groups:

- Authorization boundary: the Commerce API's request-scoping model is now explicit (Section 8.2) — caller-JWT-scoped clients for all user/tenant paths, service-role reserved for the payment webhook only, with hand-written checks there (RA-01).
- Concurrency and financial integrity: atomic stock decrement at checkout, a transactional payment webhook, a uniqueness constraint on active subscriptions, and an explicit order-status state machine (RA-05, RA-14, RA-15, RA-19, RA-22).
- Session and cookie security: a scoped, governed cross-subdomain cookie policy with an explicit SameSite/CSRF stance, and forced session invalidation on both join and cancellation (RA-02, RA-09, RA-10, RA-11).
- Test coverage: dedicated concurrency, cookie-security, and negative-path test categories added to Section 12, and a concrete load-test methodology added in the new Section 16 (RA-12, RA-13, RA-17, RA-18).
- Everything else: refund requirements, contract-versioning policy, RLS helper NULL-audit, geospatial indexing, GST/compliance open item, and CI/type-check policy (remaining RA-xx items, see Appendix E).

## 1.11 What Changed for the 1,000-Concurrent-User Target

The predecessor document scoped performance to ≤ 500 concurrent consumers (v2.0 NFR-PERF-1). This revision raises that target to 1,000 concurrent consumers and adds the infrastructure required to make that target credible rather than aspirational: a mandated Postgres connection-pooling strategy, a caching layer for the read-heavy marketplace path, and a load-test plan with a stated tool, dataset, and pass/fail threshold. See the new Section 16, Capacity & Load Readiness.

# 2\. Overall Description

## 2.1 Product Perspective

Mealiez becomes two coordinated Next.js 14 applications sharing one Supabase project (Postgres + Auth + Storage + Edge Functions):

Shared Supabase Auth 
| 
Shared PostgreSQL DB (RLS-enforced) 
| 
+----------------+----------------+ 
| | 
order.mealiez.in app.mealiez.in 
mealiez-online-ordering mealiez-saas (existing, modified) 
Marketplace / Consumer UI ERP Dashboard / Business UI 
Commerce API (/api/v1/\*) Online Ordering module (API consumer) 
| | 
+------------- HTTP only ---------+

app.mealiez.in never reads or writes commerce tables directly — it calls order.mealiez.in/api/v1/\* with the caller's Supabase JWT and treats the response as the source of truth. This preserves the ERP's existing RLS/guard model without modification beyond what Section 4 and Section 6 specify.

## 2.2 Product Functions (Summary)

- Global registration/login shared by both applications — one identity, no separate consumer auth system.
- Consumer marketplace: browse/search nearby messes, view details/menus/ratings, subscribe to a plan.
- Online ordering: cart, checkout, payment, order tracking, order history.
- Wallet, coupons, and provider-agnostic payments supporting the ordering flow.
- Mess-owner-side Online Ordering dashboard module inside the existing ERP, fed entirely by the Commerce API.
- Seamless SSO redirect of a subscribed member into the ERP's existing Member Dashboard, unchanged in behavior from today.

## 2.3 User Classes and Characteristics

| **User Class** | **tenant\_id** | **role** | **Primary Surface** | **Technical Sophistication** |
| --- | --- | --- | --- | --- |
| Prospective / unsubscribed consumer | NULL | member | order.mealiez.in | Low — general public, mobile-first |
| Subscribed mess member | set | member | order.mealiez.in + app.mealiez.in (SSO) | Low — general public, mobile-first |
| Mess owner / admin | set | admin | app.mealiez.in | Medium — small business operator |
| Manager / staff | set | manager | app.mealiez.in | Medium |
| Platform super admin | n/a | super\_admin | app.mealiez.in /super/\* | High — Mealiez internal team |

## 2.4 Operating Environment

Both applications: Next.js 14 (App Router), TypeScript 5.x, Supabase JS SDK (@supabase/ssr, @supabase/supabase-js), deployed as separate builds of separate repositories pointed at the same Supabase project via shared environment variables. Consumer-facing surfaces must render correctly on modern mobile browsers (Chrome/Safari, last 2 major versions) and desktop browsers (Chrome, Edge, Safari, Firefox, last 2 major versions), consistent with the existing PWA's supported-browser posture.

## 2.5 Design and Implementation Constraints

- No new database or auth provider — one Supabase project serves both apps (Rule: share the database).
- No duplicated business logic across repos for pricing, subscription validation, or attendance/inventory rules; if temporarily copied for speed, it must be isolated behind a named service so it is mechanically extractable later.
- Backend implementation is Next.js Route Handlers for this release; NestJS is an explicit future phase, not a v1 dependency (Section 15).
- The ERP repository's existing route groups, guards, and RLS policies must not be broken by the schema change in Section 4.
- All new Commerce API endpoints must be namespaced /api/v1/... from first deployment (Section 8.1).

## 2.6 Assumptions and Dependencies

- Supabase Auth JWT cookies can be shared across order.mealiez.in and app.mealiez.in via a common parent-domain cookie configuration (.mealiez.in) — validated as SR-ENV-4 / TC-SSO-1.
- A payment gateway (e.g., Razorpay or equivalent PCI-DSS-compliant provider) is available for integration behind /api/v1/payments; provider selection does not change this SRS's contract shape.
- The existing tenant\_features feature-flag mechanism is reused, unchanged, to gate the new Online Ordering module per tenant.

## 2.7 Carried-Forward Business Rules

**RULE-1** Business logic (pricing, subscription validation, attendance rules) must not be duplicated with divergent implementations across the two repositories.

**RULE-2** Both applications operate on the same Supabase project/database. No second database is introduced.

**RULE-3** Authentication stays unified — one Supabase Auth identity per person, no parallel consumer auth system.

**RULE-4** The two applications are separated by route/deployment, not by duplicating logic for the same domain concept.

# 3\. System Architecture

## 3.1 Repository Topology

| **Repository** | **Deployment** | **Owns** |
| --- | --- | --- |
| mealiez-saas (existing, modified) | app.mealiez.in | Inventory, attendance, kitchen, recipes, CRM, analytics, reports, staff, settings, super-admin panel, and the new Online Ordering dashboard module (consumer of Commerce API only). |
| mealiez-online-ordering (new) | order.mealiez.in | Landing page, marketplace, mess discovery, consumer registration/auth entry, subscriptions, cart, checkout, orders, wallet, payments, coupons, ratings/reviews, and the Commerce API (/api/v1/\*) that both apps consume. |

## 3.2 Architecture Decision Record — Backend Framework

Decision: Next.js Route Handlers, not NestJS, for this release. Rationale: for a small team on a fast timeline, standing up a new backend framework, a new deployment, and a big-bang integration effort would delay market validation without a v1 benefit. Endpoints are treated as a first-class backend (not page helpers) and versioned from day one specifically so the external contract can migrate to NestJS later without either frontend changing meaningfully (Section 15).

## 3.3 Architecture Decision Record — Repository Strategy

Decision: clone mealiez-saas into mealiez-online-ordering and strip non-consumer routes, rather than a full monorepo/shared-package refactor. Rationale: reuses proven auth plumbing, Supabase client setup, and UI primitives (shadcn/ui, Tailwind config, Capacitor scaffolding) instead of rebuilding them from scratch. The two repos are treated as a temporary product branch (Section 15), governed by the four rules in Section 2.7.

## 3.4 Commerce API Contract Principle

order.mealiez.in is not “the marketplace calling the ERP,” and app.mealiez.in is not “the ERP calling the marketplace.” Both are clients of a Commerce API that happens to be implemented inside the mealiez-online-ordering repository today. Endpoints are versioned (/api/v1/...) so the implementation can move to api.mealiez.in and later to NestJS without changing the contract either frontend depends on (Section 8).

## 3.5 Logical Component View

### 3.5.1 mealiez-online-ordering components

- Public marketplace pages (SSR) — mess discovery, search, detail.
- Consumer auth entry (registration/login, shared Supabase Auth).
- Cart/checkout/orders client UI + server actions.
- Account area — profile, subscriptions, wallet, order history.
- Commerce API route handlers (app/api/v1/\*) — first-class backend surface.
- Payment provider adapter (isolated module, swappable).

### 3.5.2 mealiez-saas components (new/changed only)

- Online Ordering sidebar module (feature-flagged).
- services/commerce.ts — Commerce API client SDK.
- requireTenantMembership() guard (lib/auth/guards.ts).
- Updated middleware.ts / DeviceRedirector.tsx for the tenant\_id = NULL branch.

## 3.6 Deployment Topology

Internet 
| 
+--> DNS: order.mealiez.in --> mealiez-online-ordering (Netlify/Vercel deployment) 
+--> DNS: app.mealiez.in --> mealiez-saas (Netlify/Vercel deployment, existing) 
| 
v 
Shared Supabase Project (single region) 
\- Postgres (RLS enforced) 
\- Auth (cookie domain: .mealiez.in) 
\- Storage (avatar bucket, existing; new: menu-images, cover-images) 
\- Edge Functions (existing: process-attendance-schedules) 
| 
v 
Third-party: Payment Gateway, Resend Email

## 3.7 Component Responsibility Matrix

| **Component** | **Repository** | **Responsibility** | **Talks To** |
| --- | --- | --- | --- |
| Marketplace UI | mealiez-online-ordering | Discovery, search, mess detail rendering | Commerce API (internal) |
| Consumer Auth Entry | mealiez-online-ordering | Registration/login via Supabase Auth | Supabase Auth |
| Cart/Checkout UI | mealiez-online-ordering | Cart state, checkout flow, payment initiation | Commerce API, Payment gateway |
| Commerce API (route handlers) | mealiez-online-ordering | Authoritative commerce logic and data access | Supabase Postgres, Payment gateway, Resend |
| Online Ordering Module | mealiez-saas | Staff-facing order/menu management UI | services/commerce.ts |
| services/commerce.ts (SDK) | mealiez-saas | Single integration point to Commerce API | Commerce API (HTTP) |
| requireTenantMembership guard | mealiez-saas | Blocks unsubscribed users from ERP routes | Supabase Auth (JWT) |
| Existing ERP modules (unchanged) | mealiez-saas | Inventory, attendance, kitchen, reports, staff | Supabase Postgres (direct, existing pattern) |

## 3.8 Key Sequence Flows (Narrative)

### 3.8.1 Consumer registration and marketplace browse

User visits order.mealiez.in → registers via Supabase Auth (signUp) → a users row is created with tenant\_id = NULL, role = 'member' → user browses marketplace pages served by SSR reading listed tenants → no ERP interaction occurs at this stage.

### 3.8.2 Subscription (join mess)

User selects a mess and plan → checkout/payment completes → API calls join\_mess(user\_id, tenant\_id) → users.tenant\_id and role are set → client forces supabase.auth.refreshSession() → subscriptions row created → user is redirected to app.mealiez.in Member Dashboard using the shared session (no re-login).

### 3.8.3 Order placement

Subscribed or one-off consumer adds items to cart (scoped to one tenant) → checkout creates an order → payment provider adapter processes payment → order status begins at ‘placed’ → mess staff update status from the ERP's Online Ordering module, which calls PATCH /api/v1/orders/:id/status through services/commerce.ts.

### 3.8.4 Cross-domain SSO

Because order.mealiez.in and app.mealiez.in are different subdomains of mealiez.in, Supabase auth cookies are issued against the shared parent domain so that a session established on one subdomain is recognized on the other without a second login prompt (Section 4.7, Section 8.4).

# 4\. Identity, Membership and Authentication

## 4.1 Problem Statement

The existing ERP's identity model assumes a user exists because a mess owner created or invited them (users.tenant\_id NOT NULL, set at creation). The new platform requires a user to exist independently and only later, optionally, join a mess. A full global-identity/tenant-membership join table was considered and rejected for this release in favor of a single, minimal, additive schema change that preserves the current JWT/RLS model.

## 4.2 Schema Change (the entire structural change required)

ALTER TABLE users ALTER COLUMN tenant\_id DROP NOT NULL;

Because get\_tenant\_id() and existing RLS policies compare tenant\_id = <jwt tenant\_id>, a user row with tenant\_id = NULL automatically fails every tenant-scoped RLS check (NULL = anything evaluates to NULL/false in PostgreSQL). Deny-by-default for unsubscribed consumers is a side effect of existing policies, not new code.

## 4.3 User States

| **State** | **role** | **tenant\_id** | **Access** |
| --- | --- | --- | --- |
| Registered, not subscribed | member | NULL | order.mealiez.in only — login, browse marketplace, order food, view profile/orders. |
| Subscribed member | member | <tenant uuid> | order.mealiez.in ordering + redirected into app.mealiez.in Member Dashboard. |
| Mess owner | admin | <tenant uuid> | app.mealiez.in ERP, unchanged from current behavior. |

## 4.4 Functional Requirements — Identity

**FR-ID-1** The system shall allow account registration on order.mealiez.in without requiring an associated tenant.

**FR-ID-2** The system shall provide a join\_mess(user\_id, tenant\_id) RPC that sets tenant\_id and role='member' on an existing user row when a subscription/checkout completes, mirroring the shape of the existing onboard\_new\_tenant RPC but operating on an existing identity rather than creating one. \[Fixes RA-19\] join\_mess() shall execute the users.tenant\_id update and the subscriptions row insert inside a single database transaction, and subscriptions shall carry a partial unique index on (user\_id) WHERE status='active' so the database itself rejects a second concurrent active membership rather than relying on application-level checking alone.

**FR-ID-3** The existing onboard\_new\_tenant RPC (owner path) shall be extended with a branch for “existing global user creates a business,” in addition to its current “brand-new signup” path.

**FR-ID-4** After join\_mess (or any server-side tenant\_id/role change), the client shall force a session refresh (supabase.auth.refreshSession()) or re-authentication before relying on app\_metadata.tenant\_id, since the JWT caches this value at sign-in.

**FR-ID-5** app.mealiez.in shall introduce a requireTenantMembership() guard, distinct from the existing requireAuth(), that redirects an authenticated-but-unsubscribed user (tenant\_id NULL) to order.mealiez.in's marketplace rather than rendering a dashboard.

**FR-ID-6** DeviceRedirector / middleware on both applications shall support a third branch — authenticated with tenant\_id NULL — in addition to the existing unauthenticated and authenticated-with-tenant branches.

**FR-ID-7** Subscription cancellation or expiry shall clear users.tenant\_id (or otherwise revoke ERP access per the policy decided in Open Item OI-3) without deleting the underlying global identity or order history.

**FR-ID-8** \[Fixes RA-02\] On subscription cancellation/expiry, the system shall force-invalidate the affected session server-side (or force a client-side refreshSession() at the point of cancellation, mirroring FR-ID-4) so a previously cached JWT cannot continue to grant ERP access until natural token expiry.

**FR-ID-9** \[Fixes RA-03\] requireTenantMembership() shall have two explicitly defined behaviors depending on context: for page routes, redirect an unsubscribed user (tenant\_id NULL) to order.mealiez.in's marketplace; for API routes, return HTTP 403 with error code NOT\_A\_MEMBER rather than attempting a redirect. Both behaviors are covered by dedicated test cases (Section 12.4).

## 4.5 Acknowledged Limitation

This model supports exactly one active mess membership per user at a time (a single tenant\_id column, not a set). This matches the observed user flow (subscribe to one mess) and is deferred, not blocked: a future tenant\_members join table can be introduced without reworking this phase's RLS or guards if multi-mess-at-once membership ever becomes a real requirement.

## 4.6 Session and JWT Lifecycle

Supabase issues a JWT at sign-in containing app\_metadata.tenant\_id and app\_metadata.role, cached client-side and refreshed periodically. Any server-side mutation of these claims (join\_mess, subscription cancellation, invite acceptance) does not retroactively update a JWT already in the client's possession — the client must explicitly refresh. This is the single most important operational detail in the identity model and is covered by TC-ID-4 in Section 12.

## 4.7 Cross-Domain SSO Strategy

Supabase's sb-\* auth cookies must be issued with Domain=.mealiez.in (not scoped to a single subdomain) so a session established on order.mealiez.in is recognized by app.mealiez.in and vice versa, enabling the redirect described in FR-SUB-2 (Section 5) without a second login. This is configuration, not new code, but must be validated against both apps' Supabase client setup (lib/supabase/server.ts, lib/supabase/middleware.ts) before broader feature work begins — see SR-ENV-4 and TC-SSO-1.

### 4.7.1 Cookie Governance \[Fixes RA-09, RA-10\]

Because a Domain=.mealiez.in cookie is readable by any current or future subdomain of mealiez.in, the following governance rules apply and are treated as hard requirements, not configuration suggestions:

**NFR-SEC-6** Every subdomain provisioned under mealiez.in (staging, marketing, or any future subdomain) shall meet the same security baseline as the two production applications — HTTPS-only, no third-party script injection without review, and no subdomain shall be granted DNS delegation to a party outside the engineering team.

**NFR-SEC-7** Auth cookies shall be issued with Secure, HttpOnly, and SameSite=Lax attributes at minimum. SameSite=Lax (not None) is selected because the SSO redirect (3.8.2, 3.8.4) is a top-level navigation, which Lax permits, while still blocking the cookie from being attached to cross-site subrequests — closing the CSRF vector RA-10 identified.

**NFR-SEC-8** All state-changing Commerce API requests (POST/PATCH/DELETE) shall require the Authorization: Bearer header in addition to any cookie present, and shall not accept cookie-only authentication for mutations, so that CSRF via cookie-riding is not viable even under the shared-cookie-domain model.

### 4.7.2 Cookie-Domain Rollback Consequence \[Fixes RA-11\]

If the .mealiez.in cookie-domain configuration must be reverted for any reason after launch, all previously issued cross-domain sessions become invalid and affected users will need to re-authenticate once. This is an accepted, documented consequence, not an open unknown — it is restated in the Rollback Plan (Section 13.6).

# 5\. Functional Requirements — mealiez-online-ordering (order.mealiez.in)

## 5.1 Marketplace

Actors: anonymous visitor, registered consumer. Preconditions: at least one tenant has is\_listed = true.

**FR-MKT-1** Display nearby/browsable messes to an authenticated or anonymous visitor (public read of listed tenants).

**FR-MKT-2** Show mess detail pages: menu, plans/pricing, ratings, location, operating hours.

**FR-MKT-3** Support search/filter by location, cuisine, price range, and rating.

**FR-MKT-4** Tenants control marketplace visibility via a new tenants.is\_listed flag (default false), set from the ERP's settings module.

**FR-MKT-5** Marketplace listing pages shall be paginated (default page size 20) to remain performant as tenant count grows (see NFR-PERF-2).

## 5.2 Consumer Registration and Profile

**FR-ACC-1** A visitor can register with email/phone + password via Supabase Auth, creating a users row with tenant\_id = NULL.

**FR-ACC-2** A registered consumer can view/edit their profile (name, phone, avatar) from an Account area.

**FR-ACC-3** A registered consumer can view their current membership status (none / subscribed to <mess name>).

## 5.3 Subscription (Join Mess)

**FR-SUB-1** A logged-in consumer can subscribe to a mess's plan, triggering payment and then join\_mess().

**FR-SUB-2** \[Fixes RA-04\] On successful checkout, the subscription shall enter status='pending\_confirmation' and the client shall display a brief “confirming your subscription” state. The redirect into app.mealiez.in's Member Dashboard via SSO shall occur only after the server confirms subscription status='active' following the payment webhook (Section 8.7/8.8) — never immediately on the client-side checkout call returning — so a user is never sent into a dashboard for a membership that is not yet confirmed.

**FR-SUB-3** Subscription cancellation/expiry shall clear users.tenant\_id (or mark the membership inactive per the policy in Open Item OI-3) so ERP access is revoked without deleting the global identity.

**FR-SUB-4** The system shall prevent a consumer from holding two simultaneous active subscriptions, consistent with the single-tenant\_id limitation in Section 4.5, and shall present a clear error if attempted.

## 5.4 Cart, Checkout, Orders

**FR-ORD-1** A subscribed or one-off consumer can add menu items to a cart scoped to a single mess at a time.

**FR-ORD-2** Checkout creates an order, applies coupons if present, and integrates with the selected payment gateway behind the /api/v1/payments boundary.

**FR-ORD-3** Consumers can view order status and order history (/api/v1/orders, scoped to their own user\_id).

**FR-ORD-4** Mess owners/staff can update order status (placed → preparing → ready → delivered / cancelled) via the ERP's Online Ordering module, which calls PATCH /api/v1/orders/:id/status.

**FR-ORD-5** The system shall prevent checkout of an empty cart and shall re-validate item availability at checkout time (an item may have gone unavailable since being added).

**FR-ORD-6** \[Fixes RA-05, RA-22\] menu\_items shall carry a nullable stock\_qty column. Where stock\_qty is set (finite-capacity items), checkout shall decrement it via a single atomic, row-locking statement (e.g., UPDATE menu\_items SET stock\_qty = stock\_qty - :n WHERE id = :id AND stock\_qty >= :n RETURNING stock\_qty) rather than a separate read-then-write availability check, so two simultaneous checkouts of the last unit cannot both succeed. Where stock\_qty is NULL, the item is treated as unlimited-availability by explicit design.

**FR-ORD-7** \[Fixes RA-08\] Order status shall follow an explicit, server-enforced state machine: pending\_payment → placed → preparing → ready → delivered, with cancelled reachable from pending\_payment, placed, or preparing only. Any PATCH request for a transition not in this table shall be rejected with HTTP 409 and error code INVALID\_STATUS\_TRANSITION; validation occurs server-side regardless of what the UI allows.

## 5.5 Wallet, Payments and Coupons

**FR-WAL-1** Each consumer has a wallet balance usable at checkout; transactions are recorded in wallet\_transactions.

**FR-WAL-2** All payment provider interaction is isolated behind /api/v1/payments so the provider can be swapped without touching order/cart logic.

**FR-WAL-3** A failed or pending payment shall not create a confirmed order; the order shall remain in a pending\_payment state until the provider confirms success via webhook.

**FR-WAL-4** \[Fixes RA-14\] Payment webhook processing shall update order status, record the wallet\_transaction (if applicable), and mark coupon consumption inside a single database transaction, keyed idempotently on payments.provider\_ref, so a crash or duplicate delivery mid-sequence cannot leave order/wallet/coupon state inconsistent with each other.

**FR-WAL-5** \[Fixes RA-15\] Payment status success and failed are terminal states once set from a verified webhook; a later-arriving webhook event for the same provider\_ref that would overwrite a terminal state (e.g., a delayed failed after success) shall be logged and discarded, not applied.

**FR-WAL-6** \[Fixes RA-16\] Refunds may be initiated by tenant staff (via the ERP Online Ordering module) for an order in status placed, preparing, or ready, or by platform support for any order within a defined refund window. A refund transitions the order to cancelled (if not yet delivered) or leaves status unchanged with a linked refund record (if already delivered), and always credits wallet\_transactions with type='credit' and ref=<order id>.

**FR-CPN-1** A consumer can apply a valid, unexpired coupon code at checkout; invalid/expired codes are rejected with a clear message.

## 5.6 Ratings and Reviews

**FR-RVW-1** A consumer who has completed at least one order or subscription period with a mess can submit a rating and review, surfaced on the mess's marketplace detail page.

**FR-RVW-2** A consumer may edit or delete only their own review; mess owners may respond to but not delete a consumer's review.

## 5.7 Notifications

**FR-NTF-1** The system shall notify a consumer (in-app, and email via the existing Resend integration) on order status changes and subscription confirmation.

# 6\. Functional Requirements — mealiez-saas Modifications (app.mealiez.in)

## 6.1 New Online Ordering Module

**FR-ERP-1** Add a new sidebar section “Online Ordering” visible to admin/manager roles, gated by a new online\_ordering entry in tenant\_features (default disabled, consistent with the existing feature-gate pattern for inventory\_management, pre\_meal\_requests, etc.).

**FR-ERP-2** The module shall display incoming online orders, order status controls, and basic online-order menu management — all rendered from data fetched via the Commerce API, never from local tables.

**FR-ERP-3** The ERP shall not create tables for carts, orders, subscriptions, wallet, or payments — these remain exclusively owned by mealiez-online-ordering's schema domain even though both live in the same physical database.

**FR-ERP-4a** The module shall show a real-time-ish (polling or Supabase Realtime subscription) count of new/unacknowledged online orders in the sidebar badge.

## 6.2 Commerce Client SDK

**FR-ERP-4** Introduce services/commerce.ts in mealiez-saas as the single integration point for all Commerce API calls (getOrders, updateOrderStatus, createMenu, getCustomers, etc.), replacing ad-hoc fetch() calls scattered through the module.

// services/commerce.ts 
export async function getOrders(tenantId: string) { /\* GET /api/v1/orders \*/ } 
export async function updateOrderStatus(orderId: string, status: string) { /\* PATCH /api/v1/orders/:id/status \*/ } 
export async function createMenu(payload: MenuInput) { /\* POST /api/v1/menus \*/ } 
export async function getCustomers(tenantId: string) { /\* GET /api/v1/customers \*/ }

**FR-ERP-5** Every Commerce API call from the ERP shall forward the current user's Supabase access token as Authorization: Bearer <token>; the Commerce API re-validates identity, tenant membership, and role server-side. The ERP frontend is never trusted as the authorization boundary.

## 6.3 requireTenantMembership Guard

As specified in FR-ID-5, this guard is added to lib/auth/guards.ts alongside the existing requireAuth/requireAdmin/requireManager/requireSuperAdmin, following the same rank-check pattern already in use.

## 6.4 Redirect and Session Behavior

**FR-ERP-6** middleware.ts and DeviceRedirector.tsx shall be updated to route authenticated users with tenant\_id = NULL to order.mealiez.in rather than /dashboard or /m/home.

**FR-ERP-7** No changes are required to existing RLS policies, meal/attendance/inventory tables, or the (mobile)/(web)/(superadmin) route groups beyond the guard and redirect additions above.

## 6.5 Settings — Marketplace Listing Controls

**FR-ERP-8** The existing Settings module shall gain a Marketplace Listing panel where an admin toggles tenants.is\_listed and edits description/cover\_image/location fields consumed by FR-MKT-2.

## 6.6 Cross-Repo Logic Discipline \[Fixes RA-28\]

**FR-ERP-9** All pricing, discount, and coupon-total calculations shall be performed exclusively by the Commerce API (mealiez-online-ordering). The ERP shall never re-implement this calculation client-side, even for a read-only order-total display — it shall render the total returned by the API. This is the single mechanical safeguard against RULE-1 drift until Phase 2 (Section 15.2) extracts a shared service.

**FR-ERP-10** \[Fixes RA-24\] Disabling the online\_ordering feature flag for a tenant shall stop new cart/checkout activity for that tenant but shall not interrupt orders already in placed, preparing, or ready status — staff retain access to update in-flight orders to completion even while the flag is off.

# 7\. Data Model

## 7.1 Modified Table

| **Table** | **Change** | **Reason** |
| --- | --- | --- |
| users | tenant\_id: NOT NULL → NULLABLE | Allow an identity to exist before any mess membership (Section 4). |

## 7.2 New Commerce Tables — Detailed Schema

Unless otherwise noted, every table below also carries created\_at timestamptz default now() and updated\_at timestamptz default now() (updated via trigger, matching the existing platform convention).

### 7.2.1 plans

| **Column** | **Type** | **Notes** |
| --- | --- | --- |
| id | uuid, PK | default gen\_random\_uuid() |
| tenant\_id | uuid, FK → tenants.id | not null |
| name | text | e.g. “Monthly Full Board” |
| price | numeric | not null |
| billing\_cycle | text | monthly | weekly | one\_time |
| is\_active | boolean | default true |

### 7.2.2 subscriptions

| **Column** | **Type** | **Notes** |
| --- | --- | --- |
| id | uuid, PK | default gen\_random\_uuid() |
| user\_id | uuid, FK → users.id | not null |
| tenant\_id | uuid, FK → tenants.id | not null |
| plan\_id | uuid, FK → plans.id | not null |
| status | text | active | cancelled | expired |
| started\_at | timestamptz | not null |
| ends\_at | timestamptz | nullable |
| cancelled\_at | timestamptz | nullable |

### 7.2.3 menus

| **Column** | **Type** | **Notes** |
| --- | --- | --- |
| id | uuid, PK | default gen\_random\_uuid() |
| tenant\_id | uuid, FK → tenants.id | not null |
| name | text | e.g. “Lunch Menu” |
| is\_active | boolean | default true |

### 7.2.4 menu\_items

| **Column** | **Type** | **Notes** |
| --- | --- | --- |
| id | uuid, PK | default gen\_random\_uuid() |
| menu\_id | uuid, FK → menus.id | not null |
| name | text | not null |
| price | numeric | not null |
| is\_available | boolean | default true |
| stock\_qty | integer, nullable | \[Fixes RA-05, RA-22\] NULL = unlimited; when set, decremented atomically at checkout per FR-ORD-6 |
| image\_url | text | nullable, Supabase Storage reference |

### 7.2.5 carts

| **Column** | **Type** | **Notes** |
| --- | --- | --- |
| id | uuid, PK | default gen\_random\_uuid() |
| user\_id | uuid, FK → users.id | not null, one open cart per user (unique partial index WHERE status='open') |
| tenant\_id | uuid, FK → tenants.id | cart is single-mess scoped (FR-ORD-1) |
| status | text | open | converted | abandoned |

### 7.2.6 cart\_items

| **Column** | **Type** | **Notes** |
| --- | --- | --- |
| id | uuid, PK | default gen\_random\_uuid() |
| cart\_id | uuid, FK → carts.id | not null |
| menu\_item\_id | uuid, FK → menu\_items.id | not null |
| qty | integer | not null, > 0 |

### 7.2.7 orders

| **Column** | **Type** | **Notes** |
| --- | --- | --- |
| id | uuid, PK | default gen\_random\_uuid() |
| user\_id | uuid, FK → users.id | not null |
| tenant\_id | uuid, FK → tenants.id | not null |
| status | text | pending\_payment | placed | preparing | ready | delivered | cancelled |
| total | numeric | not null |
| coupon\_id | uuid, FK → coupons.id | nullable |
| placed\_at | timestamptz | nullable until payment confirmed |

### 7.2.8 order\_items

| **Column** | **Type** | **Notes** |
| --- | --- | --- |
| id | uuid, PK | default gen\_random\_uuid() |
| order\_id | uuid, FK → orders.id | not null |
| menu\_item\_id | uuid, FK → menu\_items.id | not null |
| qty | integer | not null |
| unit\_price | numeric | not null, snapshot at order time |

### 7.2.9 wallets

| **Column** | **Type** | **Notes** |
| --- | --- | --- |
| id | uuid, PK | default gen\_random\_uuid() |
| user\_id | uuid, FK → users.id | unique, one wallet per user |
| balance | numeric | not null, default 0 |

### 7.2.10 wallet\_transactions

| **Column** | **Type** | **Notes** |
| --- | --- | --- |
| id | uuid, PK | default gen\_random\_uuid() |
| wallet\_id | uuid, FK → wallets.id | not null |
| amount | numeric | not null |
| type | text | credit | debit |
| ref | text | order id or refund reference |

### 7.2.11 payments

| **Column** | **Type** | **Notes** |
| --- | --- | --- |
| id | uuid, PK | default gen\_random\_uuid() |
| order\_id | uuid, FK → orders.id | not null |
| provider | text | e.g. razorpay |
| provider\_ref | text | gateway transaction id, unique (idempotency key) |
| status | text | initiated | success | failed | refunded |
| amount | numeric | not null |

### 7.2.12 coupons

| **Column** | **Type** | **Notes** |
| --- | --- | --- |
| id | uuid, PK | default gen\_random\_uuid() |
| tenant\_id | uuid, nullable | null = platform-wide coupon |
| code | text | unique, not null |
| discount\_type | text | percentage | flat |
| value | numeric | not null |
| expires\_at | timestamptz | nullable |

### 7.2.13 ratings\_reviews

| **Column** | **Type** | **Notes** |
| --- | --- | --- |
| id | uuid, PK | default gen\_random\_uuid() |
| user\_id | uuid, FK → users.id | not null |
| tenant\_id | uuid, FK → tenants.id | not null |
| rating | integer | 1–5, not null |
| comment | text | nullable |
| owner\_reply | text | nullable (FR-RVW-2) |

## 7.3 Tenant Marketplace Fields

The existing tenants table gains marketplace-facing columns: is\_listed (boolean, default false), description, cover\_image\_url, and location fields (lat/long or address) to support FR-MKT-1 through FR-MKT-3, without altering existing tenant management flows in the ERP.

## 7.4 Entity Relationship Summary

users (1) — (0..1 active) subscriptions (n..1) tenants; users (1) — (0..1) carts (1) — (n) cart\_items; users (1) — (n) orders (1) — (n) order\_items; orders (1) — (0..1) payments; users (1) — (1) wallets (1) — (n) wallet\_transactions; tenants (1) — (n) menus (1) — (n) menu\_items; tenants (1) — (n) coupons; users (n) — (n) tenants via ratings\_reviews.

## 7.5 RLS Approach for Commerce Tables

Commerce tables are scoped two ways: tenant-side rows (menus, order visibility for staff) reuse the existing get\_tenant\_id()/get\_user\_role() RLS functions unchanged; consumer-owned rows (cart, orders, wallet, subscriptions) are scoped by auth.uid() = user\_id, since a consumer accessing their own order is not necessarily a tenant member with a role-ranked JWT claim. Both patterns coexist on the same table where relevant (e.g., orders visible to the owning consumer AND to staff of the order's tenant).

\-- Example: orders visible to owner OR tenant staff 
CREATE POLICY orders\_select ON orders FOR SELECT 
USING ( 
user\_id = auth.uid() 
OR tenant\_id = get\_tenant\_id() 
);

### 7.5.1 Dual-Scoped Policy Discipline \[Fixes RA-20\]

**NFR-SEC-9** Every table combining tenant-scoped and user-owned access via an OR condition (orders, order\_items) shall have its RLS policy written out explicitly and peer-reviewed individually — no policy is copy-pasted across tables without re-verifying both branches of the OR against that specific table's semantics. Each such table has a dedicated negative-test entry in Section 12 (not just a single representative example).

### 7.5.2 RLS Helper NULL-Input Audit \[Fixes RA-21\]

**NFR-SEC-10** get\_tenant\_id() and get\_user\_role() shall be explicitly unit-tested against a JWT with tenant\_id = NULL (the new unsubscribed-consumer state introduced by Section 4.2) before this release ships, and the full existing ERP regression suite (Section 12.9) shall include at least one NULL-tenant test account, not only accounts exercising the new feature paths. This closes the risk that a helper function written for a pre-nullable tenant\_id world behaves unpredictably on NULL input and silently regresses existing ERP RLS policies that were never touched by this project.

## 7.6 Indexing Strategy

- orders(tenant\_id, status) — ERP incoming-orders list, filtered by status.
- orders(user\_id, placed\_at desc) — consumer order history, paginated.
- menus(tenant\_id), menu\_items(menu\_id, is\_available) — marketplace detail + cart validation.
- subscriptions(user\_id) UNIQUE partial index WHERE status='active' — \[Fixes RA-19\] database-enforced single active membership, not just an FR-level rule.
- tenants(is\_listed) partial index WHERE is\_listed = true — marketplace listing query.
- \[Fixes RA-26\] tenants(location) geospatial index (PostGIS earthdistance/cube extension, or a bounding-box index if PostGIS is unavailable on the hosting tier) — required before FR-MKT-1/3 “nearby mess” search ships, not added reactively after a performance incident.

## 7.7 Migration Execution Order

- 1\. ALTER TABLE users (drop NOT NULL) — additive, zero downtime.
- 2\. Create new commerce tables and indexes, including the subscriptions active-membership unique index and the tenants geospatial index — additive, zero downtime.
- 3\. Add tenants marketplace columns and menu\_items.stock\_qty — additive, zero downtime.
- 4\. Create/replace RPCs (join\_mess as a single transaction, updated onboard\_new\_tenant) — additive.
- 5\. Add new RLS policies on new tables only, peer-reviewed per Section 7.5.1 — no existing policy is altered.
- 6\. \[Fixes RA-21\] Run the NULL-tenant-JWT unit tests against get\_tenant\_id()/get\_user\_role() and the full existing ERP regression suite before promoting this migration set to production.

## 7.8 Storage Bucket Policy \[Fixes RA-31\]

**NFR-SEC-11** New Supabase Storage buckets introduced for this release (menu-images, cover-images) shall apply the same tenant-scoping discipline as table RLS — a tenant's staff may only write to paths scoped to their own tenant\_id, and public read access is limited to buckets intentionally serving marketplace-public content. Uploads shall be validated for file type and a maximum size limit (e.g., 5MB) at upload time to prevent abuse.

# 8\. External Interface Requirements — Commerce API

## 8.1 Versioning and Conventions

All endpoints are namespaced /api/v1/... from initial launch. Requests and responses are JSON. Timestamps are ISO-8601 UTC. Pagination uses ?page= and ?page\_size= query params with { data, page, page\_size, total } response envelopes for list endpoints.

### 8.1.1 Contract Compatibility Policy \[Fixes RA-06\]

**NFR-MAINT-4** Because mealiez-online-ordering and mealiez-saas deploy independently (NFR-SCALE-2), changes to /api/v1/\* shall be additive-only within v1 (new optional fields, new endpoints) — no field removal, type change, or required-field addition to an existing v1 response without a version bump to /api/v2/\*. Both repositories' CI shall run automated contract tests against a shared schema definition (e.g., a checked-in OpenAPI/Zod schema in both repos, or a generated client) so a breaking change is caught in CI before it reaches a deployed environment, not discovered by the ERP failing at runtime.

## 8.2 Authentication and Request-Scoping \[Fixes RA-01\]

Every request carries Authorization: Bearer <supabase\_access\_token>. The API independently validates identity, tenant membership, and role — it never trusts tenant\_id or role claims asserted by the calling frontend, only the verified JWT. Unauthenticated requests to consumer-owned or tenant-owned endpoints return 401; authenticated but unauthorized requests return 403.

**NFR-SEC-12** All Commerce API route handlers, with the sole exception of the payment webhook (8.7), shall construct their Supabase client using the caller's forwarded JWT (an anon-key client authenticated as that user), not the service-role key — so RLS is actually enforced on every query the handler makes, and the “RLS as defense-in-depth” posture stated throughout this document (NFR-SEC-2) is true in practice, not just in policy text.

**NFR-SEC-13** The payment webhook handler is the only route permitted to use the service-role key (it has no end-user JWT to forward, since the caller is the payment provider). Because this bypasses RLS, the handler shall perform its own explicit, hand-written authorization checks (verify the order belongs to the tenant/user referenced in the payload) before any write, and its code path shall be flagged for mandatory second-reviewer sign-off (see RACI, Section 1.9).

## 8.3 Standard Error Format

{ "error": { "code": "ORDER\_NOT\_FOUND", "message": "Order does not exist or is not visible to this user." } }

### 8.3.1 Error Code Reference \[Fixes RA-07\]

| **HTTP Status** | **Error Code** | **Meaning / When Returned** |
| --- | --- | --- |
| 401 | UNAUTHENTICATED | Missing or invalid/expired Bearer token. |
| 403 | NOT\_A\_MEMBER | Authenticated but tenant\_id is NULL and the route requires membership (mirrors FR-ID-9). |
| 403 | FORBIDDEN\_TENANT | Authenticated staff token does not match the resource's tenant\_id. |
| 404 | ORDER\_NOT\_FOUND / TENANT\_NOT\_FOUND / ITEM\_NOT\_FOUND | Resource does not exist or is not visible to this caller. |
| 409 | OUT\_OF\_STOCK | Checkout attempted against a menu\_item with insufficient stock\_qty (FR-ORD-6). |
| 409 | INVALID\_STATUS\_TRANSITION | Order status PATCH requests a transition not permitted by the state machine (FR-ORD-7). |
| 409 | ALREADY\_SUBSCRIBED | Consumer already has an active subscription (FR-SUB-4). |
| 422 | INVALID\_COUPON | Coupon code does not exist, is expired, or is not applicable. |
| 429 | RATE\_LIMITED | Request exceeds the limits in Section 8.6; Retry-After header included. |

## 8.4 Endpoint Specification

| **Endpoint** | **Method** | **Auth** | **Request** | **Response (200)** |
| --- | --- | --- | --- | --- |
| /api/v1/marketplace | GET | Public | ?q=&lat=&lng=&page= | { data: Tenant\[\], page, total } |
| /api/v1/marketplace/:tenantId | GET | Public | \- | Tenant detail + menu summary + rating avg |
| /api/v1/menus | GET | Public/Consumer | ?tenantId= | MenuItem\[\] |
| /api/v1/menus | POST | Tenant staff (Bearer) | MenuItem payload | Created MenuItem |
| /api/v1/cart | GET | Consumer (Bearer) | \- | Cart with items |
| /api/v1/cart | POST | Consumer (Bearer) | { menuItemId, qty } | Updated Cart |
| /api/v1/cart | PATCH | Consumer (Bearer) | { itemId, qty } | Updated Cart |
| /api/v1/checkout | POST | Consumer (Bearer) | { cartId, couponCode? } | { orderId, paymentIntent } |
| /api/v1/orders | GET | Consumer or Tenant staff (Bearer) | ?tenantId= or own user | Order\[\] |
| /api/v1/orders/:id/status | PATCH | Tenant staff (Bearer) | { status } | Updated Order |
| /api/v1/subscriptions | POST | Consumer (Bearer) | { tenantId, planId } | Subscription (triggers join\_mess) |
| /api/v1/subscriptions | GET | Consumer (Bearer) | \- | Current subscription or null |
| /api/v1/wallet | GET | Consumer (Bearer) | \- | { balance, transactions\[\] } |
| /api/v1/payments/webhook | POST | Provider signature | Provider payload | 200 ack |
| /api/v1/refunds | POST | Tenant staff or platform support (Bearer) | { orderId, reason } | Refund record (FR-WAL-6) |
| /api/v1/customers | GET | Tenant staff (Bearer) | ?tenantId= | Customer\[\] (online-order customers) |

## 8.5 Request/Response Examples

### 8.5.1 POST /api/v1/checkout

// Request 
POST /api/v1/checkout 
Authorization: Bearer <token> 
{ "cartId": "c1a2...", "couponCode": "WELCOME10" } 

// Response 200 
{ 
"orderId": "o9f3...", 
"status": "pending\_payment", 
"total": 342.00, 
"paymentIntent": { "provider": "razorpay", "clientSecret": "..." } 
} 

// Response 409 (stock race lost) 
{ "error": { "code": "OUT\_OF\_STOCK", "message": "Item no longer available in requested quantity." } }

### 8.5.2 POST /api/v1/subscriptions

// Request 
POST /api/v1/subscriptions 
Authorization: Bearer <token> 
{ "tenantId": "t44c...", "planId": "p001..." } 

// Response 200 (status pending\_confirmation until webhook confirms — FR-SUB-2) 
{ 
"subscriptionId": "s772...", 
"status": "pending\_confirmation", 
"redirectTo": null 
}

### 8.5.3 PATCH /api/v1/orders/:id/status

// Request (called from services/commerce.ts in the ERP) 
PATCH /api/v1/orders/o9f3.../status 
Authorization: Bearer <staff token> 
{ "status": "preparing" } 

// Response 200 
{ "orderId": "o9f3...", "status": "preparing", "updatedAt": "2026-07-12T10:15:00Z" } 

// Response 409 (invalid transition, e.g. delivered -> preparing) 
{ "error": { "code": "INVALID\_STATUS\_TRANSITION", "message": "Cannot move from delivered to preparing." } }

## 8.6 Rate Limiting

Public marketplace endpoints are rate-limited per IP (e.g., 60 req/min) to protect against scraping/abuse; authenticated endpoints are rate-limited per user\_id (e.g., 120 req/min). Exceeding the limit returns 429 with a Retry-After header. See Section 16 for rate-limiting's role in the 1,000-concurrent-user capacity plan.

## 8.7 Payment Webhooks \[Fixes RA-14, RA-15\]

The payment provider's webhook is the sole source of truth for payment success/failure; the client-side checkout response is advisory only. /api/v1/payments/webhook verifies the provider's signature before mutating any order/payment row, and is idempotent against provider retries (keyed on provider\_ref). Per FR-WAL-4, the order/wallet/coupon effects of a successful webhook are applied inside a single transaction. Per FR-WAL-5, success and failed are terminal states.

## 8.8 Cross-Subdomain Session Sharing (Interface Risk) \[Governed per Section 4.7.1\]

order.mealiez.in and app.mealiez.in are different subdomains; Supabase's sb-\* auth cookies must be issued with a shared parent domain (.mealiez.in) for SSO redirects to work without forcing re-login. This is a configuration item to validate early (SR-ENV-4, TC-SSO-1), governed by the cookie-security requirements NFR-SEC-6 through NFR-SEC-8 in Section 4.7.1 — not an unmanaged risk.

# 9\. Non-Functional Requirements

## 9.1 Performance

**NFR-PERF-1** \[Revised, was ≤ 500\] Commerce API route handlers are stateless and horizontally scalable under the existing hosting pattern (no in-memory session state). The platform shall be designed and load-tested to sustain 1,000 concurrent consumers; see Section 16 for the connection-pooling, caching, and load-test plan that makes this target verifiable rather than aspirational.

**NFR-PERF-2** Marketplace listing/search endpoints shall be paginated from launch (default 20/page) to avoid full-table scans as tenant count grows.

**NFR-PERF-3** p95 API response time for read endpoints (marketplace, menus, orders list) shall be under 500ms under the 1,000-concurrent-consumer target load (Section 16.4).

**NFR-PERF-4** Checkout/payment-initiation endpoint p95 shall be under 1.5s excluding third-party gateway latency, under the same target load.

**NFR-PERF-5** \[New, Section 16\] All database access from Commerce API route handlers shall go through Supabase's connection pooler (Supavisor, transaction mode) rather than direct Postgres connections, to avoid connection exhaustion under concurrent serverless invocations.

## 9.2 Security

**NFR-SEC-1** The Commerce API must independently verify every request's JWT and never trust client-asserted tenant\_id/role.

**NFR-SEC-2** RLS remains the defense-in-depth layer under the API layer for all new commerce tables, enforced in practice via the JWT-scoped client pattern mandated in NFR-SEC-12 (Section 8.2), consistent with the existing platform's security posture.

**NFR-SEC-3** Payment provider secrets/webhook signing keys are isolated to the /api/v1/payments boundary and never exposed to either frontend bundle (server-only, dynamic env access per existing convention).

**NFR-SEC-4** All new server routes shall use the dynamic process.env\[KEY\] access pattern already established in the codebase to prevent Webpack from inlining secrets into client bundles.

**NFR-SEC-5** Input validation on all Commerce API request bodies via Zod schemas, matching the existing lib/validations/ convention.

Additional security requirements NFR-SEC-6 through NFR-SEC-13, covering cookie governance, CSRF posture, RLS request-scoping, and Storage bucket policy, are specified alongside their originating sections (4.7.1, 7.5, 7.8, 8.2) and consolidated in Appendix E.

## 9.3 Scalability

**NFR-SCALE-1** Database indexes (Section 7.6) shall be in place before launch, not added reactively after a performance incident.

**NFR-SCALE-2** The Commerce API shall be deployable independently of the ERP so consumer-side traffic spikes (e.g., marketing campaigns) do not affect ERP availability.

**NFR-SCALE-3** \[New, Section 16\] The marketplace read path (listing, search, tenant detail) shall be served through a caching layer (HTTP cache headers plus an in-memory or edge cache) so that read traffic at the 1,000-concurrent target does not translate 1:1 into database load.

## 9.4 Availability and Reliability

**NFR-AVAIL-1** Target uptime for both applications: 99.5% monthly, consistent with a single-region Supabase/hosting deployment.

**NFR-AVAIL-2** Payment webhook processing shall be idempotent and retry-safe (Section 8.7), and transactional per FR-WAL-4.

**NFR-AVAIL-3** Daily automated Supabase database backups shall be enabled and retained per the hosting plan's included window.

## 9.5 Maintainability

**NFR-MAINT-1** All ERP-to-Commerce-API calls go through services/commerce.ts (FR-ERP-4) so a future host/protocol change is a one-file edit.

**NFR-MAINT-2** API versioning (Section 8.1) is mandatory from the first deployed endpoint, not retrofitted later.

**NFR-MAINT-3** New commerce-domain migrations shall follow the existing numbered-migration-file convention already used in supabase/migrations/.

**NFR-MAINT-4** See Section 8.1.1 — additive-only v1 contract policy with automated contract tests.

**NFR-MAINT-5** \[Fixes RA-25\] Blocking lint and TypeScript type-check gates shall be enabled in CI for all new commerce-domain code paths in both repositories (Commerce API handlers, services/commerce.ts, and the Online Ordering module), even though the existing production CI configuration ignores build-time errors elsewhere. This is resolved as a requirement, not deferred as Open Item OI-4.

## 9.6 Usability and Accessibility

**NFR-UX-1** Consumer-facing pages on order.mealiez.in shall be mobile-first and usable one-handed, consistent with the existing mobile PWA's design language.

**NFR-UX-2** Core marketplace and checkout flows shall meet WCAG 2.1 AA contrast and tap-target-size guidance.

## 9.7 Compliance

**NFR-COMP-1** Card/payment data shall never touch Mealiez servers directly; the chosen gateway must be PCI-DSS compliant and tokenize card data client-side or via hosted checkout.

**NFR-COMP-2** Consumer personal data handling (name, phone, location) shall follow the same data-minimization posture as the existing ERP's member data.

**NFR-COMP-3** \[Fixes RA-27\] Tax/GST invoicing applicability for consumer food-ordering transactions shall be reviewed with Product/Finance before the payment gateway integration (OI-1) is finalized, since invoicing requirements may affect the orders/payments schema (e.g., an invoice\_number or tax\_breakdown field). Tracked as Open Item OI-6 (Appendix D) pending that review.

## 9.8 Logging and Monitoring

**NFR-LOG-1** All Commerce API requests shall be logged with request id, user id (if authenticated), endpoint, status code, and latency, without logging payment card data or secrets.

**NFR-LOG-2** Payment webhook failures and signature-verification failures shall trigger an alert (Section 13.7).

**NFR-LOG-3** \[Fixes RA-30\] Order-status-change notifications (FR-NTF-1) shall be rate-limited/batched per recipient to avoid a notification burst (e.g., a bulk kitchen delay affecting many orders at once), and failed email sends shall be retried with a bounded backoff and moved to a dead-letter log after exhaustion rather than silently dropped.

# 10\. System Requirements

## 10.1 Development Environment

**SR-ENV-1** Node.js LTS (matching mealiez-saas's current version), npm, Supabase CLI for local DB emulation (project\_id, DB port 54322, API port 54321, matching existing supabase/config.toml).

**SR-ENV-2** Both repositories shall be runnable locally against a shared local Supabase instance (supabase start) with seed data covering: a listed tenant, a menu, a test consumer with tenant\_id NULL, and a test consumer with an active subscription.

## 10.2 Staging Environment

**SR-ENV-3** A staging Supabase project (or a clearly isolated schema/branch) mirroring production migrations, with staging deployments of both order.mealiez.in and app.mealiez.in equivalents (e.g., staging-order.mealiez.in, staging-app.mealiez.in) for pre-release verification (Section 12) and UAT.

**SR-ENV-4** Cross-subdomain cookie sharing (.mealiez.in) shall be validated in staging before production cutover — this is the single highest-priority environment validation item (see Risk R-1, Section 14).

## 10.3 Production Environment

**SR-ENV-5** One production Supabase project shared by both deployments, per Rule RULE-2.

**SR-ENV-6** Both applications deployed on the existing hosting pattern (Netlify/Vercel, per the current mealiez-saas configuration) as independent deployments of independent repositories.

**SR-ENV-7** TLS/HTTPS enforced on both subdomains; HSTS enabled consistent with current production configuration.

## 10.4 Software and Tooling Requirements

| **Component** | **Requirement** |
| --- | --- |
| Framework | Next.js 14.x (App Router), React 18.x, TypeScript 5.x — matching existing stack |
| Database/Auth | Supabase (PostgreSQL, Auth, Storage, Edge Functions) — single shared project |
| Validation | zod, matching existing lib/validations/ convention |
| Email | Resend (existing integration, reused for order/subscription notifications) |
| Payments | PCI-DSS compliant gateway with webhook support (provider TBD, Open Item OI-1) |
| CI/CD | Existing build pipeline pattern (node scripts/inject-version.js && next build) reused for the new repo |

## 10.5 Third-Party Service Requirements

- Payment gateway account with sandbox/test mode for staging.
- Resend account/API key (existing) reused, with a new sender identity if desired for consumer-facing emails (e.g., orders@notify.mealiez.in).
- DNS control over mealiez.in to configure order.mealiez.in and the shared-cookie domain.

## 10.6 Environment Variables (New/Changed)

| **Variable** | **Repo** | **Purpose** |
| --- | --- | --- |
| NEXT\_PUBLIC\_SUPABASE\_URL | Both (shared value) | Supabase project API URL |
| NEXT\_PUBLIC\_SUPABASE\_PUBLISHABLE\_KEY | Both (shared value) | Supabase anon key |
| SUPABASE\_SECRET\_KEY | Both (shared value, server-only) | Service-role key |
| COMMERCE\_API\_BASE\_URL | mealiez-saas | Base URL used by services/commerce.ts (order.mealiez.in/api/v1) |
| PAYMENT\_PROVIDER\_SECRET / WEBHOOK\_SIGNING\_KEY | mealiez-online-ordering | Payment gateway credentials, server-only |
| AUTH\_COOKIE\_DOMAIN | Both | .mealiez.in — enables cross-subdomain SSO (Section 4.7) |

# 11\. UI/UX Requirements Overview

## 11.1 order.mealiez.in — Key Screens

- Landing / marketplace home (search, featured messes).
- Mess detail (menu, plans, ratings, subscribe CTA).
- Registration / login.
- Cart / checkout / payment.
- Order tracking / order history.
- Account (profile, subscription status, wallet).

## 11.2 app.mealiez.in — New Screens

- Online Ordering: incoming orders list with status controls.
- Online Ordering: online-menu management.
- Settings: Marketplace Listing panel (is\_listed toggle, description, cover image, location).

## 11.3 Design System Reuse

Both applications reuse the existing shadcn/ui component set, Tailwind configuration, and Inter font already established in mealiez-saas, so the consumer app is visually consistent with the ERP's mobile PWA without introducing a second design system.

# 12\. Testing Strategy and Test Cases

## 12.1 Testing Levels

- Unit tests — RPCs (join\_mess, updated onboard\_new\_tenant), pricing/coupon calculation, wallet debit/credit logic.
- Integration tests — Commerce API route handlers against a local Supabase instance, including RLS behavior.
- Contract tests — services/commerce.ts against the live /api/v1 shape, to catch breaking changes early.
- End-to-end (E2E) tests — full user journeys across both applications (registration → subscribe → SSO redirect → ERP dashboard).
- Security tests — RLS bypass attempts, JWT tampering, cross-tenant data access attempts.
- Performance tests — load test on marketplace and checkout endpoints against NFR-PERF targets.
- User Acceptance Testing (UAT) — mess owner and consumer personas on staging.

## 12.2 Test Environment Strategy

Unit and integration tests run against the local Supabase CLI instance in CI. E2E, security, and performance tests run against the staging environment described in Section 10.2, which must mirror production migrations and cookie-domain configuration exactly.

## 12.3 Entry and Exit Criteria

Entry: all migrations from Section 7.7 applied to staging; seed data present. Exit: 100% of Critical/High priority test cases in this section pass; no open Sev-1/Sev-2 defects; UAT sign-off obtained per Section 12.9.

## 12.4 Test Cases — Identity and Authentication

| **TC ID** | **Description** | **Steps (summary)** | **Expected Result** | **Priority** |
| --- | --- | --- | --- | --- |
| TC-ID-1 | Register new consumer, no tenant assigned | Register on order.mealiez.in with new email | users row created with tenant\_id = NULL, role = member | Critical |
| TC-ID-2 | Unsubscribed consumer cannot access ERP data | As TC-ID-1 user, query any tenant-scoped table | RLS denies all rows (empty result), no error leak | Critical |
| TC-ID-3 | join\_mess sets tenant\_id and role | Complete a subscription checkout | users.tenant\_id and role updated; subscriptions row created | Critical |
| TC-ID-4 | Stale JWT after tenant\_id change | Complete subscription without manual refresh | Client forces refreshSession(); new JWT reflects tenant\_id | Critical |
| TC-ID-5 | requireTenantMembership blocks unsubscribed user | As TC-ID-1 user, visit app.mealiez.in/dashboard | Redirected to order.mealiez.in marketplace, not dashboard | Critical |
| TC-ID-6 | Existing owner onboarding path unaffected | Register as a brand-new mess owner (no prior identity) | Tenant + admin user created as in current production behavior | Critical |
| TC-ID-7 | Existing global user becomes a mess owner | As a subscribed consumer, create a business | New tenant created; owner membership set on the existing identity | High |
| TC-ID-8 | Subscription cancellation revokes ERP access | Cancel an active subscription | tenant\_id cleared (or membership marked inactive); ERP access denied on next request | High |
| TC-ID-9 | \[RA-03\] Guard behavior differs by route type | Unsubscribed user hits an ERP page route, then an ERP API route directly | Page route redirects to marketplace; API route returns 403 NOT\_A\_MEMBER | High |
| TC-ID-10 | \[RA-02\] Session invalidated on cancellation | Cancel subscription without a manual client refresh | Cached JWT stops granting ERP access without waiting for natural expiry | High |

## 12.5 Test Cases — Marketplace, Subscription, Ordering

| **TC ID** | **Description** | **Steps (summary)** | **Expected Result** | **Priority** |
| --- | --- | --- | --- | --- |
| TC-MKT-1 | Anonymous visitor sees listed messes only | Load marketplace with mixed listed/unlisted tenants | Only is\_listed = true tenants appear | Critical |
| TC-MKT-2 | Marketplace pagination | Seed > 20 listed tenants, load page 2 | Correct second page of results returned | Medium |
| TC-ORD-1 | Cart is single-tenant scoped | Add items from Mess A, then attempt to add from Mess B | System blocks or clears cart per FR-ORD-1 rule, with clear messaging | High |
| TC-ORD-2 | Checkout blocks empty cart | Attempt checkout with 0 items | Checkout rejected with validation error | Medium |
| TC-ORD-3 | Checkout re-validates item availability | Item goes unavailable after add-to-cart, before checkout | Checkout fails gracefully, item flagged as unavailable | High |
| TC-ORD-4 | Order status update visible to consumer in near-real-time | Staff updates order status in ERP | Consumer's order tracking view reflects new status | High |
| TC-ORD-5 | Payment webhook idempotency | Provider sends the same webhook twice | Order/payment state changes exactly once, no duplicate wallet credit | Critical |
| TC-ORD-6 | Coupon validation | Apply expired coupon code | Rejected with clear error, order total unaffected | Medium |
| TC-WAL-1 | Wallet balance updates on refund | Trigger a refund on a completed order | wallet\_transactions records credit; balance increases correctly | High |
| TC-SUB-1 | \[RA-04\] SSO redirect gated on webhook confirmation | Complete checkout; delay the payment webhook artificially | User sees 'confirming' state, not redirected until status=active post-webhook | High |
| TC-ORD-7 | \[RA-08\] Invalid status transition rejected | Staff attempts delivered → preparing via PATCH | 409 INVALID\_STATUS\_TRANSITION; order status unchanged | Medium |
| TC-PAY-1 | \[RA-15\] Out-of-order webhook delivery | A delayed 'failed' webhook arrives after a 'success' webhook for the same provider\_ref | Terminal 'success' state is preserved; late event logged and discarded | High |
| TC-WAL-2 | \[RA-16\] Refund on an already-delivered order | Staff initiates refund on a delivered order | Order status unchanged, linked refund record created, wallet credited | Medium |

## 12.6 Test Cases — ERP Online Ordering Module and Commerce SDK

| **TC ID** | **Description** | **Steps (summary)** | **Expected Result** | **Priority** |
| --- | --- | --- | --- | --- |
| TC-ERP-1 | Feature flag gates Online Ordering module | Disable online\_ordering flag for a tenant | Sidebar section hidden for that tenant's users | High |
| TC-ERP-2 | ERP never queries commerce tables directly | Code review / static check of ERP repo | No direct Supabase queries against orders/cart/subscriptions tables found outside services/commerce.ts | Critical |
| TC-ERP-3 | Commerce API rejects unauthenticated ERP calls | Call getOrders() with an expired/invalid token | API returns 401; ERP surfaces a clear re-auth prompt | Critical |
| TC-ERP-4 | Staff can update order status end to end | Staff clicks status transition button | PATCH call succeeds; UI reflects new state; consumer notified (FR-NTF-1) | High |

## 12.7 Test Cases — Cross-Domain SSO and Security

| **TC ID** | **Description** | **Steps (summary)** | **Expected Result** | **Priority** |
| --- | --- | --- | --- | --- |
| TC-SSO-1 | Session recognized across subdomains | Log in on order.mealiez.in, then navigate to app.mealiez.in | User is recognized without a second login prompt | Critical |
| TC-SEC-1 | Cross-tenant data isolation | Tenant A staff attempts to read Tenant B's orders via API | 403/empty result; no data leak | Critical |
| TC-SEC-2 | JWT tampering rejected | Send a request with a manually edited tenant\_id claim | Server-side validation rejects the token; RLS/API deny access | Critical |
| TC-SEC-3 | Payment secrets not present in client bundle | Inspect built client JS for both apps | No payment provider secret/signing key present | Critical |
| TC-SEC-4 | \[RA-13\] Logout on one subdomain invalidates session on the other | Log in via SSO, then log out on app.mealiez.in | order.mealiez.in session is also invalidated on next request | High |
| TC-SEC-5 | \[RA-13\] Auth cookie not accessible to third-party script context | Attempt to read the sb-\* cookie via a script on a non-mealiez.in origin | Cookie is not accessible (Secure/HttpOnly enforced) | High |
| TC-SEC-6 | \[RA-10\] CSRF via cookie-riding blocked | Issue a state-changing request from a third-party origin using only the ambient cookie, no Authorization header | Request rejected (401/403); mutation requires Bearer token | High |

## 12.8 Test Cases — Concurrency and Race Conditions \[Fixes RA-12\]

| **TC ID** | **Description** | **Steps (summary)** | **Expected Result** | **Priority** |
| --- | --- | --- | --- | --- |
| TC-CONC-1 | Simultaneous checkout of last stock unit | Two clients checkout the same menu\_item with stock\_qty=1 at the same instant | Exactly one checkout succeeds; the other receives 409 OUT\_OF\_STOCK | Critical |
| TC-CONC-2 | Simultaneous subscribe-to-two-tenants attempt | Same user fires two subscribe requests to different tenants concurrently | Exactly one subscription becomes active; the other is rejected with 409 ALREADY\_SUBSCRIBED (unique index enforced) | Critical |
| TC-CONC-3 | Simultaneous order-status updates from two staff sessions | Two staff members PATCH the same order to different statuses at once | State machine (FR-ORD-7) allows only a valid sequential transition; the losing request receives 409 or a consistent final state, no corrupted intermediate state | High |
| TC-CONC-4 | Duplicate webhook delivery under load | Payment provider redelivers the same webhook concurrently with itself (retry storm) | Idempotency on provider\_ref ensures exactly-once effect (ties to TC-ORD-5) | Critical |

## 12.9 Regression Suite and UAT Sign-off

The regression suite executed before every release includes, at minimum, all Critical-priority test cases above plus the existing mealiez-saas regression suite (attendance, inventory, RLS) to confirm zero impact from the guard/redirect changes in Section 6, run with at least one NULL-tenant test account per RA-21/NFR-SEC-10. UAT sign-off requires a mess owner persona completing tenant creation, listing, and one full order lifecycle, and a consumer persona completing registration, subscription, SSO redirect, and one full order, on staging, with no Critical/High defects open.

\[Fixes RA-18\] In addition to the happy-path lifecycle, UAT sign-off requires at least one negative-path scenario per persona: a consumer experiencing a failed payment and a cancelled subscription, and a mess owner encountering an out-of-stock item at checkout and issuing a refund. Sign-off is not granted on happy-path completion alone.

# 13\. Deployment Plan

## 13.1 Branching and Release Strategy

Both repositories follow trunk-based development with short-lived feature branches, merged to main via pull request. Releases are cut from main and deployed to staging first, then production, per the gate in Section 12.3.

## 13.2 CI/CD Pipeline

- 1\. \[Fixes RA-25\] Lint + type-check, blocking for all new commerce-domain code paths per NFR-MAINT-5 — this is resolved as a requirement, not left as an open recommendation, even though the existing production config ignores build-time errors elsewhere in the ERP.
- 2\. Unit + integration tests (Section 12.1) against a local Supabase instance spun up in CI, including the concurrency test suite (Section 12.8) and contract tests (Section 8.1.1).
- 3\. Build (node scripts/inject-version.js && next build) — reused pattern from mealiez-saas.
- 4\. Deploy to staging automatically on merge to main.
- 5\. Manual promotion to production after Section 12.3 exit criteria are met.

## 13.3 Database Migration Procedure

- Migrations are additive-only for this release (Section 7.7) — no destructive changes to existing tables beyond the single NOT NULL removal.
- Apply migrations to staging first; run the full test suite (Section 12) against staging before promoting the same migration files to production.
- Apply to production during a low-traffic maintenance window; the NOT NULL removal and new-table creation are expected to be near-instant and non-locking on the existing production data volume.
- Rollback: because changes are additive, rollback is a matter of not routing traffic to the new code paths (feature-flag off) rather than reverting schema; a documented down-migration is still maintained for each new migration file.

## 13.4 Deployment Sequence for Go-Live

- 1\. Deploy mealiez-online-ordering to order.mealiez.in in a soft-launch (not linked from app.mealiez.in yet).
- 2\. Apply database migrations to production (Section 13.3).
- 3\. Validate cross-subdomain cookie/SSO behavior in production with an internal test account (TC-SSO-1 repeated in prod).
- 4\. Deploy the modified mealiez-saas (Online Ordering module + guards + redirects) with the online\_ordering feature flag left disabled for all tenants.
- 5\. Enable the online\_ordering feature flag for one pilot tenant; run the full order lifecycle end-to-end with real staff.
- 6\. Gradually enable the flag tenant-by-tenant; monitor per Section 13.7. If a flag is disabled mid-rollout for any tenant (incident response), in-flight orders continue to completion per FR-ERP-10 — only new cart/checkout activity stops.
- 7\. Announce marketplace publicly once a critical mass of tenants have is\_listed = true.

## 13.5 DNS and Cookie Configuration Steps

- Provision order.mealiez.in DNS record pointing to the new deployment.
- Configure Supabase Auth cookie domain as .mealiez.in on both applications' Supabase client setup (lib/supabase/server.ts, lib/supabase/middleware.ts) per FR from Section 4.7.
- Verify HTTPS/TLS certificates cover both subdomains.

## 13.6 Rollback Plan \[Scope Corrected per RA-23\]

Rollback is genuinely low-risk only up to the point where a production user first registers with tenant\_id = NULL. Before that point, rollback is achieved by disabling the online\_ordering flag and/or reverting the deployed build — no data migration reversal is required, since no NULL-tenant data yet exists.

After real consumers have registered with tenant\_id = NULL and placed orders, the NOT NULL constraint cannot be cleanly restored without a data decision: either those users are assigned a placeholder tenant (semantically wrong) or blocked from the ERP entirely (a real functional regression for anyone who has since subscribed). Post-go-live rollback is therefore feature-flag-only — disable online\_ordering and/or stop routing to order.mealiez.in — the schema change itself is not reversed. This distinction is treated as an explicit, accepted operational fact from go-live onward, not an open question.

## 13.7 Monitoring and Alerting

- API error-rate and latency dashboards for /api/v1/\* (per NFR-PERF-1–4), including the Section 16 capacity dashboards (pool utilization, cache hit rate).
- Alert on payment webhook signature-verification failures (NFR-LOG-2).
- Alert on RLS-denial spikes on commerce tables (possible misconfiguration or attack).
- Alert on OUT\_OF\_STOCK / 409 rate spikes on checkout (possible stock-decrement contention under load).
- Daily backup success/failure alert (NFR-AVAIL-3).

## 13.8 Go-Live Checklist

| **Item** | **Owner** | **Status Gate** |
| --- | --- | --- |
| All Critical/High test cases (Section 12) passing on staging | QA | Blocking |
| Cross-subdomain SSO verified on staging and production | DevOps | Blocking |
| Payment gateway live credentials configured and webhook verified | Engineering | Blocking |
| Database migrations applied and verified on production | DevOps | Blocking |
| Rollback plan reviewed with the team | Engineering Lead | Blocking |
| Pilot tenant order lifecycle completed successfully | Product | Blocking |

# 14\. Risk Management

| **ID** | **Risk** | **Impact** | **Mitigation** |
| --- | --- | --- | --- |
| R-1 | Cross-subdomain cookie sharing misconfigured | Broken SSO redirect between order.mealiez.in and app.mealiez.in | Validate .mealiez.in cookie domain configuration early (SR-ENV-4, TC-SSO-1), before broader feature work. |
| R-2 | Stale JWT after tenant\_id change | User appears unsubscribed/subscribed incorrectly until token refresh | Enforce FR-ID-4 (forced session refresh) at the exact point join\_mess() succeeds; covered by TC-ID-4. |
| R-3 | Business logic duplicated instead of servicified | Divergent pricing/subscription behavior between repos over time | Enforce RULE-1 in code review; track duplicated logic as explicit tech debt. |
| R-4 | Schema/data drift between repos' expectations of shared tables | Runtime errors as one repo evolves faster than the other | Commerce-domain tables owned exclusively by mealiez-online-ordering; ERP only reaches them via the API (TC-ERP-2). |
| R-5 | Payment webhook double-processing | Duplicate wallet credit or order state corruption | Idempotency keyed on provider\_ref (Section 8.6); covered by TC-ORD-5. |
| R-6 | Single-tenant\_id limits future multi-mess membership | Cannot support a user subscribed to two messes concurrently | Acknowledged and deferred (Section 4.5); future tenant\_members table is a clean extension, not a rework. |
| R-7 | Build-time lint/type errors ignored (existing config) | New commerce code paths ship with undetected type errors | Recommend enabling blocking checks for new code (Open Item OI-4). |

# 15\. Migration Roadmap (Post-MVP)

## 15.1 Phase 1 — Current Scope (this document)

Launch order.mealiez.in with marketplace + ordering; ship the Online Ordering module in app.mealiez.in; apply the users.tenant\_id schema change; keep the Commerce API inside the ordering repo under /api/v1/\*.

## 15.2 Phase 2 — Shared Service Extraction

Refactor common business logic (pricing, subscription rules, attendance/inventory calculations, payment integration) into clearly named services, still within Next.js, so they are copy-free between repos going forward.

## 15.3 Phase 3 — Introduce NestJS, One Module at a Time

Migrate Authentication, Users, Orders, Inventory, and Attendance into a NestJS backend incrementally. Because the contract was versioned from day one, frontends switch backends per-module without a big-bang rewrite.

## 15.4 Phase 4 — Retire Legacy Route Handlers

Once every module is served by NestJS, the Next.js API routes are retired. Neither frontend requires significant change at this point, since both have only ever consumed HTTP endpoints.

## 15.5 Rationale

This sequencing lets revenue generated by the marketplace fund the eventual backend migration, instead of delaying revenue to build the “clean” architecture first.

# 16\. Capacity & Load Readiness — 1,000 Concurrent Users \[Fixes RA-17, supports NFR-PERF-1\]

## 16.1 Why This Section Exists

The predecessor SRS (v2.0) stated a performance target (≤ 500 concurrent consumers, NFR-PERF-1) with no load-test methodology to verify it, and no infrastructure requirement addressing the two most common causes of failure at this scale: database connection exhaustion and unnecessary read load on the primary database. This section closes both gaps and raises the target to 1,000 concurrent consumers.

## 16.2 Database Connection Pooling

**SR-CAP-1** All Commerce API route handlers shall connect to Postgres exclusively through Supabase's connection pooler (Supavisor) in transaction mode, not via direct database connections. Serverless/edge route handlers open and close connections per invocation; without pooling, 1,000 concurrent requests can exhaust Postgres's connection limit well before the application layer shows any error, producing failures that look unrelated to load.

**SR-CAP-2** The Supabase project tier and pooler connection limits shall be sized against the target load before go-live, not discovered reactively; this sizing exercise is a go-live checklist item (Section 13.8).

## 16.3 Caching the Marketplace Read Path

**NFR-SCALE-3** (Restated from Section 9.3) The marketplace listing, search, and tenant-detail endpoints — public, read-heavy, and tolerant of a few seconds' staleness — shall sit behind a caching layer (HTTP Cache-Control headers at minimum; an edge/in-memory cache such as Next.js's built-in data cache or a CDN layer where available) so that 1,000 concurrent browse requests do not translate 1:1 into 1,000 concurrent database queries.

**SR-CAP-3** Cache invalidation for a tenant's marketplace listing shall occur on write (is\_listed toggle, menu update) rather than relying purely on a time-based TTL, so staff-facing changes are not perceived as delayed by consumers.

## 16.4 Load Test Methodology

This methodology is a requirement, not a suggestion — NFR-PERF-1/3/4 are not considered verified until this test has been executed against staging with a passing result.

| **Parameter** | **Value** |
| --- | --- |
| Tool | k6 (or Artillery), scripted against the /api/v1 contract |
| Target load | 1,000 virtual users ramping over 2 minutes, sustained for 10 minutes |
| Dataset | Staging seeded with ≥ 200 listed tenants, ≥ 5,000 menu items, ≥ 10,000 historical orders — representative of post-pilot scale, not an empty database |
| Scenario mix | 60% marketplace browse/search, 20% cart/checkout, 15% order-status read, 5% order-status write (staff) |
| Pass threshold | p95 read latency < 500ms (NFR-PERF-3), p95 checkout latency < 1.5s excluding gateway (NFR-PERF-4), error rate < 0.5%, zero connection-pool exhaustion errors |
| Concurrency-specific check | TC-CONC-1 (stock race) executed at full load, not just in isolation — confirms the atomic decrement (FR-ORD-6) holds under contention, not only in a two-request unit test |

## 16.5 What This Does Not Cover

This section addresses request-handling capacity. It does not size the payment gateway's own throughput limits (a third-party dependency, tracked under OI-1) or multi-region/geo-distributed deployment (out of scope for this release per Section 2.4's single-region assumption). Both are reasonable follow-ups once 1,000-concurrent-single-region is demonstrated, not prerequisites for it.

# Appendix A — Glossary

See Section 1.5 for the primary glossary. Additional terms:

| **Term** | **Definition** |
| --- | --- |
| Pending payment | Order state before payment provider confirmation; not yet a confirmed order. |
| Feature flag | A tenant\_features row controlling visibility of a module, e.g. online\_ordering. |
| Webhook | Server-to-server callback from the payment provider confirming payment outcome. |

# Appendix B — Requirements Traceability Matrix (Sample)

A representative slice of the full matrix maintained in the project tracker; every FR/NFR/SR shall have at least one corresponding row.

| **Requirement ID** | **Description (short)** | **Test Case ID(s)** |
| --- | --- | --- |
| FR-ID-1 | Register without tenant | TC-ID-1 |
| FR-ID-2 | join\_mess RPC | TC-ID-3 |
| FR-ID-4 | Forced session refresh | TC-ID-4 |
| FR-ID-5 | requireTenantMembership guard | TC-ID-5 |
| FR-MKT-1 | Listed messes visible | TC-MKT-1 |
| FR-ORD-1 | Cart single-tenant scope | TC-ORD-1 |
| FR-ORD-5 | Checkout re-validation | TC-ORD-3 |
| FR-WAL-3 | Payment confirms order | TC-ORD-5 |
| FR-ERP-3 | No direct commerce table access from ERP | TC-ERP-2 |
| FR-ERP-5 | Bearer token on every Commerce API call | TC-ERP-3 |
| NFR-SEC-1 | JWT independently verified | TC-SEC-2 |
| NFR-SEC-3 | Payment secrets isolated | TC-SEC-3 |

# Appendix C — Full Commerce API Endpoint Inventory

Consolidated from Section 8.4; authoritative endpoint list for client SDK generation and API documentation.

| **Endpoint** | **Method(s)** |
| --- | --- |
| /api/v1/auth/\* | POST |
| /api/v1/marketplace | GET |
| /api/v1/marketplace/:tenantId | GET |
| /api/v1/menus | GET, POST |
| /api/v1/cart | GET, POST, PATCH |
| /api/v1/checkout | POST |
| /api/v1/orders | GET |
| /api/v1/orders/:id/status | PATCH |
| /api/v1/subscriptions | GET, POST |
| /api/v1/wallet | GET, POST |
| /api/v1/payments | POST |
| /api/v1/payments/webhook | POST |
| /api/v1/customers | GET |
| /api/v1/coupons/validate | POST |
| /api/v1/ratings | GET, POST |

# Appendix D — Open Items for Engineering Sign-off

- OI-1: Confirm payment gateway provider(s) for /api/v1/payments before checkout implementation begins.
- OI-2: Confirm cookie-domain / SSO configuration approach for Supabase Auth across subdomains (Section 4.7.1, 8.8) with a spike before Phase 1 feature work — governance rules are now specified (NFR-SEC-6–8); the spike validates implementation against them.
- OI-3: Confirm whether subscription cancellation clears users.tenant\_id immediately or on a grace period (affects FR-SUB-3, FR-ID-7/8, and RLS timing).
- OI-4: RESOLVED in v3.0 — blocking lint/type-check is now mandatory for commerce-domain code paths (NFR-MAINT-5, Section 13.2).
- OI-5: Confirm hosting target for mealiez-online-ordering (same provider/pattern as mealiez-saas, per Section 2.4); confirm the Supabase tier sizing against Section 16.2's connection-pooling requirement.
- OI-6: \[New, RA-27\] GST/tax invoicing applicability review with Product/Finance, owned outside pure engineering, before OI-1 is finalized (NFR-COMP-3).
- OI-7: \[New, RA-06\] Select and adopt the shared schema mechanism (checked-in OpenAPI spec vs. generated Zod/TypeScript client) for the contract-compatibility tests required by NFR-MAINT-4.

# Appendix E — Risk Remediation Traceability Matrix

Maps every finding from the independent Risk & Complexity Audit to the specific requirement(s) in this revision that close it. This is the authoritative cross-reference for confirming the audit is fully addressed.

| **Finding** | **Category** | **Closed By** |
| --- | --- | --- |
| RA-01 | JWT vs. service-role ambiguity | NFR-SEC-12, NFR-SEC-13 (Section 8.2) |
| RA-02 | No session invalidation on cancellation | FR-ID-8, TC-ID-10 |
| RA-03 | Guard behavior undefined for API routes | FR-ID-9, TC-ID-9 |
| RA-04 | SSO redirect may precede webhook confirmation | FR-SUB-2 (revised), TC-SUB-1 |
| RA-05 | No concurrency control on limited items | FR-ORD-6, TC-CONC-1 |
| RA-06 | No contract-compatibility policy | NFR-MAINT-4, Section 8.1.1, OI-7 |
| RA-07 | Error codes unspecified per endpoint | Section 8.3.1 Error Code Reference |
| RA-08 | No formal order-status state machine | FR-ORD-7, TC-ORD-7 |
| RA-09 | Cookie-domain widens session-theft surface | NFR-SEC-6, Section 4.7.1 |
| RA-10 | No CSRF model for shared-cookie requests | NFR-SEC-7, NFR-SEC-8, TC-SEC-6 |
| RA-11 | Cookie-domain rollback impact unaddressed | Section 4.7.2 |
| RA-12 | No concurrency test cases | Section 12.8 (TC-CONC-1–4) |
| RA-13 | No cookie-security test cases | TC-SEC-4, TC-SEC-5 |
| RA-14 | Webhook effects not guaranteed atomic | FR-WAL-4 |
| RA-15 | No out-of-order webhook handling | FR-WAL-5, TC-PAY-1 |
| RA-16 | Refund flow undefined at requirements level | FR-WAL-6, TC-WAL-2 |
| RA-17 | NFR-PERF targets unverifiable | Section 16 (Capacity & Load Readiness) |
| RA-18 | UAT omits negative-path scenarios | Section 12.9 (revised UAT criteria) |
| RA-19 | No constraint against multiple active subscriptions | FR-ID-2 (revised), Section 7.6 unique index |
| RA-20 | Dual-scoped RLS under-specified/under-tested | NFR-SEC-9 (Section 7.5.1) |
| RA-21 | RLS helpers unaudited for NULL-tenant JWTs | NFR-SEC-10 (Section 7.5.2), Section 7.7 step 6 |
| RA-22 | No stock/quantity concurrency model | FR-ORD-6, menu\_items.stock\_qty (Section 7.2.4) |
| RA-23 | Rollback plan ignores post-go-live NULL data | Section 13.6 (rescoped) |
| RA-24 | Flag-disable behavior for in-flight orders undefined | FR-ERP-10 |
| RA-25 | Non-blocking CI combined with payment code | NFR-MAINT-5, Section 13.2 step 1 |
| RA-26 | No geospatial index for geo search | Section 7.6 (geospatial index line item) |
| RA-27 | GST/tax invoicing compliance gap | NFR-COMP-3, OI-6 |
| RA-28 | No automated enforcement of RULE-1 | FR-ERP-9 (Section 6.6) |
| RA-29 | Single Tech Lead accountable across both repos | RACI backup-reviewer row (Section 1.9) |
| RA-30 | No backpressure/retry policy for notifications | NFR-LOG-3 |
| RA-31 | Storage bucket access-control unspecified | NFR-SEC-11 (Section 7.8) |

_End of document._