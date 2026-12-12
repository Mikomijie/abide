-- Abide v3: the shared daily AI limit and the leader's counter
-- Run once in the Supabase SQL editor, after schema_v2.sql. Safe to run again.
-- ============================================================
begin;

-- OpenRouter's free models allow about 50 requests a day for the whole project,
-- counted from midnight UTC. Change the 50 in both functions if the plan changes.
create or replace function public.use_ai(p_kind text)
returns boolean language plpgsql volatile security definer set search_path = '' as $$
declare
  v_user uuid := auth.uid();
  v_today timestamptz := date_trunc('day', now() at time zone 'utc') at time zone 'utc';
  v_minute_limit int;
  v_day_limit int;
  v_minute int;
  v_day int;
begin
  if v_user is null then return false; end if;
  case p_kind
    when 'ask' then v_minute_limit := 12; v_day_limit := 30;
    when 'lesson' then v_minute_limit := 9; v_day_limit := 40;
    when 'ocr' then v_minute_limit := 6; v_day_limit := 30;
    else return false;
  end case;
  if p_kind in ('lesson', 'ocr') and not public.is_facilitator() then return false; end if;

  -- Stop before counting when the whole project has used its day.
  if (select coalesce(sum(calls), 0) from public.ai_usage where minute >= v_today) >= 50 then
    return false;
  end if;

  delete from public.ai_usage where user_id = v_user and minute < v_today;
  insert into public.ai_usage as u (user_id, kind, minute)
  values (v_user, p_kind, date_trunc('minute', now()))
  on conflict (user_id, kind, minute) do update set calls = u.calls + 1
  returning u.calls into v_minute;
  select sum(calls) into v_day from public.ai_usage where user_id = v_user and kind = p_kind and minute >= v_today;
  return v_minute <= v_minute_limit and v_day <= v_day_limit;
end $$;

-- How many AI requests the project has used today. Class leaders only.
create or replace function public.ai_used_today()
returns int language sql stable security definer set search_path = '' as $$
  select case when public.is_facilitator() then (
    select least(coalesce(sum(calls), 0), 50)::int from public.ai_usage
    where minute >= date_trunc('day', now() at time zone 'utc') at time zone 'utc'
  ) end;
$$;

revoke execute on function public.use_ai(text), public.ai_used_today() from public, anon;
grant execute on function public.use_ai(text), public.ai_used_today() to authenticated;

commit;
