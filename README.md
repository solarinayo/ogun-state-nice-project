# Sourceam — Nigeria Innovation Cluster Exchange (Ogun State)

One platform, two marketplaces on a single login: **industrial & manufacturing equipment hire** and **raw materials**.

| Part | Tech | Folder |
|---|---|---|
| Web app | Next.js, React, Tailwind, TypeScript | `frontend/` |
| API | Node.js, Express | `backend/` |
| Database | PostgreSQL on [Neon](https://neon.tech) (or local Postgres) | `backend/database/`, `neon.ts` |

Planning, runbooks, and the task tracker live **outside git** (local `docs/` and your shared Google Sheet).

**Demo logins** (after `npm run db:seed-demo`):

| Role | URL | Email | Password |
|------|-----|-------|----------|
| Admin | [/login/admin](http://localhost:3000/login/admin) | `admin@nice.demo` | `NiceAdmin1!` |
| Customer | [/login/customer](http://localhost:3000/login/customer) | `customer@nice.demo` | `NiceCustomer1!` |
| Vendor | [/login/vendor](http://localhost:3000/login/vendor) | `vendor@nice.demo` | `NiceVendor1!` |

Do not use these passwords in production.

## Run it locally

You need Node.js 20+ and either a Neon project or local PostgreSQL 14+.

### Neon (recommended)

From the **project root** (after `neon login`):

```bash
npm install
neon deploy                    # syncs neon.ts → branch, writes DATABASE_URL* to .env.local
npm run db:schema              # uses DATABASE_URL_UNPOOLED for migrations
npm run db:seed
npm run db:seed-demo           # admin@nice.demo, customer@nice.demo, vendor@nice.demo
```

The API loads `DATABASE_URL` from the root `.env.local` (pooled endpoint for `pg`); add `JWT_SECRET` there too if it is missing.

### 1. Database (local Postgres alternative)

```bash
createdb nice
cp .env.example backend/.env    # set DATABASE_URL and JWT_SECRET
cd backend && npm install
npm run db:schema
npm run db:seed
ADMIN_EMAIL=you@example.com ADMIN_PASSWORD='choose-a-long-password' npm run db:create-admin
```

### 2. API (http://localhost:4000)

```bash
cd backend
npm run dev
```

Check: open http://localhost:4000/api/health, you should see `{"status":"ok", ...}`.
Run the tests: `npm test`.

### 3. Web app (http://localhost:3000)

```bash
cd frontend
cp ../.env.example .env.local  # keep only the FRONTEND lines
npm install
npm run dev
```

From the **repo root** you can also run `npm run dev` (same as `cd frontend && npm run dev`).

If the page looks like plain HTML (no green hero, links run together), the dev cache is stale. Stop the server, run `npm run clean:web`, then start `npm run dev` again from `frontend/`.

Checks before every PR: `npm run typecheck` and `npm run build`.

## Deploy on Vercel (frontend + API together)

One Vercel project uses **Services** (see root [`vercel.json`](vercel.json)): **Next.js** at `/` and **Express** at `/api/*` on the same domain.

1. Push this repo to GitHub and [import it in Vercel](https://vercel.com/new).
2. **Root Directory:** `./` (repo root). Choose **Import multi-service project** when Vercel detects `backend` and `frontend`.
3. Add **Environment variables** on the Vercel project from the `VERCEL` block in [`.env.example`](.env.example). Minimum:
   - `DATABASE_URL` (Neon **pooled** URL)
   - `JWT_SECRET`
   - `CORS_ORIGIN` = your production URL(s), comma-separated (e.g. `https://ogun-state-nice-project-one.vercel.app` — see **Domains** in the Vercel project for the real alias)
   - `NEXT_PUBLIC_API_URL` = `/api`
4. Run `npm run db:schema` and `npm run db:seed-demo` once against that database (demo logins need `customer@nice.demo` / `NiceCustomer1!`).
5. Deploy. Smoke test: `https://<your-app>.vercel.app/api/health` should return JSON in under a few seconds.

**Google OAuth:** add your Vercel URL to authorized JavaScript origins in Google Cloud Console.

Local development is unchanged: `npm run dev:api` + `npm run dev` with `NEXT_PUBLIC_API_URL=http://localhost:4000/api`. For an all-in-one local stack that mirrors production routing, use `vercel dev` from the repo root (Vercel CLI 47+).

**Login stuck on “Signing in…” on Vercel**

1. **Deployment Protection** — If the project uses *Vercel Authentication*, visitors must sign in with a Vercel account that can access the team project before `/api/*` works (same browser session). For public demos, use **Deployment Protection → None** or **Password Protection** and share the password, or test on an unprotected production domain.
2. **Environment variables** — In Vercel → Settings → Environment Variables (Production **and** Preview): `DATABASE_URL`, `JWT_SECRET`, and `NEXT_PUBLIC_API_URL` = `/api` (relative path, not `http://localhost:4000/api`).
3. **Demo users** — Run `npm run db:seed-demo` once against the same Neon database Vercel uses.
4. After deploy, open `https://<your-deployment>/api/health` while logged in; you should get `{"status":"ok",...}` in a few seconds, not a long hang.

## What already works

- Register, login and `me` (JWT, bcrypt, roles stored per user)
- Role and approval middleware (`requireRole`, `requireApproved`)
- Full database schema, including a database-level block on overlapping bookings
- Every other API area is mounted and returns `501 Not implemented yet` until its task is built
- Landing page first draft, shared API client, Tailwind setup
- CI that runs backend tests and frontend typecheck and build on every pull request

## Repo structure

```
ogun-nice-project/
  README.md  .env.example  .gitignore
  frontend/src/    app/ components/ features/ services/ lib/ hooks/ types/
  backend/
    src/           routes, controllers, middleware, config, utils
    database/      schema.sql, seeds/, create-admin.js
    tests/
  .github/         PR template, issue templates, CI workflow, CODEOWNERS
```
