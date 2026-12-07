# Architecture

```
Users (all roles)
   |
Web app: Next.js + React + Tailwind (frontend/)
   |  HTTPS, JSON, Bearer token
REST API: Node.js + Express (backend/)
   |                         \
PostgreSQL                    Cloudinary (images, uploaded directly from the browser using a signed request)
```

## Choices

| Layer | Choice | Notes |
|---|---|---|
| Frontend | Next.js 15 (App Router), React 19, Tailwind CSS 3, TypeScript | Mobile first |
| Backend | Node.js 20+, Express 4, zod for validation | |
| Database | PostgreSQL 14+ | Needs the `btree_gist` extension (ships with Postgres) |
| Auth | JWT (7 days), bcrypt password hashes, role-based middleware | One account, many roles |
| Files | Cloudinary | Equipment and material images |
| CI | GitHub Actions | Backend tests, frontend typecheck and build on every PR |

## Backend layout

```
backend/src/
  app.js            Express app (no listen, so tests can import it)
  server.js         Starts the server
  config/           env.js, db.js
  middleware/       auth.js (authenticate, requireRole, requireApproved), validate.js, error.js
  routes/           one file per domain, all mounted in routes/index.js
  controllers/      request handlers (auth is done; add the rest the same way)
  utils/            ApiError, asyncHandler (add notify.js in B9)
```

Pattern for a new endpoint: zod schema + controller function in `controllers/x.controller.js`, route in `routes/x.routes.js` using `validate(schema)` and `asyncHandler(fn)`. See `auth.controller.js` and `auth.routes.js`.

## Frontend layout

```
frontend/src/
  app/          pages and routes (Next.js App Router)
  components/   shared UI
  features/     equipment/, materials/, bookings/, admin/
  services/     api.ts (one fetch wrapper) and per-feature API calls
  lib/ hooks/ types/
```

## Security basics already in place

helmet headers, CORS limited to `CORS_ORIGIN`, bcrypt (cost 12), JWT secret required in production, zod validation on inputs, generic login error message, parameterised SQL only (never build SQL with string concatenation), admin cannot be self-assigned.

Known gaps for task B11: rate limiting on auth routes, token revocation (suspending a user does not invalidate an existing token until it expires, so sensitive routes use `requireApproved`, which checks the database).

## Out of scope for this release

Payments and escrow, automated logistics, disputes, messaging, reviews, maps, email notifications, analytics, AI recommendations. Payment and handover are arranged directly between the parties; the platform tracks the transaction.
