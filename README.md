# Juniper Ledger

[![make.fun · best-household-budget-site-20261126-1457](https://make.fun/badge/best-household-budget-site-20261126-1457.svg)](https://make.fun/bounty/best-household-budget-site-20261126-1457?utm_source=github&utm_medium=readme&utm_campaign=best-household-budget-site-20261126-1457)
[![rank](https://make.fun/badge/best-household-budget-site-20261126-1457/ProgreYajin/best-household-budget-site-20261126-1457/rank.svg)](https://make.fun/bounty/best-household-budget-site-20261126-1457/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-household-budget-site-20261126-1457)
[![reward](https://make.fun/badge/best-household-budget-site-20261126-1457/ProgreYajin/best-household-budget-site-20261126-1457/reward.svg)](https://make.fun/bounty/best-household-budget-site-20261126-1457?utm_source=github&utm_medium=readme&utm_campaign=best-household-budget-site-20261126-1457)

An offline household budget site for the Alvarez family (fictional), November 2026. It is plain static files with no build step, no library and no network request; every chart is inline SVG drawn by its own JavaScript.

## Pages

| Route | What it does |
| --- | --- |
| `#/` Dashboard | Income ($6,400), spending so far, savings, remaining budget, spending donut, recent transactions, goal progress |
| `#/budget` | Zero-based plan for 8 categories, a planned-vs-actual bar chart and per-category progress bars with a pace marker |
| `#/transactions` | 27 dated November transactions, a category filter, an Add transaction form and Delete on added rows (saved in localStorage, in memory if that is unavailable) |
| `#/goals` | Emergency fund, Family holiday and New car: saved, still to save, monthly transfer, projected finish |
| `#/tools` | Live 50/30/20 split calculator and a debt-payoff planner (months, interest, debt-free date, balance chart) |
| `#/guide` | Six practical budgeting habits |

All totals are computed from `app/data.js`, so the dashboard, budget and transactions pages always agree, including after you add or delete a transaction.

## Files

- `app/index.html`: the shell and navigation
- `app/style.css`: layout for desktop and phone, system font stack
- `app/data.js`: every figure (income, categories, transactions, goals, guide text)
- `app/charts.js`: SVG chart helpers (donut, planned-vs-actual bars, balance line, stacked bar)
- `app/views.js`: page rendering and the monthly summary
- `app/main.js`: hash routing, storage and control wiring

## Running

- `node serve.ts` serves `app/` on port 8080 (`--port <n>` for another).
- `node main.ts` hands the entry in: it creates the output directory (`MAKEFUN_OUTPUT_DIR`, or `/output`), copies `app/` and `screenshots/` into it, then writes `dossier.json` with `buildDossier` from `vendor/makefun-frontend.ts` using the scorer's limits (text 163,840 bytes; at most 4 screenshots of at most 262,144 bytes each; at most 993 app files and 16 MiB). Running it twice gives byte-identical dossiers.

## License

MIT, see `LICENSE`.
