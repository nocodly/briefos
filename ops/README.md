# Minutama daily product agent

A daily run (scheduled task `minutama-daily-check`, every morning) that keeps the product healthy and finds the next improvements. The agent: `.claude/agents/product-agent.md`. Skills: `.claude/skills/ops-*`.

| File | What it is |
|---|---|
| `improvements.md` | All proposals with status: proposed → approved → done (or rejected), newest first |
| `journal/YYYY-MM-DD.md` | What each daily run checked, did and proposed |

## Daily rhythm
Every day: health check of site, server, payments, database, email, visits.
Then one focus area by weekday:

| Day | Focus | Skill |
|---|---|---|
| Mon | SEO (separate task `minutama-seo-weekly` at 10:00); daily run does health only | — |
| Tue | Website: conversion, copy, funnel from visit to download | `ops-product-review` |
| Wed | Design and accessibility of the website (desktop + phone) | `ops-design-review` |
| Thu | App and server: errors from users, code quality, security | `ops-system-review` |
| Fri | Numbers: funnel and week summary | `ops-product-review` (numbers part) |
| Sat | Dependencies, security updates, speed | `ops-system-review` (maintenance part) |
| Sun | Health only, plan for the week | — |

## Rules
- The agent **proposes**; the owner decides. Small, safe fixes (typo, broken link, missing alt text, obvious bug with a test) may be made and **committed locally**; nothing is pushed, deployed or written to the live database without the owner's «Публікуй».
- Every proposal says: what, why (evidence), effort (S/M/L), expected effect.
- No fake numbers, reviews or claims.
