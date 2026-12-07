# Task Assignments (5-Day Plan)

Source of truth for status is the **NICE Task Tracker** spreadsheet. IDs and branch names here match it.
Owner assumption: Adam = Backend, Francis = Frontend, solarinayo = Tech Lead / QA.

Already done in the starter (do not rebuild): project structure, Express API skeleton, full PostgreSQL schema with the no-overlap booking constraint, register / login / me, auth and role middleware, error handling, Next.js + Tailwind app, landing page first draft, API client, CI.

## Adam - Backend

| ID | Day | Branch | What to build | Done when |
|---|---|---|---|---|
| B1 | 1 | `feature/b1-db-setup` | Get it running locally: install Postgres, run schema and seed, start the API, create an admin with `npm run db:create-admin`. Fix anything in the README that was wrong. | Fresh clone runs by following README. `/api/health` ok, register and login work, `npm test` passes. |
| B2 | 2 | `feature/b2-business-profiles` | Business profile API: `GET/PUT /profiles/me`, `GET /profiles/:id`. | One profile per user, validated, only the owner edits it, tests added. |
| B3 | 2 | `feature/b3-equipment-api` | Equipment categories, listing create/update/archive, image records, Cloudinary upload signing. | Owners only touch their own listings. New listings start as `pending`. Users not yet approved are blocked. Tests added. |
| B4 | 3 | `feature/b4-equipment-search` | Public equipment search and filters (`q`, category, location, price range, page). | Only approved and available listings appear. Response has first image and owner business name and verified flag. |
| B5 | 3 | `feature/b5-bookings-api` | Booking API: request, list mine and incoming, accept, reject, confirm, start, complete, cancel. | Overlap on accept returns 409. Status transitions enforced. Cannot book own equipment. Price computed on the server. Overlap tests added. |
| B6 | 3 | `feature/b6-materials-api` | Material categories, listing CRUD, images, search, supplier profile. | Same rules as B3 and B4 for materials. |
| B7 | 3 | `feature/b7-quotations-api` | Quotation request (buyer), response with price (supplier), accept / reject / cancel. | Only the two parties see a quotation. Invalid transitions rejected. Tests added. |
| B8 | 4 | `feature/b8-orders-api` | Create order from an accepted quotation, list mine and incoming, status updates. | One order per quotation. Totals match the quotation. Tests added. |
| B9 | 4 | `feature/b9-notifications` | `utils/notify.js` helper, notification endpoints, and call it from bookings, quotations and orders. Write `audit_logs` on key actions. | Both parties get notified at every status change. Unread count works. |
| B10 | 4 | `feature/b10-admin-api` | Admin: approve or suspend users, approve or reject listings, verify business, dashboard counts. | Non-admins get 403. Approving a user lets them publish immediately. |
| B11 | 5 | `feature/b11-security-deploy` | Rate limit auth routes, review validation and permissions, secrets and CORS for production, deploy, run schema and seed, load real listings. | Live API URL works. No secrets in the repo. |

## Francis - Frontend

| ID | Day | Branch | What to build | Done when |
|---|---|---|---|---|
| F1 | 1 | `feature/f1-ui-kit` | Run the app. Build shared UI in `components/ui`: Button, Input, Select, Card, Badge, Modal, Spinner, EmptyState, Alert. Dashboard shell (sidebar and top bar). | Components used by later screens. Looks right on phone width. |
| F2 | 2 | `feature/f2-auth-screens` | Register (choose roles), login, onboarding (business profile form), auth context, protected routes. | Real register and login work against the API. Logged-out users are redirected from dashboard pages. |
| F3 | 2 | `feature/f3-landing-polish` | Bring the landing page to the designer's wireframe or final design. Load categories from the API once B3 and B6 are merged, with a fallback. | Matches design. Links go to real pages. |
| F4 | 3 | `feature/f4-equipment-pages` | `/equipment` search with filters and pagination, `/equipment/[id]` details with booking box, create and edit listing form with image upload. | Search, filter and listing creation work against the API. |
| F5 | 3 | `feature/f5-material-pages` | `/materials` list and filters, `/materials/[id]`, supplier listing form. | Same as F4 for materials. |
| F6 | 4 | `feature/f6-workflow-screens` | Booking request form with unavailable dates shown, owner accept / reject screen, renter bookings; quotation request, supplier response, buyer accept; order tracking. | Each workflow can be completed in the browser by two test accounts. |
| F7 | 4 | `feature/f7-dashboard` | User dashboard: Overview, My Equipment, Bookings, My Materials, Enquiries, Orders, Profile; notification bell with unread count. | Counts and lists come from the API. |
| F8 | 4 | `feature/f8-admin-ui` | Admin screens: users awaiting approval, listings awaiting approval, counts. | Approve and reject work end to end. |
| F9 | 5 | `feature/f9-polish` | Fix bugs from testing, mobile polish, loading, empty and error states on every page. | Bug list from QA is cleared for Must Ship items. |

## solarinayo - Tech Lead and QA

| ID | Day | What | Done when |
|---|---|---|---|
| L1 | 1 | Confirm stack, push this starter to `main`, add collaborators, turn on branch protection (see `WORKFLOW.md`). | Adam and Francis can open PRs. `main` is protected. |
| L2 | 1-5 | Review PRs daily and merge when the tracker shows READY TO MERGE. | No PR waits more than half a day. |
| L3 | 2 | Final screens and design direction (or hand to a designer); review the test cases in the tracker. | Francis has designs for dashboard and listings. |
| L4 | 3-4 | Test auth, roles, listings, booking conflicts and mobile using the Test Cases sheet. Log bugs in the Bugs sheet. | Every test case has a result. |
| L5 | 5 | Pilot user testing, load real verified listings from Operations, live demo. | Real users can register, list and request on the live site. |
