-- 7 days of Pro for every new account, no card. The plan itself is 'pro', so
-- every app version and server function treats the user as Pro; an hourly job
-- moves them back to the free plan unless they bought a plan meanwhile.
alter table public.profiles add column if not exists pro_trial_until timestamptz;

create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.profiles (id, email, plan, pro_trial_until)
  values (new.id, new.email, 'pro', now() + interval '7 days')
  on conflict (id) do nothing;
  return new;
end;
$$;

-- Clients may not change the trial end.
create or replace function public.protect_profile_billing_fields()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  -- Stripe webhook and server functions use the service role.
  if coalesce(auth.role(), '') = 'service_role' then
    return new;
  end if;

  -- Users may only switch between the free plans themselves.
  if new.plan is distinct from old.plan
     and new.plan not in ('trial', 'byok') then
    raise exception 'plan % can only be set by billing', new.plan
      using errcode = '42501';
  end if;

  if new.id                     is distinct from old.id
  or new.stripe_customer_id     is distinct from old.stripe_customer_id
  or new.stripe_subscription_id is distinct from old.stripe_subscription_id
  or new.subscription_status    is distinct from old.subscription_status
  or new.current_period_end     is distinct from old.current_period_end
  or new.pro_trial_until        is distinct from old.pro_trial_until then
    raise exception 'billing fields are read-only' using errcode = '42501';
  end if;

  -- Usage counters may never be lowered by the client.
  if new.meetings_this_month < old.meetings_this_month then
    raise exception 'usage counters are read-only' using errcode = '42501';
  end if;

  return new;
end;
$$;

-- End of the trial: back to Free, unless a paid plan was bought.
create or replace function public.end_pro_trials()
returns integer
language sql
security definer
set search_path = public
as $$
  with done as (
    update public.profiles
       set plan = case when plan = 'pro' and stripe_subscription_id is null then 'trial' else plan end,
           pro_trial_until = null,
           updated_at = now()
     where pro_trial_until is not null and pro_trial_until < now()
    returning 1
  )
  select count(*)::integer from done;
$$;
revoke all on function public.end_pro_trials() from public, anon, authenticated;

create extension if not exists pg_cron;
select cron.unschedule('end-pro-trials') where exists (select 1 from cron.job where jobname = 'end-pro-trials');
select cron.schedule('end-pro-trials', '7 * * * *', 'select public.end_pro_trials()');
