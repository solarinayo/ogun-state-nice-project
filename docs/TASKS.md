# OGUN NICE — task plan (Solarinayo + Francis)

**Team**

| Person | Role | Typical work |
|--------|------|----------------|
| **Solarinayo** | Senior software engineer / lead | Backend APIs, integrations, deploy, dashboard↔API wiring, admin backend, reviews & merge |
| **Francis** | Frontend engineer | **Smaller** UI tasks: landing polish, marketplace pages (once APIs exist), workflows UI, mobile polish |

No separate backend owner — backend and “large” full-stack items stay with Solarinayo. Francis picks **`Size = S` or `M`** rows in the tracker first; **`L`** rows are Solarinayo unless you pair on one feature.

## Google Sheets tracker (editable)

1. Open [Google Sheets](https://sheets.google.com) → **Blank spreadsheet**.
2. **File → Import → Upload** → choose  
   [`docs/OGUN-NICE-TASK-TRACKER.csv`](./OGUN-NICE-TASK-TRACKER.csv)  
   (or paste the file contents).
3. Import settings: **Comma**, “Replace spreadsheet” or “Insert new sheet”.
4. Freeze row 1. Filter **Owner** and **Status** columns. Update **Status** and **Notes** as you work.

**Status values:** `Not started` · `In progress` · `Partial` · `Done` · `Blocked`

Optional columns you can add in Sheets: `PR URL`, `Target date`, `Blocked on`.

`PROJECT-STATUS.md` is a markdown snapshot for the repo; **the CSV/Sheet is what you edit day to day.**

## Branch names

Same as the tracker **Branch** column (`feature/b3-equipment-api`, `feature/f3-landing-polish`, etc.). One task ≈ one PR.

## Already in the repo (do not rebuild)

Structure, schema, Neon docs, auth + portal register, vendor application + admin approvals (partial B2/B10/F7/F8), CI, demo users — see [`PROJECT-STATUS.md`](./PROJECT-STATUS.md).

## Split for this sprint (two lanes)

| Person | Base branch | Task doc |
|--------|-------------|----------|
| **Francis** | `francis/development` | [`FRANCIS-TASKS.md`](./FRANCIS-TASKS.md) — **F3 → F1 → F9** now |
| **Solarinayo** | `main` + `feature/b*` | [`SOLARIN-TASKS.md`](./SOLARIN-TASKS.md) — **B2 → B3 → B4 → B10 → F7/F8** |

Francis PRs: agent **judge** first → [`FRANCIS-REVIEW-RUBRIC.md`](./FRANCIS-REVIEW-RUBRIC.md) → Solarinayo merges.

## Francis — start here (small tasks)

| ID | Task |
|----|------|
| F3 | Landing wireframe polish + category placeholders |
| F1 | Shared UI kit (after F3) |
| F9 | Mobile polish, empty/loading/error states |

Then **F4 / F5 / F6** when Solarinayo merges the matching **B3–B8** APIs.

## Solarinayo — backbone

**B2** (finish profiles) → **B3–B4** (unblock Francis F4) → **B10 + F7/F8**. Then **B5–B8**, **B9**, **B11**.

See [`WORKFLOW.md`](./WORKFLOW.md) for PR flow.