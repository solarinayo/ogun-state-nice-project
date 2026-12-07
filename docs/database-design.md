# Database Design

PostgreSQL. Full definition: `backend/database/schema.sql`. Reference data: `backend/database/seeds/seed.sql`.

## Tables

| Group | Table | Purpose |
|---|---|---|
| Core | `users` | Login account. `status`: pending, approved, suspended. Email stored lower-case. |
| Core | `roles`, `user_roles` | One account, many roles: admin, equipment_owner, renter, supplier, buyer. |
| Core | `business_profiles` | One per user. `verified` is set by admin. |
| Equipment | `equipment_categories`, `equipment_listings`, `equipment_images` | Items for rent, priced per day. |
| Equipment | `rental_bookings` | Booking requests and their status. |
| Materials | `material_categories`, `material_listings`, `material_images` | Raw materials. `price_per_unit` may be null (price on request). `material_images` was added beyond the original table list. |
| Materials | `quotations` | Enquiry and the supplier's price response. |
| Materials | `orders`, `order_items` | Created from an accepted quotation. |
| Shared | `notifications` | In-app alerts. |
| Shared | `audit_logs` | Who did what: approvals, status changes. |
| Later | messages, reviews, disputes, rental_payments, transactions | Not built in this release. |

## Rules enforced in the database

- **No overlapping bookings.** Constraint `no_overlapping_bookings` blocks two `accepted`, `confirmed` or `active` bookings for the same equipment on any shared day (end date counts as booked). `pending` requests do not block. A violation surfaces as HTTP 409.
- Prices must be above zero, quantities above zero, `end_date >= start_date`.
- Status columns use CHECK constraints, so a typo in code fails loudly instead of saving bad data.
- `updated_at` is maintained by a trigger.

## Status flows

- Booking: pending > accepted > confirmed > active > completed (exits: rejected, cancelled)
- Quotation: enquiry > quoted > accepted (exits: rejected, cancelled)
- Order: created > confirmed > dispatched > delivered (exit: cancelled)
- Listing and user approval: pending > approved (listings may also be rejected or archived; users may be suspended)

## Changing the schema

During the 5-day build there are no migration files: edit `schema.sql`, tell the team, and re-create your local database
(`DROP SCHEMA public CASCADE; CREATE SCHEMA public;` then run the schema and seed again). After real data is loaded on Day 5, changes must be written as separate `ALTER` scripts in `backend/database/migrations/`.
