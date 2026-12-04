---
name: seo-glossary-page
description: Write one Minutama client-English glossary page (a word or phrase clients use on calls, e.g. "ballpark", "bandwidth", "EOD") in English, Spanish and Portuguese, add it to the site and check it. Use when adding glossary terms for SEO.
---

# Glossary page

One page per term. It answers "what does X mean?" in the first sentence, then shows what the client wants, a real call, what to answer, and what to avoid. Three languages in one data file.

## 1. Check before writing
- The term is in `seo/backlog.md` or `seo/keywords.md`, and there is no file for it in `web/lib/glossary/terms/` (grep the term and close variants: "EOD" vs "end of day").
- Pick the slug: lowercase, hyphens, the form people search (`ballpark`, `eod`, `touch-base`).
- If unsure what people mean by it, use WebSearch to read how it is used (business English dictionaries, Reddit/Upwork threads). Never copy text; write your own.

## 2. Write the data file `web/lib/glossary/terms/<slug>.ts`
Copy the shape of `web/lib/glossary/terms/net-30.ts` (type `GlossaryTerm` in `../types.ts`). Per language (`en`, `es`, `pt`):
- `title`: "What does “X” mean? <short angle>" — **≤ 52 characters** (the site adds " · Minutama"). ES: "¿Qué significa “X”? …", PT: "O que significa “X”? …". The part before " Meaning"/" Significado" becomes the H1, so keep that pattern.
- `description`: 120–160 characters, includes the term and the benefit (what to answer).
- `short`: one sentence, the direct answer. This is what Google and AI assistants quote: make it complete on its own.
- `meaning`: 2–4 short paragraphs: plain definition, variants ("net 15/60"), a practical consequence for freelancers, pronunciation if useful.
- `clientWants`: what the client is after when they say it.
- `example`: 3 lines, client / you / client. **Client and "you" text stays in English in all languages**; in ES and PT add `note` with the meaning in that language.
- `answers`: 3 phrases to say (English) with a note in the page language.
- `avoid`: 3 common mistakes.
- `faq`: 3 real follow-up questions people search ("difference between X and Y", "how to write X in an email"…).
Also: `term` (as clients say it), `topic` (money / time / scope / meetings / tech / marketing), `related` (slugs of existing terms, 2–3), `updated` (today, YYYY-MM-DD).

Quality bar: a freelancer reading it should be able to answer the client correctly on their next call. Facts about Minutama only from `.agents/product-marketing.md` (the page's call-to-action box is automatic; don't add product claims inside the term text).

## 3. Register it
Import it in `web/lib/glossary/index.ts` and add it to `TERMS`. Add its slug to `related` of 1–2 existing close terms so pages link to each other.

## 4. Check
```
cd web && npx tsc --noEmit && npx next build
npx next start -p 3019   (in the background)
cd .. && node scripts/seo-audit.mjs http://localhost:3019
```
No errors; fix title/description length warnings for the new pages. Open `/glossary/<slug>`, `/es/glosario/<slug>`, `/pt/glossario/<slug>` once. Stop the server.

## 5. Record
Update `seo/backlog.md` (move to Done with the date), `seo/keywords.md` (status "page written"), `seo/log.md`. Commit locally: `SEO glossary: <term> (EN/ES/PT)`. Do not push.
