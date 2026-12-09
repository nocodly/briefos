# Improvements

Status: **proposed** (waiting for the owner) · **approved** (do it) · **done** (date, commit) · **rejected** (why). Effort: S < 1 h, M < 1 day, L > 1 day. Newest first.

## Open

- **[proposed 2026-12-09] White text on tangerine buttons and the "Most popular" badge — contrast 2.85:1 (need 4.5)** — dark text (#0B0C0F, ~7:1) or a darker orange. Evidence: computed in the browser on minutama.com; `web/app/globals.css:71-75` (.btn-glow), `web/components/landing/Pricing.tsx:38`. Effort: S. Effect: CTA readable for low vision / sunlight, WCAG AA.
- **[proposed 2026-12-09] Footer links too small to tap on phones (20 px tall)** — more vertical padding (≥ 24 px, better 44). Evidence: 375 px, Privacy/Terms/Impressum/glossary 20 px, EN/ES 26 px. Effort: S. Effect: easier taps, WCAG 2.2 target size.
- **[ready 2026-12-09, waits for «Публікуй»] Name for the header download button on phones** — aria-label (branch ops/header-download-label, cb6323d).
- **[proposed] "How did you hear about us?" after sign-up in the app** — one question with choices (Instagram, TikTok, YouTube, Google, ChatGPT/AI, friend, other). Why: links in social bios lose the source; we can't see which channel brings users. Effort: S–M (needs an app release). Effect: know which channel to invest in.
- **[proposed] Email on trial day 6** — "Your Pro trial ends tomorrow" with what they used. Why: standard step that converts trials. Effort: M (Resend + cron). Needs consent text check (transactional, about their account).
- **[proposed] Impressum title** — longer title/description for /impressum (SEO audit warning). Effort: S.

## Done
- 2026-12-08 Anonymous app-launch counter before sign-in (app-hit, 4d18a31), released in 27.6.35.
- 2026-12-07 Threads as its own visit source (published by the executor, branch ops/threads-source).
- 2026-12-06 llms.txt (a532ffe); one language table + glossary at /{lang}/glossary with redirects (fa8dc2b); FR/DE pages still to do.
- 2026-12-06 "Pro trial · N days left" in the app (3134ae9) — code only, reaches users with the next app release.
- 2026-12-04 Technical SEO, glossary (net 30, ETA, scope creep EN/ES/PT), Search Console + Bing, IndexNow.
- 2026-12-04 7 days of Pro for new accounts; phone "email me the link"; visit counter by source; DMARC.
