# Minutama Agent — step 1: chat over all calls + daily brief

Status: built on branch `minutama/agent-chat` (2026-12-21). Not deployed. The
`agent-chat` Edge Function, its secrets and the app release go out only after the
owner says «Публікуй».

Place in the agent plan (PLAN.md §6.2, expanded 2026-12-21):
1. **Chat over all calls + daily brief** ← this document
2. Auto-start when a call app uses the mic, with a consent setting
3. Calendar (.ics / Google link first, OAuth later)
4. Phone calls via share-to-app / Telegram bot

## What the user gets

- A **Chat** item in the sidebar (between Calls and Tasks).
- Questions across *all* calls: "What did I promise this week?", "What did we agree
  with Anna about the price?", "Summarize my last call". Follow-up questions keep
  the last 6 turns.
- **Model picker** in the composer: **ChatGPT** or **Claude**. Both run on our
  server; the user never enters a key (BYOK is removed).
- Every answer **cites calls** as `[n]`. Inline numbers and the "Sources" chips
  open the call (MeetingView).
- **Daily brief** button: today (calendar events from the iCal link + tasks due or
  overdue), this week, open promises ("Me"), and what others owe the user.
- Chat history stays on this PC (localStorage, last 40 messages). "New chat" clears it.

## Data flow (privacy)

```
renderer ChatPage ──invoke('agent:chatContext', {question|mode:'brief'})──▶ main
main: Database.agentContext() / agentBrief()  (SQLite, FTS5, local only)
      + CalendarWatcher.upcomingEvents() for the brief
renderer ──POST /agent-chat {question, model, calls[≤8 | ≤25 brief], history}──▶ Edge Function
Edge Function: auth → daily quota → OpenAI or Anthropic (stream) ──text/plain──▶ renderer
```

- The database never leaves the PC. Only the few calls picked for the question
  (trimmed notes, decisions, tasks, up to 4 matching transcript lines each) are sent.
- The server stores nothing except the per-day counter (`ai_daily_use`, kind `agent-chat`).
- Provider keys live only in Edge Function secrets.

## Retrieval (`src/storage/AgentContext.ts`)

1. **Keywords**: words ≥3 letters minus an EN/UK/RU stop list (≤12 words).
2. **Prefix stems** to survive Ukrainian/Russian endings: `Анною → анн*`,
   `ціну → цін*`, `домовились → домовил*`.
3. **FTS5** over `transcript_fts` with `"stem"* OR …` → hits per call + up to 4
   matching lines (quotes).
4. **Notes score**: the same stems counted in title, AI notes, user notes, TL;DR and
   tasks (title hit +3).
5. **Time window** named in the question (today / yesterday / this week / last week /
   this month / last month, in EN/UK/RU): calls inside it +10.
6. **Task questions** ("promise", "обіцяв", "задачі", "deadline"…): calls with open
   tasks +4.
7. **Recency** +0…1.5 over 2 weeks (tie-breaker only).
8. Top **8** calls with relevance > 0; if nothing matched at all, the 5 latest calls.
   Notes are cut to a **24k-character budget** split across the picked calls.
   Follow-ups shorter than 40 characters are searched together with the previous question.

**Daily brief**: calls of the last 7 days + every older call with an open task
(≤25 calls, 18k-character budget, only open tasks), plus calendar events of the next 24 h.

Known limits (v1): no cross-language matching (an English question won't find a
call held in Ukrainian unless the words match; the model still sees recent calls
when nothing matched); no embeddings. Upgrade path: local embeddings
(e.g. multilingual MiniLM via onnxruntime) added to the score, same API.

## Model picker → server models

The app sends only `model: 'gpt' | 'claude'`. The server maps it by plan
(`supabase/functions/_shared/plans.ts → agentModels`):

| Plan | ChatGPT | Claude |
|------|---------|--------|
| Free, Pro, Pro Max (start) | `gpt-4.1-mini` | `claude-haiku-5-5` |
| Pro Max later (`AGENT_STRONG`) | `gpt-4.1` | `claude-sonnet-5-5` |

For the start every plan uses the cheap pair (owner's decision, 2026-12-21).
The stronger pair is kept in `AGENT_STRONG` for a later switch.

Override without a code change with secrets `AGENT_GPT_MODEL_<TIER>` /
`AGENT_CLAUDE_MODEL_<TIER>` (TIER = FREE, PRO, MAX). The used model id comes
back in the `X-Agent-Model` header and is shown under the answer.

## Limits (one counter for questions and briefs, both models)

| Plan | Questions / day (UTC) |
|------|-----------------------|
| Free | 5 |
| Pro | 50 |
| Pro Max | 30 |

Over the limit → HTTP 402 `agent_quota`; the chat shows the message and a
"See plans" button. Prices are unchanged.

## Cost per question

Typical question: ~12k input tokens (8 calls) + ~500 output. Brief: ~8k in + ~700 out.

| Model | Price in / out per 1M | ≈ per question |
|-------|-----------------------|----------------|
| claude-haiku-5-5 | $0.10 / $0.50 | **$0.0015** |
| gpt-4.1-mini | ≈$0.40 / $1.60 (check OpenAI pricing) | **≈$0.006** |
| gpt-4.1 | ≈$2 / $8 (check) | ≈$0.028 |
| claude-sonnet-5-5 (later) | check Anthropic pricing | ≈$0.03 |

Claude prices: Anthropic docs, 2026-12-21. OpenAI prices are from memory: check
them before release.

Worst case per month if a user hits the cap every day: Pro 50 × 30 × $0.006 ≈ **$9**
(GPT) or ≈ $2.3 (Haiku). Pro Max on the cheap pair: 30 × 30 × $0.006 ≈ $5.4 a month at most. Realistic use
(3–5 questions a day) is under $1 a month per user on the fast pair.

## Files

- `src/storage/AgentContext.ts`: retrieval and scoring (pure, testable)
- `src/storage/Database.ts`: `agentContext()`, `agentBrief()`
- `src/main/ipc.ts` + `preload.ts`: `agent:chatContext`
- `src/main/CalendarWatcher.ts`: `upcomingEvents()`
- `src/renderer/ChatPage.tsx`: screen, picker, citations, brief
- `src/renderer/lib/api.ts`: `agentChatStream()`
- `supabase/functions/agent-chat/index.ts`: auth, quota, model routing, streaming
- `supabase/functions/_shared/plans.ts`: `agentQuestionsPerDay`, `agentModels`

## Before release (owner's «Публікуй»)

1. `supabase secrets set ANTHROPIC_API_KEY=…` (if it isn't set already; OPENAI is).
2. `supabase functions deploy agent-chat` (no DB migration needed: it reuses `try_use_daily`).
3. Release the app build.
Screenshots (renderer preview with stub data): `docs/agent-chat-screens/`.
