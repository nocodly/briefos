---
name: ops-product-review
description: Review Minutama's website and funnel for conversion — first screen, offer, pricing, calls to action, copy in EN/ES/PT, and the numbers from visit to download and sign-up. Produces evidence-based proposals. Use on product/conversion days of the daily run or when asked to improve the website or product.
---

# Product and conversion review

Goal: more of the right visitors download Minutama, start a call, and later pay. Audience and facts: `.agents/product-marketing.md`.

## 1. Numbers first (read-only)
- Funnel last 7 days from `web_hits`: visit → pricing (saw prices) → try_call → send_link (phones) → download, by source and device.
  `select event, source, device, sum(n) n from public.web_hits where day > (now() at time zone 'Europe/Berlin')::date - 7 group by 1,2,3 order by 1, n desc`
- Install funnel last 7 days from `app_hits` (anonymous, once per installation): download (web_hits) → first_launch → register_try / login_try / google_try → confirm_email → signed_in, plus auth_error. Country DE is mostly the owner.
  `select event, country, sum(n) n from public.app_hits where day > (now() at time zone 'Europe/Berlin')::date - 7 group by 1,2 order by 1, n desc`
- App funnel last 7 days from `app_events`: signup → meeting_started → notes_ready → checkout_opened (see `supabase/queries/funnel.sql`).
- Paying users and trial users: `select plan, (pro_trial_until is not null) trial, count(*) from profiles group by 1,2`.
- Write the biggest drop-off in one sentence. With tiny numbers (< 30 visits a week), say the data is too small and review qualitatively.

## 2. Review the page like a visitor (5-second test)
Before anything else open https://minutama.com/?nocount=1 once in the browser you use (and again if its site data was cleared): it marks that browser so your visits are not counted as visitors.

Open https://minutama.com, /es, /pt/freelancers on desktop and on a phone (built-in browser, mobile preset). Check:
- In 5 seconds: is it clear what it is, for whom, and what to do next?
- Is the main button visible without scrolling, and does it work on a phone (email-link dialog)?
- Does the pricing answer "how much, what do I get, is there a free start" (Free + 7 days Pro)?
- Trust: privacy, no bot joins, real screenshots/demo; no unprovable claims.
- Copy: short, concrete, native in each language; same facts in all languages (`web/lib/freelancers-i18n.ts`, `web/lib/landing-i18n.ts`).

## 3. Propose
Max 3 proposals per run, the ones with the best effect/effort, each: what · why (number or observation) · effort S/M/L · expected effect · how to measure. Use `design:ux-copy` for wording ideas. Small copy fixes (typos, wrong facts) can be fixed and committed locally.
