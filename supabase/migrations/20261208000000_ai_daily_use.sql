-- =============================================================================
-- Simple per-user daily caps for small AI helpers (e.g. profile-facts).
-- Server-only: RLS on, no policies; the RPC is for the service role.
-- =============================================================================

create table if not exists public.ai_daily_use (
  user_id uuid not null references auth.users (id) on delete cascade,
  day     date not null default (now() at time zone 'utc')::date,
  kind    text not null check (length(kind) between 1 and 40),
  n       integer not null default 0,
  primary key (user_id, day, kind)
);

alter table public.ai_daily_use enable row level security;
revoke all on public.ai_daily_use from anon, authenticated;

create or replace function public.try_use_daily(p_user uuid, p_kind text, p_cap integer)
returns boolean
language plpgsql
security definer
set search_path = public
as $$
declare
  v_n integer;
begin
  insert into public.ai_daily_use as u (user_id, kind, n)
  values (p_user, p_kind, 1)
  on conflict (user_id, day, kind) do update set n = u.n + 1
  where u.n < p_cap
  returning u.n into v_n;
  return v_n is not null;
end;
$$;

revoke all on function public.try_use_daily(uuid, text, integer) from public, anon, authenticated;
grant execute on function public.try_use_daily(uuid, text, integer) to service_role;
