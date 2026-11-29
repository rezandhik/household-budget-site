# HearthBudget — Household Budget Planner
[![make.fun - best-household-budget-site-20261126-1457](https://make.fun/badge/best-household-budget-site-20261126-1457.svg)](https://make.fun/bounty/best-household-budget-site-20261126-1457)
[![rank](https://make.fun/badge/best-household-budget-site-20261126-1457/rezandhik/household-budget-site/rank.svg)](https://make.fun/bounty/best-household-budget-site-20261126-1457/leaderboard)
[![reward](https://make.fun/badge/best-household-budget-site-20261126-1457/rezandhik/household-budget-site/reward.svg)](https://make.fun/bounty/best-household-budget-site-20261126-1457)

Bounty page: https://make.fun/bounty/best-household-budget-site-20261126-1457


Entry for make.fun `best-household-budget-site-20261126-1457`: a working household
budget site that runs offline in a desktop or phone browser from static files.

## What it is

HearthBudget follows one fictional household — the Alvarez family of Austin, Texas,
take-home pay $6,850 a month, November 2026 — through a full month of budgeting.
Every figure is real and consistent: the planner's "actual" column is computed from
the fixed bills plus the 32 dated transactions in the tracker, so the dashboard,
the planner, the tracker and the calculator can never disagree.

## Pages (all reached from the top navigation)

- **Dashboard** — take-home pay, spent so far ($6,128.43 of $6,414 planned),
  still available, left to budget; a donut of spending by category, planned-vs-actual
  bars for the biggest categories, and the five most recent expenses.
- **Budget planner** — all 17 categories with planned (editable), actual, remaining
  and a used bar; totals update live; add a new category.
- **Expense tracker** — the 32 November purchases with date, category and amount,
  filterable by category; add an expense or delete one, and every page updates.
- **50/30/20 calculator** — type any take-home pay and move the needs/wants/savings
  sliders (they always add to 100%); compares the family's real split
  (needs 52.6%, wants 17.7%, savings 23.4%) with the 50/30/20 target.
- **Savings goals** — emergency fund ($6,400 of $10,000), family vacation
  ($1,150 of $2,400) and next car down payment ($2,800 of $5,000), with progress
  bars, months-to-go and working "Add $50 / $100" buttons.
- **Ways to save** — eight habits with honest monthly figures (up to $555 a month);
  ticking one updates the running total.

Changes are saved in the browser's local storage only. There is no account,
no server and no network request: every script, style and figure is a file
under `app/`.

## Layout

- `app/index.html` — page shell, navigation, footer
- `app/style.css` — all styling, including the phone layout
- `app/data.js` — household, categories, transactions, goals, tips, and the
  computed totals every view shares
- `app/charts.js` — small SVG donut and planned-vs-actual bar builders
- `app/views.js` — one render function per page
- `app/main.js` — hash router and all interactions
- `main.ts` — hands the site in (copies `app/` and `screenshots/`, writes
  `dossier.json` with the vendored make.fun library)
- `serve.ts` — serves `app/` locally for testing (`node serve.ts`, then
  http://localhost:8080)

## Test

Serve `app/` and open it in a desktop browser and at a phone size. The
interaction checks (add/delete expense, edit a planned amount, move the
calculator sliders, add to a goal, tick a saving habit) were run with headless
Chromium and all passed; see the screenshots in `screenshots/`.
