# Feature/module mapping

| ID | Module | Feature | Scope |
|---|---|---|---|
| 01.01 | REPOSITORY_RECOVERY | Capture current branch, HEAD and tracked source inventory | Record git status, HEAD, branches, tracked routes, migrations, dependencies and generated files; do not reset dirty work |
| 01.02 | REPOSITORY_RECOVERY | Map existing features against SRS and locked ADRs | Compare actual routes and schema to each ADR and functional requirement; classify retain/refactor/complete/develop/defer |
| 01.03 | REPOSITORY_RECOVERY | Establish development branch and rollback checkpoint | Use existing repository and approved branch convention; preserve uncommitted changes; propose checkpoint before writes |
| 01.04 | REPOSITORY_RECOVERY | Run baseline dependency installation, lint, typecheck and build | Use existing lockfile and supported Node version; capture exact commands and failures without hiding them |
| 01.05 | REPOSITORY_RECOVERY | Audit inherited ERP dependencies and route usage | Trace imports, dynamic routes and native integrations before removal |
| 01.06 | REPOSITORY_RECOVERY | Contain unsafe platform administrator authorization | Inspect lib/auth/session.ts and guards.ts; reject user_metadata as authority; fail closed until DB-backed checks exist |
| 01.07 | REPOSITORY_RECOVERY | Disable mock financial success paths | Inspect app/api/v1/checkout/route.ts and UI; block fake Stripe and localStorage confirmation without deleting historical records |
| 01.08 | REPOSITORY_RECOVERY | Disable deferred wallet, coupon and review entry points | Hide navigation and reject unsupported API mutations; preserve existing data |
| 01.09 | REPOSITORY_RECOVERY | Clean obsolete generated files and unused inherited code | Review structure.txt and tracked generated files; remove only proven unused artifacts; scan secrets without printing them |
| 01.10 | REPOSITORY_RECOVERY | Update repository documentation and development baseline | Replace generic README with setup, architecture, known blockers and safe DEV instructions |
| 02.01 | ENVIRONMENT_DATABASE | Audit current Supabase projects and environment references | Inventory project refs and deployment variables without exposing values |
| 02.02 | ENVIRONMENT_DATABASE | Inventory actual ERP schema and legacy identity mappings | Inspect public.users keys, auth_id, foreign keys and legacy functions read-only |
| 02.03 | ENVIRONMENT_DATABASE | Audit existing ordering SQL migrations and migration ledger | Compare tracked SQL with applied ledger and schema; never edit applied migrations |
| 02.04 | ENVIRONMENT_DATABASE | Establish canonical shared migration ownership | Agree single migration ledger and cross-repo review process |
| 02.05 | ENVIRONMENT_DATABASE | Provision or verify isolated DEV Supabase | Use approved restore or synthetic schema method; do not clone before side-effect review |
| 02.06 | ENVIRONMENT_DATABASE | Contain inherited cron jobs, functions and external side effects | Inventory cron, pg_net, edge functions and outbound hooks before restore; disable or redirect safely |
| 02.07 | ENVIRONMENT_DATABASE | Sanitize development data and configure test identities | Use synthetic or approved anonymized fixtures; preserve relationships |
| 02.08 | ENVIRONMENT_DATABASE | Configure environment validation and production connection safeguards | Fail closed on mismatched project refs; separate server secrets and public config |
| 02.09 | ENVIRONMENT_DATABASE | Configure Razorpay test and notification environments | Use test keys, separate webhook and safe recipient allowlist |
| 02.10 | ENVIRONMENT_DATABASE | Audit database constraints, indexes and storage buckets | Inspect actual grants, RLS, FKs, indexes and bucket policies |
| 02.11 | ENVIRONMENT_DATABASE | Prepare additive schema migration and rollback strategy | Plan backfill, shadow checks and reversible cutover; preserve ERP IDs |
| 02.12 | ENVIRONMENT_DATABASE | Verify DEV ordering and ERP database compatibility | Check both apps against same DEV project and existing ERP flows |
| 03.01 | AUTHORIZATION_V2 | Define V2 identity schema and legacy compatibility contract | Separate auth.users identity, membership and entitlement; map public.users.auth_id |
| 03.02 | AUTHORIZATION_V2 | Implement global profiles schema | Add profiles keyed by auth.users.id with allowlisted profile fields and own-row RLS |
| 03.03 | AUTHORIZATION_V2 | Implement tenant_users membership schema | Add unique tenant/user membership, role/status and legacy ERP mapping |
| 03.04 | AUTHORIZATION_V2 | Implement role and permission registry | Seed reviewed capabilities in role_permissions; deny unspecified permissions |
| 03.05 | AUTHORIZATION_V2 | Implement platform_admins authorization | Use DB registry, never mutable user metadata |
| 03.06 | AUTHORIZATION_V2 | Implement independent membership provenance | Design grant provenance preserving independent enterprise/staff access even when subscription expires |
| 03.07 | AUTHORIZATION_V2 | Preserve and backfill legacy public.users identity mapping | Use explicit auth_id mapping, report ambiguity, preserve attendance FKs |
| 03.08 | AUTHORIZATION_V2 | Implement tenant membership backfill | Idempotently map legacy roles and statuses; quarantine ambiguous rows |
| 03.09 | AUTHORIZATION_V2 | Develop request-scoped tenant authorization | Resolve actor from verified token and tenant from resource; check active membership and capability |
| 03.10 | AUTHORIZATION_V2 | Develop caller-scoped Supabase client factory | Forward verified caller JWT for ordinary operations; isolate privileged client |
| 03.11 | AUTHORIZATION_V2 | Refactor global authentication and tenant guards | Modify session.ts and guards.ts; separate requireAuth from tenant capability checks |
| 03.12 | AUTHORIZATION_V2 | Replace JWT-only role authorization | Remove role claims as sole authority; shadow compare legacy decisions before cutover |
| 03.13 | AUTHORIZATION_V2 | Implement identity and membership RLS | Own profile access, scoped membership visibility, deny direct privilege mutation |
| 03.14 | AUTHORIZATION_V2 | Implement permission-protected tenant access | Enforce capability checks in SQL and API; harden SECURITY DEFINER search_path and grants |
| 03.15 | AUTHORIZATION_V2 | Implement authorization audit logs | Append redacted actor, tenant, action and request ID; prevent client writes |
| 03.16 | AUTHORIZATION_V2 | Execute V2 security, migration and ERP compatibility tests | Test multi-membership, legacy IDs, suspended access and rollback |
| 04.01 | AUTHENTICATION_ONBOARDING | Restore existing LoginForm implementation | Modify app/(auth)/login/LoginForm.tsx; use existing UI, validation and Supabase session |
| 04.02 | AUTHENTICATION_ONBOARDING | Refactor consumer registration and session creation | Use supported Auth signup and verification; no admin-created user without session handling |
| 04.03 | AUTHENTICATION_ONBOARDING | Implement email verification and approved registration methods | Verify callback and resend behavior; phone method only if approved/configured |
| 04.04 | AUTHENTICATION_ONBOARDING | Implement password recovery and reset | Use approved Supabase recovery flow with safe redirects and expiry |
| 04.05 | AUTHENTICATION_ONBOARDING | Refactor Supabase SSR session lifecycle | Review middleware and server/browser clients; refresh cookies securely |
| 04.06 | AUTHENTICATION_ONBOARDING | Implement secure authentication callbacks and redirect validation | Use PKCE and allowlisted return destinations |
| 04.07 | AUTHENTICATION_ONBOARDING | Implement global account path selection | Reuse account UI for consumer vs owner journey without granting roles from choice |
| 04.08 | AUTHENTICATION_ONBOARDING | Refactor consumer profile initialization | Idempotent profile provisioning keyed by auth identity |
| 04.09 | AUTHENTICATION_ONBOARDING | Refactor existing business-owner onboarding | Use authorized transactional tenant creation; preserve existing memberships |
| 04.10 | AUTHENTICATION_ONBOARDING | Integrate tenant creation and SaaS plan selection | Coordinate existing ERP onboarding and approved plan contract; no invented billing |
| 04.11 | AUTHENTICATION_ONBOARDING | Implement cross-subdomain SSO proof of concept | Verify actual hostnames, cookie/PKCE behavior and token forwarding in DEV |
| 04.12 | AUTHENTICATION_ONBOARDING | Validate logout, session expiry and ERP redirect behavior | Test both apps and marketing CTA; avoid redirect loops |
| 05.01 | COMMERCE_ARCHITECTURE | Inventory existing Commerce API routes and consumers | Map route handlers, callers and legacy aliases to locked endpoint inventory |
| 05.02 | COMMERCE_ARCHITECTURE | Introduce modular domain application and infrastructure boundaries | Extract incrementally from existing handlers; retain compatible utilities |
| 05.03 | COMMERCE_ARCHITECTURE | Define OpenAPI v1 contract | Encode locked routes, auth, DTOs, errors, pagination and idempotency; resolve duplicate menu GET by authorized projection |
| 05.04 | COMMERCE_ARCHITECTURE | Implement shared DTOs and Zod validation | Use strict schemas for UUIDs, quantity, paise and allowlisted mutations |
| 05.05 | COMMERCE_ARCHITECTURE | Standardize API errors and request identifiers | Use locked envelope and error codes; hide cross-tenant existence |
| 05.06 | COMMERCE_ARCHITECTURE | Implement reusable API authentication and permission middleware | Verify bearer JWT and resource scope for each protected handler |
| 05.07 | COMMERCE_ARCHITECTURE | Implement CORS and origin security policy | Allow only approved origins and methods; address cookie CSRF separately |
| 05.08 | COMMERCE_ARCHITECTURE | Implement distributed rate limiting | Use verified shared limiter infrastructure; protect checkout and auth; document outage policy |
| 05.09 | COMMERCE_ARCHITECTURE | Implement API logging and sensitive-data redaction | Correlate request IDs without secrets, tokens or payment payload leakage |
| 05.10 | COMMERCE_ARCHITECTURE | Introduce contract testing and typed client generation | Generate SDK from versioned OpenAPI; block breaking changes |
| 06.01 | MARKETPLACE | Audit existing marketplace screens and mock-data dependencies | Trace hardcoded messes, fallback menus and API callers |
| 06.02 | MARKETPLACE | Implement marketplace listing schema compatibility | Add reviewed tenant listing fields default false; preserve branch/location data |
| 06.03 | MARKETPLACE | Refactor public marketplace listing API | Return allowlisted active listed tenant projection |
| 06.04 | MARKETPLACE | Implement pagination and deterministic sorting | Default 20/page; stable tie-breaker and bounded page size |
| 06.05 | MARKETPLACE | Refactor nearby mess discovery and location handling | Use approved geo index or bounded fallback; validate coordinates and consent |
| 06.06 | MARKETPLACE | Implement cuisine and price filters | Validate tags and integer paise range; query published catalog |
| 06.07 | MARKETPLACE | Complete search and search-state management | Implement q query, debounce and stale-response protection |
| 06.08 | MARKETPLACE | Refactor mess detail API | Return public profile, hours, published plans and summary only |
| 06.09 | MARKETPLACE | Complete mess profile and operating-hours presentation | Reuse existing UI; display timezone and actual service availability |
| 06.10 | MARKETPLACE | Implement cover-image storage and upload security | Use tenant-scoped writes, safe MIME/size and object paths |
| 06.11 | MARKETPLACE | Implement public read caching and invalidation | Cache only public projections; invalidate listing/menu changes |
| 06.12 | MARKETPLACE | Connect existing marketplace UI to real API responses | Remove hardcoded fallback businesses; handle loading/error/empty |
| 07.01 | MENU_CART_STOCK | Audit existing menu cart and pricing implementation | Trace menu routes, stock RPC, cart storage and pricing utilities |
| 07.02 | MENU_CART_STOCK | Align menu and menu-item schema | Use commerce_ tables, tenant consistency, paise and nullable capacity |
| 07.03 | MENU_CART_STOCK | Implement staff-authorized menu CRUD | Enforce commerce.menus.manage and versioned updates |
| 07.04 | MENU_CART_STOCK | Implement item availability and scheduling rules | Respect published status, service windows and timezone |
| 07.05 | MENU_CART_STOCK | Implement menu image storage policies | Restrict object writes by tenant capability; validate file type |
| 07.06 | MENU_CART_STOCK | Refactor menu browsing APIs and existing UI | Public published projection vs authorized staff view |
| 07.07 | MENU_CART_STOCK | Refactor cart schema and single-mess constraints | One open cart per auth user; positive quantities and same tenant |
| 07.08 | MENU_CART_STOCK | Refactor add-to-cart endpoint | Validate ownership, item tenant and availability; reject cross-mess conflict |
| 07.09 | MENU_CART_STOCK | Implement quantity updates and item removal | Scope by own cart; validate bounds and stale state |
| 07.10 | MENU_CART_STOCK | Implement cart retrieval and tenant-switch behavior | Return server totals; require explicit abandon/switch |
| 07.11 | MENU_CART_STOCK | Refactor pricing to integer paise and server-side totals | Ignore client amounts; snapshot calculation version and approved tax |
| 07.12 | MENU_CART_STOCK | Replace unsafe stock decrement RPC | Revoke unsafe grants via additive migration; require positive quantity and authorized transaction context |
| 07.13 | MENU_CART_STOCK | Implement atomic stock reservations and expiry | Hold capacity transactionally; release exactly once; null unlimited |
| 07.14 | MENU_CART_STOCK | Test cart ownership stock races and pricing invariants | Run real DB concurrent requests and negative paths |
| 08.01 | CHECKOUT_RAZORPAY | Audit existing checkout and payment adapter code | Inspect checkout route, mock Stripe, Razorpay adapter and webhook paths |
| 08.02 | CHECKOUT_RAZORPAY | Finalize fulfillment merchant-of-record and tax verification gates | Record approved pickup/delivery, GST, settlement and cancellation decisions; block live execution if missing |
| 08.03 | CHECKOUT_RAZORPAY | Implement checkout and payment schema compatibility | Add commerce order/payment attempts and provider uniqueness; preserve legacy rows |
| 08.04 | CHECKOUT_RAZORPAY | Implement checkout idempotency | Scope key by user and canonical request hash; reject changed payload |
| 08.05 | CHECKOUT_RAZORPAY | Implement tenant online-ordering feature gate | Block new checkout when disabled; preserve existing paid/in-flight access |
| 08.06 | CHECKOUT_RAZORPAY | Implement atomic pending-order creation | Lock cart, validate totals and reserve stock in one transaction |
| 08.07 | CHECKOUT_RAZORPAY | Implement immutable order-item and pricing snapshots | Persist name, SKU, price, tax, quantity and version |
| 08.08 | CHECKOUT_RAZORPAY | Implement Razorpay server-side client | Server-only credentials and test/live environment guard |
| 08.09 | CHECKOUT_RAZORPAY | Implement Razorpay Orders API adapter | Create provider order in INR paise; persist attempt and handle ambiguous timeout via reconciliation |
| 08.10 | CHECKOUT_RAZORPAY | Refactor checkout endpoint and payment response contract | Replace mock Stripe response with locked Razorpay contract |
| 08.11 | CHECKOUT_RAZORPAY | Integrate Razorpay Standard Checkout into existing UI | Use server order ID and public key; display pending until server truth |
| 08.12 | CHECKOUT_RAZORPAY | Implement secure payment-return signature verification | Verify stored order ID and signature; return pending/verified without fulfillment |
| 08.13 | CHECKOUT_RAZORPAY | Implement raw-body webhook signature verification | Verify HMAC before parsing or writes; use constant-time comparison |
| 08.14 | CHECKOUT_RAZORPAY | Implement durable webhook event inbox | Persist unique event ID before acknowledgement; retry processing safely |
| 08.15 | CHECKOUT_RAZORPAY | Implement atomic and idempotent payment settlement | Verify capture, amount, currency and provider linkage; consume hold and append event atomically |
| 08.16 | CHECKOUT_RAZORPAY | Implement payment failure and stock-release processing | Release once on approved terminal failure/expiry; late capture becomes reconciliation case |
| 08.17 | CHECKOUT_RAZORPAY | Implement reconciliation and expired-payment recovery | Query provider truth for stale attempts; bounded retries and audited exceptions |
| 08.18 | CHECKOUT_RAZORPAY | Test complete Razorpay sandbox lifecycle | Run success, failure, delayed capture, mismatch and duplicate events |
| 09.01 | ORDERS_REFUNDS | Audit existing order routes and state-machine utilities | Trace legacy JWT, localStorage and status logic |
| 09.02 | ORDERS_REFUNDS | Align order and payment state machines | Separate fulfillment and financial status; cancelled terminal; delivered remains delivered on refund |
| 09.03 | ORDERS_REFUNDS | Implement immutable order event history | Append actor/source/reason/request ID transactionally |
| 09.04 | ORDERS_REFUNDS | Refactor consumer order-history API | Own auth user scope, pagination and safe projection |
| 09.05 | ORDERS_REFUNDS | Implement consumer order-detail API | Authorize owner or scoped staff; show server payment truth |
| 09.06 | ORDERS_REFUNDS | Implement tenant-scoped staff order queue API | Require commerce.orders.read and filters; minimize PII |
| 09.07 | ORDERS_REFUNDS | Implement authorized order-status transitions | Require fulfill capability and valid transition; no unpaid fulfillment |
| 09.08 | ORDERS_REFUNDS | Implement optimistic concurrency and stale-update handling | Use version compare-and-swap and atomic event append |
| 09.09 | ORDERS_REFUNDS | Implement approved cancellation policy | Enforce pre-ready policy and separate financial resolution |
| 09.10 | ORDERS_REFUNDS | Implement Razorpay refund requests | Authorize refund capability, cap cumulative amount, idempotent intent |
| 09.11 | ORDERS_REFUNDS | Implement refund settlement and reconciliation | Use provider status/webhooks; never credit fake wallet |
| 09.12 | ORDERS_REFUNDS | Test order ownership status races and refund limits | Run real JWT and concurrent refund scenarios |
| 10.01 | ERP_INTEGRATION | Audit existing mealiez-saas integration points | Inspect actual ERP routes, guards, SDK and navigation; do not invent paths if access missing |
| 10.02 | ERP_INTEGRATION | Implement typed services/commerce.ts SDK | Use generated contract and centralized request/error handling |
| 10.03 | ERP_INTEGRATION | Implement authenticated ERP API forwarding | Forward current user bearer token; no service-role proxy |
| 10.04 | ERP_INTEGRATION | Implement ERP online-ordering feature navigation | Add scoped navigation behind tenant feature/capability |
| 10.05 | ERP_INTEGRATION | Develop staff order queue dashboard | Reuse ERP components and SDK; filter paid orders |
| 10.06 | ERP_INTEGRATION | Develop incoming-order counters and acknowledgement | Use approved server-backed count and acknowledgement semantics |
| 10.07 | ERP_INTEGRATION | Develop order details and fulfillment controls | Use status/version API; handle conflicts and payment status |
| 10.08 | ERP_INTEGRATION | Integrate ERP online-menu management | Use SDK for menu/item mutations; no direct commerce DB writes |
| 10.09 | ERP_INTEGRATION | Integrate marketplace listing settings | Use listing API and approved media uploads |
| 10.10 | ERP_INTEGRATION | Implement tenant feature enablement and disablement behavior | Separate listing and ordering controls; retain in-flight access |
| 10.11 | ERP_INTEGRATION | Integrate authorized customer information views | Use paginated minimum-safe customer projection |
| 10.12 | ERP_INTEGRATION | Execute cross-repository contract and ERP regression tests | Test QR, attendance, inventory, branches, channels and enterprise workflows |
| 11.01 | SUBSCRIPTIONS_ENTITLEMENTS | Audit existing subscription and join_mess implementation | Trace pre-payment grants and destructive tenant mutations |
| 11.02 | SUBSCRIPTIONS_ENTITLEMENTS | Align meal-plan schema and plan management | Use commerce plans separate from ERP operational plans; publish/retire safely |
| 11.03 | SUBSCRIPTIONS_ENTITLEMENTS | Implement subscription entitlement schema | Separate subscription, entitlement and operational membership provenance |
| 11.04 | SUBSCRIPTIONS_ENTITLEMENTS | Enforce one active paid consumer subscription | Use partial unique constraint and transactional activation; handle competing paid attempts |
| 11.05 | SUBSCRIPTIONS_ENTITLEMENTS | Implement subscription checkout initiation | Create pending subscription and idempotent payment intent with plan snapshot |
| 11.06 | SUBSCRIPTIONS_ENTITLEMENTS | Integrate subscription payments with Razorpay | Reuse payment boundary with explicit subscription target |
| 11.07 | SUBSCRIPTIONS_ENTITLEMENTS | Implement pending-confirmation subscription state | Expose server status and pending UI contract |
| 11.08 | SUBSCRIPTIONS_ENTITLEMENTS | Implement verified entitlement activation | Atomic capture settlement, entitlement and required ERP provisioning |
| 11.09 | SUBSCRIPTIONS_ENTITLEMENTS | Implement membership provenance and independent access preservation | Revoke only subscription-derived grant; preserve staff/enterprise grants |
| 11.10 | SUBSCRIPTIONS_ENTITLEMENTS | Implement expiry and cancellation processing | Apply approved grace/refund policy and idempotent expiry; support approved prepaid renewal |
| 11.11 | SUBSCRIPTIONS_ENTITLEMENTS | Integrate My Mess Dashboard and entitlement-aware SSO | Check valid entitlement or independent authorized ERP membership server-side |
| 11.12 | SUBSCRIPTIONS_ENTITLEMENTS | Test subscription lifecycle and membership isolation | Test concurrent activation, late capture, expiry and independent access |
| 12.01 | CONSUMER_EXPERIENCE | Audit existing consumer layouts and navigation | Inventory routes, components and mobile behavior |
| 12.02 | CONSUMER_EXPERIENCE | Complete marketplace responsive and accessibility improvements | Reuse design system; keyboard, focus, labels and responsive layout |
| 12.03 | CONSUMER_EXPERIENCE | Complete menu and cart interaction states | Handle unavailable items, tenant switch and server totals |
| 12.04 | CONSUMER_EXPERIENCE | Complete checkout loading failure and confirming screens | Show pending server state, retry safely and prevent double submit |
| 12.05 | CONSUMER_EXPERIENCE | Complete order history and tracking interface | Use real status API, pagination and refresh strategy |
| 12.06 | CONSUMER_EXPERIENCE | Complete account and profile settings | Use allowlisted auth/me updates and secure avatar storage |
| 12.07 | CONSUMER_EXPERIENCE | Complete subscription management and My Mess navigation | Show actual entitlement, expiry and approved cancellation |
| 12.08 | CONSUMER_EXPERIENCE | Implement notification outbox and delivery worker | Transactional outbox, dedupe, retry and dead-letter handling |
| 12.09 | CONSUMER_EXPERIENCE | Integrate Resend transactional notifications | Use safe templates, DEV recipient controls and redacted logs |
| 12.10 | CONSUMER_EXPERIENCE | Remove remaining mock data and harden PWA behavior | Audit production paths and cache rules; never cache private/payment state insecurely |
| 13.01 | TESTING_RELEASE | Consolidate unit database and API contract test suites | Add CI commands and reproducible fixtures; no skipped critical tests |
| 13.02 | TESTING_RELEASE | Implement end-to-end consumer and ERP workflow tests | Cover marketing CTA, login, paid order, staff fulfillment and subscription SSO |
| 13.03 | TESTING_RELEASE | Execute authorization RLS and storage security tests | Use real JWT, spoofed tenant, revoked membership and direct RPC tests |
| 13.04 | TESTING_RELEASE | Execute payment webhook and refund failure scenarios | Test signatures, duplicates, mismatch, late capture and provider outages |
| 13.05 | TESTING_RELEASE | Execute stock checkout and subscription concurrency tests | Run last-unit, duplicate checkout, competing subscription and refund races |
| 13.06 | TESTING_RELEASE | Execute complete existing ERP regression suite | Cover attendance, QR, inventory, branch/channel and enterprise access |
| 13.07 | TESTING_RELEASE | Execute SRS 1000-concurrent-user load test | Use 2-minute ramp, 10-minute sustain, 200 tenants, 5000 items, 10000 orders and 60/20/15/5 traffic mix |
| 13.08 | TESTING_RELEASE | Configure monitoring alerting and operational runbooks | Monitor webhook backlog, payment mismatches, errors and fulfillment; redact secrets |
| 13.09 | TESTING_RELEASE | Rehearse staging migration deployment and rollback | Verify backup restore, additive migration, compatibility and feature disable |
| 13.10 | TESTING_RELEASE | Execute pilot tenant UAT and controlled production rollout | Require finance, security and product signoff; enable one tenant then expand; no live deployment without approval |