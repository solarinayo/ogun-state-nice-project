# API Documentation (contract)

Base URL (local): `http://localhost:4000/api`
This is the agreement between backend and frontend. Build to it. If you need to change it, update this file in the same PR and tell the other developer.

## Conventions

- JSON in, JSON out. Authenticated calls send `Authorization: Bearer <token>`.
- Errors always look like: `{ "error": { "message": "...", "details": [{ "path": "email", "message": "..." }] } }` (`details` only on validation errors).
- Status codes: 400 validation, 401 not logged in, 403 not allowed, 404 not found, 409 conflict (duplicate or date overlap), 501 not built yet.
- Dates are `YYYY-MM-DD` strings. Money fields are numbers in NGN.
- Lists: `{ "data": [...], "page": 1, "limit": 12, "total": 87 }`. Query params `page`, `limit` (max 50).
- Listing status: `pending` (waiting for admin) > `approved` (public) / `rejected` / `archived`. Only `approved` listings appear in public search.

Legend: **[DONE]** exists in the starter. Task IDs refer to `TASKS.md`.

## Auth [DONE]

| Method | Path | Body / notes |
|---|---|---|
| POST | `/auth/register` | `{ email, password (min 8), full_name, phone?, roles: ["equipment_owner" \| "renter" \| "supplier" \| "buyer"] }` returns `201 { user, token }`. `admin` cannot be self-assigned. New users have `status: "pending"`. |
| POST | `/auth/login` | `{ email, password }` returns `{ user, token }`. Suspended users get 403. |
| GET | `/auth/me` | returns `{ user }` with `roles` and `status`. |

## Business profiles (B2)

| Method | Path | Notes |
|---|---|---|
| GET | `/profiles/me` | Current user's business profile, or 404 if not created yet. |
| PUT | `/profiles/me` | Create or update. `{ business_name, description?, address?, city?, state?, phone?, email?, cac_number? }` |
| GET | `/profiles/:id` | Public view (name, description, city, state, verified). |

## Equipment (B3, B4)

| Method | Path | Notes |
|---|---|---|
| GET | `/equipment/categories` | `[{ id, name, slug }]` |
| GET | `/equipment` | Public. Query: `q`, `category` (slug), `location`, `min_price`, `max_price`, `sort` (`newest` \| `price_asc` \| `price_desc`), `page`, `limit`. Each item: `id, title, price_per_day, location, category, image_url, owner: { business_name, verified }`. |
| GET | `/equipment/:id` | Full details, all images, owner business info. |
| GET | `/equipment/:id/availability` | `{ booked: [{ start_date, end_date }] }` for accepted, confirmed and active bookings. |
| GET | `/equipment/mine` | Owner's own listings, any status. |
| POST | `/equipment` | Owner + approved user. `{ category_id, title, description?, price_per_day, location, condition?, min_rental_days? }`. Created as `pending`. |
| PUT | `/equipment/:id` | Owner only. |
| DELETE | `/equipment/:id` | Owner only. Sets `archived`. |
| POST | `/equipment/uploads/sign` | Returns a Cloudinary signature for direct browser upload. |
| POST | `/equipment/:id/images` | `{ url, public_id }` after a successful upload. |
| DELETE | `/equipment/:id/images/:imageId` | Owner only. |

## Bookings (B5)

| Method | Path | Notes |
|---|---|---|
| POST | `/bookings` | Renter. `{ equipment_id, start_date, end_date, message? }`. Price is computed by the server. Cannot book your own equipment. Dates not in the past, `end_date >= start_date`. Starts as `pending`. |
| GET | `/bookings/mine` | Bookings I requested. |
| GET | `/bookings/incoming` | Requests for my equipment. |
| GET | `/bookings/:id` | Only the renter, the owner or admin. |
| PATCH | `/bookings/:id/status` | `{ status, reason? }`. Allowed moves below. Returns **409** if accepting would overlap another accepted / confirmed / active booking. |

Booking status flow: `pending > accepted > confirmed > active > completed`, with exits `rejected` and `cancelled`.

| From | To | Who |
|---|---|---|
| pending | accepted, rejected | Owner |
| accepted | confirmed | Renter |
| confirmed | active | Owner (equipment handed over) |
| active | completed | Owner |
| pending, accepted, confirmed | cancelled | Renter or owner |

## Materials (B6)

Same shape as equipment: `GET /materials/categories`, `GET /materials` (query: `q`, `category`, `location`, `min_price`, `max_price`, `page`, `limit`), `GET /materials/:id`, `GET /materials/mine`, `POST /materials`, `PUT /materials/:id`, `DELETE /materials/:id`, image endpoints.
Create body: `{ category_id, title, description?, unit, price_per_unit?, min_order_qty?, location }`. Omit `price_per_unit` for "price on request". Supplier + approved user only.

## Quotations (B7)

| Method | Path | Notes |
|---|---|---|
| POST | `/quotations` | Buyer. `{ material_id, quantity, delivery_location?, needed_by?, message? }`. Status `enquiry`. |
| GET | `/quotations/mine` | As buyer. |
| GET | `/quotations/incoming` | As supplier. |
| GET | `/quotations/:id` | The two parties or admin. |
| PATCH | `/quotations/:id/respond` | Supplier. `{ quoted_unit_price, supplier_note?, valid_until? }`. Total is computed. Status becomes `quoted`. |
| PATCH | `/quotations/:id/status` | `{ status: "accepted" \| "rejected" \| "cancelled" }`. Buyer accepts, rejects or cancels a quoted quotation. Supplier may reject an enquiry. |

## Orders (B8)

| Method | Path | Notes |
|---|---|---|
| POST | `/orders` | Buyer. `{ quotation_id }` from an `accepted` quotation. One order per quotation. |
| GET | `/orders/mine` | As buyer. |
| GET | `/orders/incoming` | As supplier. |
| GET | `/orders/:id` | Parties or admin, with `items`. |
| PATCH | `/orders/:id/status` | `created > confirmed > dispatched > delivered`, exit `cancelled`. Supplier moves confirmed, dispatched, delivered. Either party may cancel while `created`. |

## Notifications (B9)

| Method | Path | Notes |
|---|---|---|
| GET | `/notifications` | Mine, newest first. Paged. |
| GET | `/notifications/unread-count` | `{ count }` |
| PATCH | `/notifications/:id/read` | |
| POST | `/notifications/read-all` | |

Notification fields: `id, type, title, body, link, is_read, created_at`.

## Admin (B10) - admin role only

| Method | Path | Notes |
|---|---|---|
| GET | `/admin/stats` | Counts: users, pending users, listings by status, bookings, quotations, orders. |
| GET | `/admin/users?status=pending` | Paged. |
| PATCH | `/admin/users/:id/status` | `{ status: "approved" \| "suspended" \| "pending" }` |
| GET | `/admin/listings?type=equipment\|material&status=pending` | Paged. |
| PATCH | `/admin/listings/:type/:id/status` | `{ status: "approved" \| "rejected" }` |
| PATCH | `/admin/profiles/:id/verify` | `{ verified: true \| false }` |
