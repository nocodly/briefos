# Improvements

Status: **proposed** (waiting for the owner) · **approved** (do it) · **done** (date, commit) · **rejected** (why). Effort: S < 1 h, M < 1 day, L > 1 day. Newest first.

## Open

- **[proposed, sent to Telegram 2026-12-06] Multi-language structure for the website and glossary** — one list of languages, pages, URLs (`/{lang}/glossary/{slug}`), sitemap and hreflang generated; redirects from `/es/glosario`, `/pt/glossario`. Then French and German home pages + first glossary terms. Why: the audience is worldwide (French, Turkish, Polish… freelancers). Effort: M. Effect: each new language opens a new search market.
- **[proposed] "How did you hear about us?" after sign-up in the app** — one question with choices (Instagram, TikTok, YouTube, Google, ChatGPT/AI, friend, other). Why: links in social bios lose the source; we can't see which channel brings users. Effort: S–M (needs an app release). Effect: know which channel to invest in.
- **[proposed, sent to Telegram 2026-12-06] Trial status in the app** — show "Pro trial: N days left" instead of plain "Pro" for accounts with `pro_trial_until`. Why: users should know the trial ends; fewer surprises, more upgrades. Effort: S–M (app release). Effect: conversion at trial end.
- **[proposed] Email on trial day 6** — "Your Pro trial ends tomorrow" with what they used. Why: standard step that converts trials. Effort: M (Resend + cron). Needs consent text check (transactional, about their account).
- **[proposed, sent to Telegram 2026-12-06] llms.txt** — plain-text product facts at /llms.txt for AI assistants. Effort: S.
- **[proposed] Impressum title** — longer title/description for /impressum (SEO audit warning). Effort: S.

## Done
- 2026-12-04 Technical SEO, glossary (net 30, ETA, scope creep EN/ES/PT), Search Console + Bing, IndexNow.
- 2026-12-04 7 days of Pro for new accounts; phone "email me the link"; visit counter by source; DMARC.
