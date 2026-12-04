-- =============================================================================
-- Owner approvals in Telegram (function ops-bot).
-- The daily product agent and the weekly SEO agent send improvement proposals;
-- the owner taps "Do it" / "No"; the agent does the approved ones, reports with a
-- "Publish" button, and publishes only after that tap.
-- Server-only: RLS on, no policies, so only the service role (ops-bot) reads/writes.
-- =============================================================================

create table if not exists public.ops_proposals (
  id          uuid primary key default gen_random_uuid(),
  created_at  timestamptz not null default now(),
  updated_at  timestamptz not null default now(),
  source      text not null default 'product' check (source in ('product', 'seo', 'system')),
  title       text not null check (length(title) between 3 and 200),
  why         text not null default '' check (length(why) <= 1500),
  evidence    text not null default '' check (length(evidence) <= 1500),
  effort      text not null default 'S' check (effort in ('S', 'M', 'L')),
  -- proposed → approved | rejected → working → ready → publish → published
  --                                         ↘ failed        ↘ failed
  status      text not null default 'proposed'
              check (status in ('proposed', 'approved', 'rejected', 'working', 'ready', 'publish', 'published', 'failed', 'dropped')),
  result      text not null default '' check (length(result) <= 3000),
  branch      text,
  tg_message_id bigint,
  decided_at  timestamptz
);

create index if not exists ops_proposals_status_idx on public.ops_proposals (status, created_at);

alter table public.ops_proposals enable row level security;

-- One row of settings (the owner's Telegram chat, set by /start with the link code).
create table if not exists public.ops_settings (
  id          boolean primary key default true check (id),
  chat_id     bigint,
  linked_at   timestamptz
);
insert into public.ops_settings (id) values (true) on conflict do nothing;

alter table public.ops_settings enable row level security;

revoke all on public.ops_proposals, public.ops_settings from anon, authenticated;
