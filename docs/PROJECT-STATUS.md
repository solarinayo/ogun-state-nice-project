# NICE project status (vs 5-day technical plan)

Based on [`Ogun_NICE_Technical_Overview_5Day_Plan`](./requirements.md) and the current codebase.

**Legend:** `[x]` done · `[ ]` not done · `[~]` started / partial

## Must ship (Day 5)

| | Item | Notes |
|---|------|--------|
| [~] | Landing page | First draft live; wireframe polish + live categories (F3) |
| [x] | Register, login, roles | JWT, portal UI (Ogun green), demo accounts |
| [~] | Business profiles | Registration onboarding + vendor application API; full profile CRUD still TODO (B2) |
| [ ] | Equipment listings, search, filters | B3/B4, F4 |
| [ ] | Booking request, accept/reject, no overlaps | DB overlap constraint only; API 501 (B5) |
| [ ] | Material listings, supplier profiles | B6, F5 |
| [ ] | Quotation request and response | B7, F6 |
| [ ] | Order creation and status | B8, F6 |
| [~] | User dashboard | Fernly shell + **List on NICE** application tracker (API); rest still demo data (F7) |
| [~] | Admin: approve users and listings | **Vendor applications** approve/reject/request info (B10/F8); listing moderation not yet |
| [ ] | In-app notifications | B9; dashboard bell is mock only |
| [~] | Mobile-responsive | Tailwind + portal + dashboard shell; F9 polish |

## Foundation

| | Item |
|---|------|
| [x] | Repo structure, docs, CI |
| [x] | PostgreSQL schema + seeds |
| [x] | Neon hosted DB + [`HOW-TO-RUN.md`](./HOW-TO-RUN.md) |
| [x] | Express API skeleton + auth (`register`, `login`, `me`) |
| [x] | Registration `onboarding` payload + `users.onboarding_data` |
| [x] | Role / approval middleware (`requireApproved`, etc.) |
| [x] | Next.js app, API client, auth context |
| [x] | Dashboard shell (overview, bookings kanban, calendar, profile) |
| [x] | Portal auth (split layout, role-specific register steps) |
| [x] | Vendor listing application (`/profiles/me/application`, CAC + safety compliance) |
| [x] | Admin application queue (`/admin/applications`, counts) |
| [x] | Demo logins: admin / customer / vendor (`npm run db:seed-demo`) |

## Backend (Adam)

| | ID | Task |
|---|---|------|
| [~] | B2 | Business profiles API — application/compliance done; public profile + `PUT /me` TODO |
| [ ] | B3–B4 | Equipment listings, search, Cloudinary |
| [ ] | B5 | Bookings API + overlap tests |
| [ ] | B6 | Materials API |
| [ ] | B7 | Quotations API |
| [ ] | B8 | Orders API |
| [ ] | B9 | Notifications + audit logs |
| [~] | B10 | Admin approvals — vendor apps + user status; listing approve/reject TODO |
| [ ] | B11 | Security, rate limits, production deploy |

## Frontend (Francis)

| | ID | Task |
|---|---|------|
| [ ] | F3 | Landing wireframe polish + live categories |
| [ ] | F4 | Equipment pages |
| [ ] | F5 | Materials pages |
| [ ] | F6 | Booking / quotation / order workflows |
| [~] | F7 | Dashboard wired to real API — listing application only |
| [~] | F8 | Admin UI — Approvals view only |
| [ ] | F9 | Mobile polish, empty/error states |

## Stretch / later (per PDF)

| | Item |
|---|------|
| [ ] | Email notifications, messaging, reviews, maps, payments/escrow, logistics, disputes, advanced analytics, AI |

## Quick test checklist

- [x] `npm run db:schema` / `db:seed` / `db:onboarding` / `db:applications` (as needed)
- [x] `npm run db:seed-demo` → `/login/admin`, `/login/customer`, `/login/vendor`
- [x] `/register` → role-specific steps → submit → dashboard **List on NICE**
- [x] Admin → dashboard **Approvals** → approve vendor
- [x] `/api/health` + `npm test` in `backend/`

See [`HOW-TO-RUN.md`](./HOW-TO-RUN.md) for commands.