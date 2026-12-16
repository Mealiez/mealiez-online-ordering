# Mealiez Platform Blueprint (Context for Claude)

See content summarized below.

## Vision
Mealiez is a Sales-Driven Operational SaaS combining a consumer marketplace, online ordering, and an operational ERP.

## Components
- mealiez.in: Marketing
- order.mealiez.in (mealiez-ordering): Marketplace, auth, cart, checkout, orders, subscriptions, consumer APIs.
- app.mealiez.in (mealiez-saas): ERP, inventory, attendance, CRM, analytics, online ordering dashboard.

## Architecture
- Keep existing ERP.
- Clone ERP only where needed.
- Build marketplace separately.
- Use HTTP APIs exposed by order.mealiez.in.
- Example: app.mealiez.in calls https://order.mealiez.in/api/v1/orders.
- No NestJS for MVP; preserve API contracts for future migration.

## Auth
Single Supabase Auth identity. Membership is tenant-specific.

## User Flows
Student: Register -> Marketplace -> Subscribe -> Continue Marketplace -> My Mess -> SSO -> Member Dashboard.
Mess Owner: Register -> Register Mess -> SaaS Plan -> Tenant -> Redirect to Admin Dashboard.

## Database
Shared database for order.mealiez.in and app.mealiez.in. Enterprise uses dedicated DBs later.

## Principles
Marketplace drives sales. ERP manages operations. No duplicate ERP in marketplace. One identity. Stable HTTP APIs.

## Claude Instructions
Use this as the source of truth for PRD, SRS, API Contracts, User Flow, and Architecture. Do not redesign the architecture.