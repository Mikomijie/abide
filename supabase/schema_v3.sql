-- Abide v3: the shared daily AI limit, the leader's counter, saved answers and longer quizzes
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

-- Quizzes can have up to 10 questions.
alter table public.lesson_progress drop constraint if exists lesson_progress_quiz_score_check;
alter table public.lesson_progress add constraint lesson_progress_quiz_score_check check (quiz_score between 0 and 10);

-- Saved answers, so a repeated question costs no AI request.
-- "shared" marks an answer the whole class may reuse. Only the SQL editor can
-- set it: students can write their own rows in question_log, so sharing every
-- row would let one student plant an answer for everybody.
alter table public.question_log add column if not exists shared boolean not null default false;
create index if not exists question_log_shared_idx on public.question_log (class_id) where shared;

create or replace function public.normalize_question(p_question text)
returns text language sql immutable set search_path = '' as $$
  select trim(regexp_replace(lower(translate(coalesce(p_question, ''), '’''', '')), '[^[:alnum:]]+', ' ', 'g'));
$$;

create or replace function public.saved_answer(p_class_id uuid, p_question text)
returns table (answer text, cited_lesson_ids uuid[], refused boolean, needs_care boolean)
language sql stable security definer set search_path = '' as $$
  select q.answer, q.cited_lesson_ids, q.refused, q.needs_care
  from public.question_log q
  where q.class_id = p_class_id
    and public.in_class(p_class_id)
    and (q.shared or q.student_id = auth.uid())
    and public.normalize_question(q.question) = public.normalize_question(p_question)
    -- A lesson that was taken back to draft can no longer be a source.
    and not exists (
      select 1 from unnest(q.cited_lesson_ids) as cited (id)
      where not exists (select 1 from public.lessons l where l.id = cited.id and l.status = 'published')
    )
  order by q.shared desc, q.created_at desc
  limit 1;
$$;

revoke execute on function public.use_ai(text), public.ai_used_today(), public.normalize_question(text), public.saved_answer(uuid, text)
  from public, anon;
grant execute on function public.use_ai(text), public.ai_used_today(), public.normalize_question(text), public.saved_answer(uuid, text)
  to authenticated;

commit;
