-- What happens between "Download" on the site and the first sign-in in the app:
-- daily counters only. No IP address, no install id, no email. Each event is
-- sent at most once per installation (the app remembers what it already sent).
-- Written by the `app-hit` Edge Function.
create table if not exists public.app_hits (
  day date not null default (now() at time zone 'Europe/Berlin')::date,
  event text not null,
  country text not null,
  version text not null,
  n integer not null default 0,
  primary key (day, event, country, version)
);
alter table public.app_hits enable row level security;
revoke all on public.app_hits from anon, authenticated;

create or replace function public.add_app_hit(p_event text, p_country text, p_version text)
returns void language sql security definer set search_path = public as $$
  insert into public.app_hits (event, country, version, n) values (p_event, p_country, p_version, 1)
  on conflict (day, event, country, version) do update set n = public.app_hits.n + 1;
$$;
revoke all on function public.add_app_hit(text, text, text) from public, anon, authenticated;
grant execute on function public.add_app_hit(text, text, text) to service_role;
