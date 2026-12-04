-- The billing guard is meant for requests of signed-in users (role
-- authenticated / anon). Server jobs such as end_pro_trials() run as the
-- database owner and must be able to end a trial.
create or replace function public.protect_profile_billing_fields()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  -- Stripe webhook and server functions use the service role; database jobs
  -- run as the owner. Only users' own requests are checked.
  if coalesce(auth.role(), '') = 'service_role'
     or session_user not in ('authenticated', 'anon', 'authenticator') then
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
