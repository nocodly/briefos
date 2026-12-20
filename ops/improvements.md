# Improvements

Status: **proposed** (waiting for the owner) · **approved** (do it) · **done** (date, commit) · **rejected** (why). Effort: S < 1 h, M < 1 day, L > 1 day. Newest first.

## Open

Top 3 for the week of 2026-12-21: check the first-launch counter with one clean install (S, owner) · PT/ES menu, PT switch, /pt not 404 (S) · remove unused/vulnerable packages (S).

Top 3 for the week of 2026-12-14: recover the recording after an audio failure (M) · remove unused/vulnerable packages (S) · upgrade Electron (L).

- **[proposed] Check the first-launch counter with one clean install** (2026-12-18) — Why: app_hits has 0 rows ever, although ~5 downloads happened since 27.6.35 (8.12); we can't tell "nobody installs" from "the counter is silent". Evidence: code (src/renderer/lib/appHit.ts, App.tsx:79), function app-hit (answers 400 to unknown events), DB function add_app_hit (exists, security definer) and CSP all look right; not tested end to end (a test call would write a row). Effort: S (owner installs on a clean Windows user, checks a first_launch row). Effect: install numbers become trustworthy.
- **[proposed] Portuguese and Spanish visitors: menu in their language, PT in the language switch, /pt not 404** (2026-12-15) — Why: Brazil/Portugal is a main market, but the top menu on /pt/freelancers and /es/freelancers is English and its links go to the English home (web/components/Chrome.tsx:21-27); the home switch shows only en/es; https://minutama.com/pt returns 404 (/pt/freelancers is 200). Effort: S. Effect: PT/ES visitors stay in their language up to pricing and download. Measure: pricing/download by page language in web_hits (needs a lang field) or Cloudflare paths.
- **[done on branch, waits for «Публікуй»] Dark text on orange buttons of light pages** — branch ops/accent-contrast, 7fa2c3e (2026-12-16). Why: .btn-accent (glossary, /download, /freelancers) and the PricingCards "Most popular" badge still had white text on #FF6A3D, contrast 2.85; the 9.12 fix only changed .btn-glow on the dark home. Now 6.87. Checked locally on 375 px.
- **[proposed] Light pages: readable grey text and bigger footer/breadcrumb links on phones** (2026-12-16) — Why: ink-3 #8A8F9C on paper #FBFAF7 is 3.10:1 (needs 4.5) in 26 places (footer tagline, ©, breadcrumbs, "updated"; web/tailwind.config.ts:11, Chrome.tsx:40,63, Glossary.tsx:98,170); on 375 px the light-page footer links are 21 px and breadcrumbs 16 px tall (home footer is already 44 px). Effort: S. Effect: glossary pages (main SEO entry) readable and tappable on phones.
- **[done on branch, waits for «Публікуй»] Period report PDF without a separate Chrome** — branch ops/period-pdf, 2879b42 (2026-12-12). Why: the export launched puppeteer's Chrome, which the 27.6.36 build does not contain. Needs an app release.
- **[proposed] Recover the recording after an audio failure and warn the user** (2026-12-12) — Why: after a failed MediaRecorder start the channel stops recording without a message. Evidence: 1 error on 11.12 (27.6.34), 63 s into a call; src/renderer/recording/ChannelRecorder.ts beginChunk; meetingSession.ts only logs when the loopback track ends. Effort: M (app release). Effect: no silently lost calls.
- **[proposed] Upgrade Electron 28 to a supported version** (2026-12-12) — Why: the app's browser engine has had no updates since 28.3.3 (2024-05-23); latest is 45.7.0. Effort: L (better-sqlite3 rebuild, loopback audio and updater need a full test). Effect: security fixes reach users.
- **[proposed] Remove unused packages and fix vulnerable ones in the app** (2026-12-12) — Evidence: npm audit --omit=dev: 19 high; openai and @anthropic-ai/sdk are not imported in src/; puppeteer is left only in the unused src/output/PDFRenderer.ts after ops/period-pdf; axios, ws, js-yaml, form-data have non-breaking fixes; nodemailer needs a major update. Update 2026-12-19: still 19 high, plus 2 moderate (electron-updater via semver; 6.8.11 is in range); axios serves one request in src/output/SlackNotifier.ts and can be replaced by built-in fetch. Effort: S (nodemailer separately). Effect: fewer known holes, smaller installer.
- **[proposed] "How did you hear about us?" after sign-up in the app** — one question with choices (Instagram, TikTok, YouTube, Google, ChatGPT/AI, friend, other). Why: links in social bios lose the source; we can't see which channel brings users. Effort: S–M (needs an app release). Effect: know which channel to invest in.
- **[proposed] Email on trial day 6** — "Your Pro trial ends tomorrow" with what they used. Why: standard step that converts trials. Effort: M (Resend + cron). Needs consent text check (transactional, about their account).
- **[proposed] Impressum title** — longer title/description for /impressum (SEO audit warning). Effort: S.

## Done
- 2026-12-11 Name for the header download button on phones — already live via the owner's design commit 5017149 (Landing.tsx:74); branch ops/header-download-label not needed.
- 2026-12-10 Health check also checks profile-facts (published by the executor, 5f3e2da).
- 2026-12-09 Dark text on orange buttons/badge (contrast 2.85 → 5.8+) and 44 px footer links on phones (published by the executor).
- 2026-12-08 Anonymous app-launch counter before sign-in (app-hit, 4d18a31), released in 27.6.35.
- 2026-12-07 Threads as its own visit source (published by the executor, branch ops/threads-source).
- 2026-12-06 llms.txt (a532ffe); one language table + glossary at /{lang}/glossary with redirects (fa8dc2b); FR/DE pages still to do.
- 2026-12-06 "Pro trial · N days left" in the app (3134ae9) — code only, reaches users with the next app release.
- 2026-12-04 Technical SEO, glossary (net 30, ETA, scope creep EN/ES/PT), Search Console + Bing, IndexNow.
- 2026-12-04 7 days of Pro for new accounts; phone "email me the link"; visit counter by source; DMARC.
