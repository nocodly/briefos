# Minutama SEO agent

Everything the SEO agent works with lives here. The agent itself is
`.claude/agents/seo-agent.md`; its skills are in `.claude/skills/seo-*`.

| File | What it is |
|---|---|
| `strategy.md` | Goal, audience, the three ways we grow from search, rules |
| `keywords.md` | Target searches by topic and language (hypotheses until Search Console shows real data) |
| `backlog.md` | The queue of pages to write, in order |
| `log.md` | What the agent changed and when |
| `reports/` | Weekly reports (`YYYY-MM-DD.md`) |

## How it runs
- **Weekly** (Monday 10:00): the scheduled task `minutama-seo-weekly` runs the agent: technical check of every page (`node scripts/seo-audit.mjs`), Search Console / Bing numbers when the user shares them, 3 new pages from the backlog, a report in `reports/`.
- **On demand**: ask Claude "запусти SEO агента" or use the agent `seo-agent`.

## Hard rules
1. Nothing goes live without the owner's "Публікуй". The agent commits locally only.
2. No fake reviews, ratings, user numbers, or claims we can't prove. No hidden text, no keyword stuffing, no pages written only for robots.
3. Every page must help a real freelancer on a real call, and be correct in all three languages.
4. Prices and features only from `web/lib/site.ts` and `.agents/product-marketing.md`.
