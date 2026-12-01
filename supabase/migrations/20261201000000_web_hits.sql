-- Where visitors of minutama.com come from: daily counters only. No IP address,
-- no visitor id, no cookies. Written by the `web-hit` Edge Function.
create table if not exists public.web_hits (
  day date not null default (now() at time zone 'Europe/Berlin')::date,
  source text not null,
  event text not null,
  device text not null,
  n integer not null default 0,
  primary key (day, source, event, device)
);
alter table public.web_hits enable row level security;
revoke all on public.web_hits from anon, authenticated;

create or replace function public.add_web_hit(p_source text, p_event text, p_device text)
returns void language sql security definer set search_path = public as $$
  insert into public.web_hits (source, event, device, n) values (p_source, p_event, p_device, 1)
  on conflict (day, source, event, device) do update set n = public.web_hits.n + 1;
$$;
revoke all on function public.add_web_hit(text, text, text) from public, anon, authenticated;
grant execute on function public.add_web_hit(text, text, text) to service_role;
