-- Abide v3: the shared daily AI limit, the leader's counter, video sessions, saved answers and longer quizzes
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

-- Video sessions: a recording or a live class, with the notes Abide answers from.
create table if not exists public.sessions (
  id uuid primary key default gen_random_uuid(),
  class_id uuid not null references public.classes (id) on delete cascade,
  lesson_id uuid,
  title text not null check (char_length(title) between 1 and 160),
  kind text not null default 'recording' check (kind in ('live', 'recording')),
  -- Only YouTube, Facebook and Zoom. Empty means the link is still coming.
  video_url text check (
    video_url is null or (
      char_length(video_url) <= 500
      and video_url ~ '^https://(((www|m)\.)?youtube\.com|youtu\.be|((www|web|m)\.)?facebook\.com|fb\.watch|([a-z0-9-]+\.)?zoom\.us)/'
    )
  ),
  notes_text text not null default '' check (char_length(notes_text) <= 30000),
  is_active boolean not null default false,
  starts_at timestamptz,
  created_by uuid default auth.uid() references public.profiles (id) on delete set null,
  created_at timestamptz not null default now(),
  unique (id, class_id),
  foreign key (lesson_id, class_id) references public.lessons (id, class_id) on delete set null (lesson_id)
);
create index if not exists sessions_class_idx on public.sessions (class_id, created_at desc);
alter table public.sessions enable row level security;
revoke all on public.sessions from anon, authenticated;
grant select, delete on public.sessions to authenticated;
grant insert (class_id, lesson_id, title, kind, video_url, notes_text, is_active, starts_at) on public.sessions to authenticated;
grant update (lesson_id, title, kind, video_url, notes_text, is_active, starts_at) on public.sessions to authenticated;

drop policy if exists "Leaders manage sessions of their classes" on public.sessions;
create policy "Leaders manage sessions of their classes" on public.sessions
  for all to authenticated using (public.owns_class(class_id)) with check (public.owns_class(class_id));
drop policy if exists "Students read active sessions of their classes" on public.sessions;
create policy "Students read active sessions of their classes" on public.sessions
  for select to authenticated using (is_active and public.in_class(class_id));

-- A question asked on a session screen. Its source is the session, not a lesson.
alter table public.question_log add column if not exists session_id uuid;
alter table public.question_log drop constraint if exists question_log_session_fkey;
alter table public.question_log add constraint question_log_session_fkey
  foreign key (session_id, class_id) references public.sessions (id, class_id) on delete cascade;
alter table public.question_log drop constraint if exists question_log_check;
alter table public.question_log add constraint question_log_check
  check (refused or cardinality(cited_lesson_ids) > 0 or session_id is not null);
grant insert (session_id) on public.question_log to authenticated;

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
    and q.session_id is null
    and public.normalize_question(q.question) = public.normalize_question(p_question)
    -- A lesson that was taken back to draft can no longer be a source.
    and not exists (
      select 1 from unnest(q.cited_lesson_ids) as cited (id)
      where not exists (select 1 from public.lessons l where l.id = cited.id and l.status = 'published')
    )
  order by q.shared desc, q.created_at desc
  limit 1;
$$;

-- The same, for a session. The students policy already limits which sessions they can see.
create or replace function public.saved_session_answer(p_session_id uuid, p_question text)
returns table (answer text, refused boolean, needs_care boolean)
language sql stable security definer set search_path = '' as $$
  select q.answer, q.refused, q.needs_care
  from public.question_log q
  join public.sessions s on s.id = q.session_id and s.is_active and public.in_class(s.class_id)
  where q.session_id = p_session_id
    and (q.shared or q.student_id = auth.uid())
    and public.normalize_question(q.question) = public.normalize_question(p_question)
  order by q.shared desc, q.created_at desc
  limit 1;
$$;

revoke execute on function public.use_ai(text), public.ai_used_today(), public.normalize_question(text), public.saved_answer(uuid, text), public.saved_session_answer(uuid, text)
  from public, anon;
grant execute on function public.use_ai(text), public.ai_used_today(), public.normalize_question(text), public.saved_answer(uuid, text), public.saved_session_answer(uuid, text)
  to authenticated;

commit;
