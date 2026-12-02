-- Visitors of minutama.com by source, last 14 days (Supabase → SQL editor).
select source,
  sum(n) filter (where event = 'visit')                         as visits,
  sum(n) filter (where event = 'visit' and device = 'phone')    as from_phone,
  sum(n) filter (where event = 'pricing')                       as saw_pricing,
  sum(n) filter (where event = 'try_call')                      as opened_try_call,
  sum(n) filter (where event = 'send_link')                     as asked_link_by_email,
  sum(n) filter (where event = 'download')                      as downloads
from public.web_hits
where day > (now() at time zone 'Europe/Berlin')::date - 14
group by 1 order by 2 desc nulls last;

-- Day by day.
select day, source, event, device, n from public.web_hits order by day desc, n desc limit 200;
