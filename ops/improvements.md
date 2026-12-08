# Improvements

Status: **proposed** (waiting for the owner) · **approved** (do it) · **done** (date, commit) · **rejected** (why). Effort: S < 1 h, M < 1 day, L > 1 day. Newest first.

## Open

- **[built 2026-12-08, approved in chat; waits for «Публікуй»] Count app launches before sign-in (anonymous counter)** — like web-hit: first_launch / sign-in screen shown / signed in, no personal data. Evidence: web_hits 2026-12-01…08: 11 downloads (desktop 9, phone 2), 0 new accounts (total 2); `app_events` are written only after sign-in (`supabase/functions/track/index.ts:27`). Effort: M (function + app release). Effect: see whether the drop is install, first launch or sign-in.
- **[proposed] "How did you hear about us?" after sign-up in the app** — one question with choices (Instagram, TikTok, YouTube, Google, ChatGPT/AI, friend, other). Why: links in social bios lose the source; we can't see which channel brings users. Effort: S–M (needs an app release). Effect: know which channel to invest in.
- **[proposed] Email on trial day 6** — "Your Pro trial ends tomorrow" with what they used. Why: standard step that converts trials. Effort: M (Resend + cron). Needs consent text check (transactional, about their account).
- **[proposed] Impressum title** — longer title/description for /impressum (SEO audit warning). Effort: S.

## Done
- 2026-12-07 Threads as its own visit source (published by the executor, branch ops/threads-source).
- 2026-12-06 llms.txt (a532ffe); one language table + glossary at /{lang}/glossary with redirects (fa8dc2b); FR/DE pages still to do.
- 2026-12-06 "Pro trial · N days left" in the app (3134ae9) — code only, reaches users with the next app release.
- 2026-12-04 Technical SEO, glossary (net 30, ETA, scope creep EN/ES/PT), Search Console + Bing, IndexNow.
- 2026-12-04 7 days of Pro for new accounts; phone "email me the link"; visit counter by source; DMARC.
