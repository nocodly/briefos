# Improvements

Status: **proposed** (waiting for the owner) · **approved** (do it) · **done** (date, commit) · **rejected** (why). Effort: S < 1 h, M < 1 day, L > 1 day. Newest first.

## Open

- **[proposed, sent to Telegram 2026-12-07] Count Threads as its own visit source** — add threads.com/threads.net to `web/lib/hits.ts` HOSTS/KNOWN and to `SOURCES` in `supabase/functions/web-hit/index.ts`. Evidence: 2026-12-06 one phone visit from Spain via l.threads.com was counted as `other`. Effort: S. Effect: see whether Threads brings people.
- **[proposed] "How did you hear about us?" after sign-up in the app** — one question with choices (Instagram, TikTok, YouTube, Google, ChatGPT/AI, friend, other). Why: links in social bios lose the source; we can't see which channel brings users. Effort: S–M (needs an app release). Effect: know which channel to invest in.
- **[proposed] Email on trial day 6** — "Your Pro trial ends tomorrow" with what they used. Why: standard step that converts trials. Effort: M (Resend + cron). Needs consent text check (transactional, about their account).
- **[proposed] Impressum title** — longer title/description for /impressum (SEO audit warning). Effort: S.

## Done
- 2026-12-06 llms.txt (a532ffe); one language table + glossary at /{lang}/glossary with redirects (fa8dc2b); FR/DE pages still to do.
- 2026-12-06 "Pro trial · N days left" in the app (3134ae9) — code only, reaches users with the next app release.
- 2026-12-04 Technical SEO, glossary (net 30, ETA, scope creep EN/ES/PT), Search Console + Bing, IndexNow.
- 2026-12-04 7 days of Pro for new accounts; phone "email me the link"; visit counter by source; DMARC.
