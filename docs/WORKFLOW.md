# Team Workflow

**Team:** Adam (Backend), Francis (Frontend), solarinayo (Tech Lead: reviews, merges, QA, deployment).
If you want the roles the other way round, change the Owner column in the tracker and in `TASKS.md`.

## The daily loop (developers)

1. Pull the latest `main`:
   `git checkout main && git pull`
2. Create your branch for the task, using the branch name in `TASKS.md`:
   `git checkout -b feature/b5-bookings-api`
3. Build the feature. Commit small and often.
4. Before pushing, run the checks:
   - Backend: `cd backend && npm test`
   - Frontend: `cd frontend && npm run typecheck && npm run build`
5. Push and open a Pull Request into `main`. Fill in the PR template.
6. Update your row in the **tracker spreadsheet**: Built = Yes, Self-tested = Yes, paste the PR link.
7. Wait for the Tech Lead. If changes are requested, fix them on the same branch and push again.

Never push straight to `main`. One branch per task. Do not edit files owned by the other developer's task without telling them.

## How the Tech Lead decides to merge

A row in the tracker shows **READY TO MERGE** only when all four are true:

| Gate | Who sets it | Evidence |
|---|---|---|
| Built = Yes | Developer | PR is open |
| Self-tested = Yes | Developer | Steps and screenshots or sample responses in the PR |
| CI checks = Pass | Developer or Tech Lead | Green tick on the PR (the CI workflow runs tests, typecheck, build) |
| Lead review = Approved | Tech Lead | Reviewed the code and ran the "How to test this" steps |

When it says READY TO MERGE, click **Squash and merge** on GitHub, set Merged = Yes, and delete the branch.
After merging, record the result of the matching rows in the **Test Cases** sheet.

## Definition of done

A feature is done only when the screen, API, database, validation and permissions all work.
Example: a booking is done when the renter can request, the owner can respond, the system blocks overlaps, both get notified and admin can see it.

## One-time GitHub setup (Tech Lead)

1. Repo > Settings > Collaborators: add Adam and Francis with **Write** access.
2. Repo > Settings > Branches > Add rule for `main`:
   - Require a pull request before merging (1 approval)
   - Require status checks to pass: select **Backend tests** and **Frontend typecheck and build**
   - Require review from Code Owners (CODEOWNERS already lists you)
3. Issues: create one issue per task from `TASKS.md` if you want GitHub-side tracking (optional; the spreadsheet is the source of truth).

## Avoiding merge conflicts

- Every backend domain already has its own routes file mounted in `src/routes/index.js`. Add code to your own file, do not edit the index.
- Frontend: put code in `src/features/<area>/` and `src/app/<route>/`. Shared pieces go in `src/components/`; tell the team before changing them.
- If `schema.sql` must change, tell the Tech Lead first. Schema changes are reviewed with extra care.
