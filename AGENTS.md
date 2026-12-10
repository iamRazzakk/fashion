# AGENTS.md

Notes for anyone (human or AI agent) working in this repo. Last reviewed: 2026-12-10.

## Repo layout

| Folder | What it is | Stack |
|---|---|---|
| `backend/` | REST API + socket.io | Express, TypeScript, MongoDB (Mongoose), Stripe, multer |
| `dashboard/` | **Admin** panel (admin / super admin) | Next.js, Redux Toolkit (RTK Query), Tailwind, Radix UI |
| `bandor_dashboard/` | **User** panel for Property Managers and Service Providers | Same stack as `dashboard/` |

There is no separate public website. Both frontends call the backend through RTK Query (`src/features/*/*Api`, base query in `src/utils/apiBaseQuery.js`).

> **Important:** the code base comes from a property-management template ("ProjeXPro"). Every feature below is about properties, service requests, invoices and subscriptions. **No fashion-specific feature exists yet.** The name "ProjeXPro" still shows up in many UI strings.

## Status legend

- ✅ **API**: wired to the backend
- ⚠️ **Partial**: wired, but part of the page is static or mock data
- ❌ **Static**: UI only, mock data in local state, no backend calls

---

## `dashboard/` (Admin)

| Route | Status | What it does / APIs |
|---|---|---|
| `/auth/login` | ✅ | Admin login: `POST /auth/admin-login` |
| `/auth/forgot-password`, `/auth/verify-email`, `/auth/reset-password` | ✅ | OTP-based password reset: `/auth/forget-password`, `/auth/verify-account`, `/auth/resend-otp`, `/auth/reset-password` |
| `/` (overview) | ✅ | Dashboard stats: `GET /admin/dashboard-overview` |
| `/overview-metrics` | ✅ | Reports and analytics: `GET /admin/reports-analytics`, plus approve/reject user |
| `/category` | ✅ | Category / sub-category CRUD: `/category` |
| `/property-manager-approval`, `/property-manager-approval/[id]` | ✅ | List pending property managers and approve or reject them: `/user`, `/admin/property-managers/:id/approval` |
| `/property-managers` | ⚠️ | List, edit and delete partners (API). The stats cards read static `src/data/propertyManagersStats.json`. |
| `/provider` | ✅ | Service provider list and approval |
| `/request` | ✅ | Service requests: list, view, assign a provider: `/service-request`, `/service-request/assign/:id` |
| `/subscription` | ✅ | Plan CRUD: `/plan` |
| `/subscriptions` | ✅ | Subscriber list and enterprise requests (approve/reject): `/subscription`, `/subscription/enterprise/*` |
| `/invoices` | ✅ | Invoice ledger (property invoices, vendor payments, commissions): `GET /admin/invoices-ledger`. Mock data in `components/invoices/types.ts` is unused leftover. |
| `/notifications` | ✅ | Notification list: `GET /notification` |
| Header bell | ✅ | Unread count: `GET /notification/unread-count` |
| `/user-management` | ✅ | User list with server-side search, role/status filters and pagination: `GET /user`. Suspend / activate: `PATCH /admin/users/:id/status` (`restricted` blocks login until re-activated) |
| `/property-review` | ❌ | Static list (`initialPropertiesList`); approve/reject only change local state |
| `/settings` | ⚠️ | General tab: own profile `GET/PATCH /admin/me` (first/last name, phone; email, role and status are read-only). Security tab (change password) is still static |
| `/unauthorized` | — | Static page |

---

## `bandor_dashboard/` (Property Manager + Service Provider)

### Auth and onboarding

| Route | Status | What it does / APIs |
|---|---|---|
| `/auth/register` | ✅ | Signup and username availability check: `/auth/signup`, `/user/check-username` |
| `/auth/login` | ✅ | `POST /auth/login`, then `GET /user/me` |
| `/auth/forgot-password`, `/auth/verify-email`, `/auth/reset-password` | ✅ | OTP flow (same endpoints as admin) |
| `/provider-manager/verification` | ✅ | Multi-step onboarding for property managers: profile → wait for approval → choose plan → **Stripe checkout** (`/plan/create-checkout-session/:planId`) or enterprise request |
| `/service-provider/verification`, `/services_provider/verification` | ✅ | Service provider onboarding / profile verification |
| `/payments/success`, `/payments/cancel` | ✅ / — | Stripe subscription checkout return pages |

### Property Manager

| Route | Status | What it does / APIs |
|---|---|---|
| `/` (overview) | ✅ | `GET /property/overview`, `GET /property/my-properties` |
| `/properties` | ✅ | Property CRUD with categories: `/property`, `/category` |
| `/service-requests` | ✅ | Create and list service requests: `/service-request` |
| `/service-requests/track` | ✅ | Track a request, update status, **pay invoice via Stripe** |
| `/invoices` | ✅ | My invoices and **pay via Stripe**: `/invoice/my-invoices`, `/invoice/:id/pay` |
| `/invoice/success`, `/invoice/cancel` | ✅ / — | Stripe invoice checkout return pages |
| `/settings` | ✅ | Profile, change password, **subscription / billing**: `/subscription/my-plan`, `/subscription/billing-portal` (Stripe portal), `/subscription/cancel` |

### Service Provider

| Route | Status | What it does / APIs |
|---|---|---|
| `/services_provider/overview` | ✅ | Job stats and recent jobs |
| `/services_provider/job_request` | ✅ | Accept / update assigned jobs: `/service-request/status/:id` |
| `/services_provider/payment` | ✅ | Earnings, derived from completed service requests |
| `/services_provider/profile` | ✅ | `GET/PATCH /user/profile` |
| `/services_provider/settings` | ✅ | Change password, delete account |

### Shared

| Route | Status | Notes |
|---|---|---|
| `/notifications` | ❌ | Uses `src/data/mockNotifications.ts`. Not connected to `GET /notification`. |
| Header bell | ✅ | Unread count: `GET /notification/unread-count` |

---

## Cross-cutting facts

### Stripe
- The backend uses Stripe for **plan subscriptions** (checkout session, billing portal, cancel, upgrade, auto-renew), **invoice payments** (checkout session per invoice) and a webhook (`backend/src/stripe/handleStripeWebhook.ts`).
- Only `bandor_dashboard` talks to Stripe, and only by redirecting to URLs the backend returns (`checkoutUrl`, `url`). There is no Stripe.js / publishable key in either frontend.
- `dashboard` (admin) only manages plans and views subscriptions and ledgers; it never calls Stripe.
- Stripe return URLs are built from `config.stripe.frontendUrl` in the backend: `/payments/success|cancel` and `/invoice/success|cancel`.

### Notifications
- Backend: `insertNotification` saves to the DB, emits socket event `notification::<userId>`, and tries an FCM push.
- **FCM push is not functional:** no frontend sends an `fcmToken`, login stores `deviceToken` (which push never reads), and no Firebase credentials are configured. Treat it as template leftover.
- **Real-time is not wired:** `socket.io-client` is installed in both frontends but never imported.

### File uploads
- Images are stored **locally** in `backend/uploads/` via `multer.diskStorage` and served statically. `backend/src/config/upload.ts` (Cloudinary) exists but is not imported anywhere.

### Secrets
- `.env` / `.env.*` are git-ignored at the repo root. Only `backend/example.env` (placeholders) is committed. Never commit real keys.

## Open TODOs (frontend)
1. `bandor_dashboard/notifications`: replace mock data with `GET /notification`.
2. Admin `property-review` and the `settings` Security tab (change password): wire them to the backend.
3. Admin `property-managers` stats cards: replace the static JSON with real data.
4. Optional: subscribe to `notification::<userId>` over socket.io for live updates in both dashboards.
5. Rebrand "ProjeXPro" strings and decide which fashion features replace the property-management domain.
