# How to run OGUN NICE (Ogun cluster)

OGUN NICE is one web app + one API + PostgreSQL. Use this guide to run everything locally against **Neon** or **local Postgres**.

## Prerequisites

- **Node.js 20+**
- **PostgreSQL client** (`psql`) for schema/seed scripts
- **Neon** account (recommended) or local PostgreSQL 14+

## 1. Install dependencies

From the **repository root**:

```bash
npm install
cd backend && npm install
cd ../frontend && npm install
```

## 2. Environment variables

### Neon (recommended)

```bash
# From repo root, after: neon login
neon deploy
```

This writes to **`.env.local`** at the repo root:

| Variable | Purpose |
|----------|---------|
| `DATABASE_URL` | Pooled connection — used by the API (`pg`) |
| `DATABASE_URL_UNPOOLED` | Direct connection — used for `db:schema` / `db:seed` |
| `JWT_SECRET` | Add manually if missing (long random string) |
| `PORT` | API port, default `4000` |
| `CORS_ORIGIN` | `http://localhost:3000` for local web |

### Frontend only (`frontend/.env.local`)

```env
NEXT_PUBLIC_API_URL=http://localhost:4000/api
```

Do not point the frontend `DATABASE_URL` at localhost when using Neon — the API reads the **root** `.env.local`.

## 3. Database setup

From the **repo root**:

```bash
npm run db:schema    # tables + constraints
npm run db:seed      # roles + categories
npm run db:onboarding --prefix backend  # if DB predates role onboarding columns
npm run db:applications --prefix backend  # listing application workflow columns
npm run db:seed-demo # admin, customer, vendor demo accounts (see below)
```

For a **custom admin** instead of the demo admin:

```bash
ADMIN_EMAIL=you@company.com ADMIN_PASSWORD='your-long-password' npm run db:create-admin
```

## 4. Start the API (port 4000)

**Terminal 1** — from repo root, run **only this** (do not paste `dev:api` and `dev` on the same line):

```bash
npm run dev:api
```

Check: [http://localhost:4000/api/health](http://localhost:4000/api/health) → `{"status":"ok",...}`.

If you see **`EADDRINUSE` on port 4000**, something is already serving the API. Either use it, or stop it:

```bash
curl http://localhost:4000/api/health   # if ok, skip starting dev:api again
npm run kill:api                        # then npm run dev:api
```

## 5. Start the web app (port 3000)

**Terminal 2** (new tab) — from repo root:

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

If the page has **no styling** (plain links, no green hero):

```bash
npm run clean:web
npm run dev
```

Then hard-refresh the browser.

## 6. Sign-in URLs and demo accounts

After `npm run db:seed-demo`:

| Role | Sign-in page | Email | Default password |
|------|----------------|-------|------------------|
| **Admin** | [/login/admin](http://localhost:3000/login/admin) | `admin@nice.demo` | `NiceAdmin1!` |
| **Customer** (buyer + renter) | [/login/customer](http://localhost:3000/login/customer) | `customer@nice.demo` | `NiceCustomer1!` |
| **Vendor** (equipment owner + supplier) | [/login/vendor](http://localhost:3000/login/vendor) | `vendor@nice.demo` | `NiceVendor1!` |

Hub page: [/login](http://localhost:3000/login) — pick a portal or use email/password.

All demo users are **approved** and land on [/dashboard](http://localhost:3000/dashboard) after login.

Override demo emails/passwords with env vars before `db:seed-demo`:

- `DEMO_ADMIN_EMAIL`, `DEMO_ADMIN_PASSWORD`
- `DEMO_CUSTOMER_EMAIL`, `DEMO_CUSTOMER_PASSWORD`
- `DEMO_VENDOR_EMAIL`, `DEMO_VENDOR_PASSWORD`

**Do not use demo passwords in production.**

## 7. Quick verification

```bash
npm test --prefix backend
npm run typecheck --prefix frontend
npm run build
```

## 8. One-page command cheat sheet

```bash
# First time
npm install && cd backend && npm install && cd ../frontend && npm install && cd ..
neon deploy                    # or configure backend/.env for local Postgres
npm run db:schema && npm run db:seed && npm run db:seed-demo

# Every dev session (two terminals)
npm run dev:api                # terminal 1
npm run dev                    # terminal 2
```

## Troubleshooting

| Problem | Fix |
|---------|-----|
| API `connection refused` on register/login | Start `npm run dev:api` |
| `401` / `403` after login | Run `db:seed-demo` or wait for admin approval on self-registered accounts |
| Unstyled frontend | `npm run clean:web` then `npm run dev` from repo root |
| `EADDRINUSE` port 4000 | API already running — use `/api/health`, or `npm run kill:api` then `npm run dev:api` |
| Pasted `db:seed-demo` and `dev:api` on one line | Run each command separately (seed first, then **new terminal** for `dev:api`) |