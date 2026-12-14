## Task
Task ID: <!-- e.g. B5 or F4 - same ID as in the tracker spreadsheet -->
Summary: <!-- one or two sentences on what this PR does -->

## Definition of done
A feature is done only when the screen, API, database, validation and permissions all work.

- [ ] Works end to end on my machine (I ran it, not just wrote it)
- [ ] Validation added (bad input gives a clear 400 / form error)
- [ ] Permissions checked (right role only, users cannot touch other people's data)
- [ ] Database changes are in `backend/database/schema.sql` (and migration SQL if needed)
- [ ] New or changed endpoints are documented in the PR description (request/response sample)
- [ ] Tests added or updated, and `npm test` passes (backend)
- [ ] `npm run typecheck` and `npm run build` pass (frontend)
- [ ] Checked on a phone-width screen (frontend changes)
- [ ] No secrets, `.env` files or `console.log` debugging left in

## How to test this
<!-- Steps the reviewer can follow, e.g. "log in as an owner, create a listing, ..." -->

## Screenshots or API responses
<!-- Paste a screenshot (frontend) or a sample request/response (backend) -->

## After opening this PR
Update your row in the tracker spreadsheet: Built = Yes, Self-tested = Yes, paste the PR link.
