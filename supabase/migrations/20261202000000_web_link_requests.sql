-- "Send the download link to my email" on phones. Only hashes are kept, for
-- rate limits, and rows older than two days are deleted by the function.
create table if not exists public.web_link_requests (
  id bigint generated always as identity primary key,
  ip_hash text not null,
  email_hash text not null,
  created_at timestamptz not null default now()
);
create index if not exists web_link_requests_time on public.web_link_requests (created_at);
alter table public.web_link_requests enable row level security;
revoke all on public.web_link_requests from anon, authenticated;
