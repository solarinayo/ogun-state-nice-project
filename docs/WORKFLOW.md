# Git workflow — OGUN NICE

**Team:** **Solarinayo** (senior engineer — backend, integration, deploy, reviews) and **Francis** (frontend — smaller UI tasks).

Track work in **Google Sheets** from [`OGUN-NICE-TASK-TRACKER.csv`](./OGUN-NICE-TASK-TRACKER.csv). Update **Status** and **Notes** there (or in a shared Sheet you import from the CSV).

## Daily flow

1. Pick a row in the tracker (`Not started` or `In progress`).
2. Branch from `main` using the **Branch** name in that row (e.g. `git checkout -b feature/f3-landing-polish`).
3. Open a PR when **Done when** is met; tag the other person for visibility.
4. **Solarinayo** reviews and merges Francis PRs; either person can open PRs.

## Repo access

- Add **Francis** as collaborator with **Write** on GitHub.
- Protect `main`: require PR, no direct push (optional but recommended).

## Who does what

| Size in tracker | Owner |
|-----------------|--------|
| **S** | Francis (default) |
| **M** | Francis (UI) or pair; APIs still Solarinayo |
| **L** | Solarinayo |

Backend task IDs **B*** are Solarinayo. Frontend **F3, F9, F1** are the best Francis starters.