---
name: ops-design-review
description: Review the design of minutama.com on desktop and phone — layout, overflow, readability, contrast, consistency with the Minutama style, accessibility (WCAG 2.2 AA basics). Takes screenshots with the built-in browser, fixes small issues locally, proposes the rest. Use on design days of the daily run or when asked to improve the design.
---

# Design and accessibility review

Style: dark landing (night #0B0C0F, tangerine #FF6A3D, glass cards, Bricolage Grotesque + Inter), light legal/glossary pages (paper #FBFAF7, ink #15171C). Tokens in `web/tailwind.config.ts`, components in `web/components/`.

## 1. Look
Before anything else open https://minutama.com/?nocount=1 once in the browser you use (and again if its site data was cleared): it marks that browser so your visits are not counted as visitors.
With the built-in browser (Claude_Browser tools): open https://minutama.com, /es, /pricing section (#pricing), /download, /glossary and one glossary term. For each: desktop screenshot, then `resize_window` preset mobile, reload, screenshot, then back to desktop.
Check on the phone: no horizontal scroll (`document.documentElement.scrollWidth - innerWidth` must be ≤ 0), buttons ≥ 44 px tall, text ≥ 14 px, nothing cut off, the download button opens the email dialog.

## 2. Accessibility basics
- One H1, headings in order, links with clear text, images with alt, form fields with labels.
- Contrast of small grey text on dark (t-3 on night) and on light pages: aim ≥ 4.5:1 for body text.
- Keyboard: Tab reaches the main buttons; focus is visible.
- `prefers-reduced-motion` respected (it is in globals.css; check new animations).
Use `design:accessibility-review` for a deeper pass on one page per week.

## 3. Act
- Small fixes (overflow on one element, missing alt/label, contrast of one class): fix in `web/`, run `npx tsc --noEmit` and `npx next build`, check the page locally (`npx next start -p 3019`), commit locally, stop the server.
- Bigger changes (new section, redesign): a proposal with a screenshot description and why. Use `design:design-critique` for structured feedback.
