# NICE - Nigeria Innovation Cluster Exchange (Ogun Cluster)

One platform, two marketplaces on a single login: **Equipment Rental** and **Raw Materials**.

| Part | Tech | Folder |
|---|---|---|
| Web app | Next.js, React, Tailwind, TypeScript | `frontend/` |
| API | Node.js, Express | `backend/` |
| Database | PostgreSQL on [Neon](https://neon.tech) (or local Postgres) | `backend/database/`, `neon.ts` |

Start with these docs: [`docs/HOW-TO-RUN.md`](docs/HOW-TO-RUN.md) (**how to run the system**), [`docs/PROJECT-STATUS.md`](docs/PROJECT-STATUS.md) (**done vs remaining** vs the 5-day plan), [`docs/TASKS.md`](docs/TASKS.md) (who builds what), [`docs/WORKFLOW.md`](docs/WORKFLOW.md) (branches, PRs, merging), [`docs/api-documentation.md`](docs/api-documentation.md) (API contract).

**Demo logins** (after `npm run db:seed-demo`): [Admin](http://localhost:3000/login/admin) · [Customer](http://localhost:3000/login/customer) · [Vendor](http://localhost:3000/login/vendor) — details in [`docs/HOW-TO-RUN.md`](docs/HOW-TO-RUN.md).

## Run it locally

> Full step-by-step: **[`docs/HOW-TO-RUN.md`](docs/HOW-TO-RUN.md)**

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
  docs/            requirements, architecture, database design, API contract, tasks, workflow
  frontend/src/    app/ components/ features/ services/ lib/ hooks/ types/
  backend/
    src/           routes, controllers, middleware, config, utils
    database/      schema.sql, seeds/, create-admin.js
    tests/
  .github/         PR template, issue templates, CI workflow, CODEOWNERS
```
