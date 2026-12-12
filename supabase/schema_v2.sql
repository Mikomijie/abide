-- Abide v2: teaching, lessons, questions, practice and check ins
-- Run once in the Supaabase SQL editor, after schema.sql.
-- It all runs in one transaction: if any line fails, nothing is changed.
-- ============================================================
begin;

-- Profiles: an optional WhatsApp number and a reading language
-- ============================================================
alter table public.profiles
  add column phone text check (phone ~ '^\+[1-9][0-9]{7,14}$'),
  add column language text not null default 'en' check (language in ('en', 'pidgin', 'yo'));
-- The existing "Update own profile" policy limits this to the owner's row.
grant update (phone, language) on public.profiles to authenticated;

-- Tables
-- ============================================================
create table public.materials (
  id uuid primary key default gen_random_uuid(),
  class_id uuid not null references public.classes (id) on delete cascade,
  kind text not null check (kind in ('text', 'pdf', 'image', 'video_link', 'live_link')),
  title text not null check (char_length(trim(title)) between 1 and 160),
  body_text text check (char_length(body_text) <= 60000),
  -- Web addresses only, so a link can never run script.
  url text check (char_length(url) <= 2000 and url ~* '^https?://'),
  created_by uuid not null default auth.uid() references public.profiles (id) on delete cascade,
  created_at timestamptz not null default now(),
  unique (id, class_id),
  check (case when kind in ('video_link', 'live_link') then url is not null
              else char_length(trim(coalesce(body_text, ''))) > 0 end)
);
create index materials_class_idx on public.materials (class_id, created_at desc);

create table public.lessons (
  id uuid primary key default gen_random_uuid(),
  class_id uuid not null references public.classes (id) on delete cascade,
  material_id uuid,
  title text not null check (char_length(trim(title)) between 1 and 160),
  position int not null default 1 check (position > 0),
  status text not null default 'draft' check (status in ('draft', 'published')),
  summary text not null default '' check (char_length(summary) <= 1000),
  layers jsonb not null default '{}' check (jsonb_typeof(layers) = 'object' and octet_length(layers::text) <= 30000),
  verses jsonb not null default '[]' check (jsonb_typeof(verses) = 'array' and octet_length(verses::text) <= 10000),
  translations jsonb not null default '{}' check (jsonb_typeof(translations) = 'object' and octet_length(translations::text) <= 60000),
  published_at timestamptz,
  created_at timestamptz not null default now(),
  unique (id, class_id),
  -- A lesson and its material always belong to the same class.
  foreign key (material_id, class_id) references public.materials (id, class_id) on delete set null (material_id)
);
create index lessons_class_idx on public.lessons (class_id, position);
create index lessons_material_idx on public.lessons (material_id);

create table public.lesson_progress (
  id uuid primary key default gen_random_uuid(),
  lesson_id uuid not null,
  student_id uuid not null default auth.uid() references public.profiles (id) on delete cascade,
  class_id uuid not null,
  opened_at timestamptz not null default now(),
  tried_at timestamptz,
  lived_at timestamptz,
  quiz_score int check (quiz_score between 0 and 4),
  completed_at timestamptz,
  unique (lesson_id, student_id),
  foreign key (lesson_id, class_id) references public.lessons (id, class_id) on delete cascade
);
create index lesson_progress_class_idx on public.lesson_progress (class_id, student_id);

-- What a student writes in "try it" and "live it". Only they can ever read it.
create table public.lesson_answers (
  lesson_id uuid not null references public.lessons (id) on delete cascade,
  student_id uuid not null default auth.uid() references public.profiles (id) on delete cascade,
  try_answer text check (char_length(try_answer) <= 4000),
  reflection text check (char_length(reflection) <= 4000),
  updated_at timestamptz not null default now(),
  primary key (lesson_id, student_id)
);

create table public.quiz_questions (
  id uuid primary key default gen_random_uuid(),
  lesson_id uuid not null references public.lessons (id) on delete cascade,
  position int not null default 1,
  prompt text not null check (char_length(prompt) between 1 and 500),
  options jsonb not null check (case when jsonb_typeof(options) = 'array' then jsonb_array_length(options) = 4 else false end),
  correct_index int not null check (correct_index between 0 and 3),
  explanation text not null default '' check (char_length(explanation) <= 600)
);
create index quiz_questions_lesson_idx on public.quiz_questions (lesson_id, position);

create table public.flashcards (
  id uuid primary key default gen_random_uuid(),
  lesson_id uuid not null references public.lessons (id) on delete cascade,
  position int not null default 1,
  front text not null check (char_length(front) between 1 and 300),
  back text not null check (char_length(back) between 1 and 600),
  kind text not null check (kind in ('verse', 'idea'))
);
create index flashcards_lesson_idx on public.flashcards (lesson_id, position);

create table public.card_reviews (
  id uuid primary key default gen_random_uuid(),
  card_id uuid not null references public.flashcards (id) on delete cascade,
  student_id uuid not null default auth.uid() references public.profiles (id) on delete cascade,
  box int not null default 1 check (box between 1 and 5),
  due_at timestamptz not null default now(),
  last_reviewed_at timestamptz,
  unique (card_id, student_id)
);
create index card_reviews_due_idx on public.card_reviews (student_id, due_at);

create table public.question_log (
  id uuid primary key default gen_random_uuid(),
  class_id uuid not null references public.classes (id) on delete cascade,
  lesson_id uuid,
  student_id uuid not null default auth.uid() references public.profiles (id) on delete cascade,
  question text not null check (char_length(trim(question)) between 1 and 600),
  answer text not null check (char_length(answer) between 1 and 4000),
  cited_lesson_ids uuid[] not null default '{}',
  refused boolean not null default false,
  needs_care boolean not null default false,
  sent_at timestamptz,
  reply text check (char_length(trim(reply)) between 1 and 4000),
  replied_at timestamptz,
  created_at timestamptz not null default now(),
  -- The guardrail, enforced here too: an answer without a source cannot be saved.
  check (refused or cardinality(cited_lesson_ids) > 0),
  foreign key (lesson_id, class_id) references public.lessons (id, class_id) on delete set null (lesson_id)
);
create index question_log_class_idx on public.question_log (class_id, created_at desc);
create index question_log_student_idx on public.question_log (student_id, class_id, created_at desc);

create table public.activity (
  id bigint generated always as identity primary key,
  class_id uuid not null references public.classes (id) on delete cascade,
  student_id uuid not null default auth.uid() references public.profiles (id) on delete cascade,
  type text not null check (type in ('open', 'answer', 'quiz', 'review', 'question')),
  created_at timestamptz not null default now()
);
create index activity_class_idx on public.activity (class_id, student_id, created_at desc);

create table public.nudges (
  id uuid primary key default gen_random_uuid(),
  class_id uuid not null,
  student_id uuid not null,
  created_by uuid not null default auth.uid() references public.profiles (id) on delete cascade,
  channel text not null check (channel in ('whatsapp', 'copy')),
  created_at timestamptz not null default now(),
  foreign key (class_id, student_id) references public.class_members (class_id, student_id) on delete cascade
);
create index nudges_class_idx on public.nudges (class_id, student_id, created_at desc);

-- "Mark as checked in", with a note only the facilitator sees.
create table public.check_ins (
  id uuid primary key default gen_random_uuid(),
  class_id uuid not null,
  student_id uuid not null,
  created_by uuid not null default auth.uid() references public.profiles (id) on delete cascade,
  note text not null default '' check (char_length(note) <= 2000),
  created_at timestamptz not null default now(),
  foreign key (class_id, student_id) references public.class_members (class_id, student_id) on delete cascade
);
create index check_ins_class_idx on public.check_ins (class_id, student_id, created_at desc);

-- AI calls per person per minute. Nobody can read or write it directly.
create table public.ai_usage (
  user_id uuid not null references public.profiles (id) on delete cascade,
  kind text not null,
  minute timestamptz not null,
  calls int not null default 1,
  primary key (user_id, kind, minute)
);

-- Helpers for the policies
-- ============================================================
create or replace function public.owns_lesson(p_lesson_id uuid)
returns boolean language sql stable security definer set search_path = '' as $$
  select exists (
    select 1 from public.lessons l join public.classes c on c.id = l.class_id
    where l.id = p_lesson_id and c.owner = auth.uid()
  );
$$;

-- True when the lesson is published and the person has joined its class.
create or replace function public.can_learn(p_lesson_id uuid)
returns boolean language sql stable security definer set search_path = '' as $$
  select exists (
    select 1 from public.lessons l
    join public.class_members m on m.class_id = l.class_id
    where l.id = p_lesson_id and l.status = 'published' and m.student_id = auth.uid()
  );
$$;

-- Triggers
-- ============================================================
create or replace function public.stamp_published()
returns trigger language plpgsql set search_path = '' as $$
begin
  if new.status = 'published' then
    new.published_at := coalesce(new.published_at, now());
  else
    new.published_at := null;
  end if;
  return new;
end $$;
create trigger lessons_stamp_published before insert or update on public.lessons
  for each row execute function public.stamp_published();

-- A lesson is complete when it was opened, the try it box was used and the quiz
-- was done. Trying the quiz again can only raise the score.
create or replace function public.settle_progress()
returns trigger language plpgsql set search_path = '' as $$
begin
  if tg_op = 'UPDATE' then
    new.opened_at := old.opened_at;
    new.tried_at := coalesce(old.tried_at, new.tried_at);
    new.lived_at := coalesce(old.lived_at, new.lived_at);
    new.quiz_score := greatest(old.quiz_score, new.quiz_score);
    new.completed_at := coalesce(old.completed_at, new.completed_at);
  end if;
  if new.tried_at is not null and new.quiz_score is not null then
    new.completed_at := coalesce(new.completed_at, now());
  else
    new.completed_at := null;
  end if;
  return new;
end $$;
create trigger lesson_progress_settle before insert or update on public.lesson_progress
  for each row execute function public.settle_progress();

-- Every cited lesson must be a published lesson of the same class.
create or replace function public.check_citations()
returns trigger language plpgsql set search_path = '' as $$
begin
  if exists (
    select 1 from unnest(new.cited_lesson_ids) as cited (id)
    where not exists (
      select 1 from public.lessons l
      where l.id = cited.id and l.class_id = new.class_id and l.status = 'published'
    )
  ) then
    raise exception 'A cited lesson is not a published lesson of this class' using errcode = '23514';
  end if;
  return new;
end $$;
create trigger question_log_citations before insert on public.question_log
  for each row execute function public.check_citations();

-- Actions
-- ============================================================

-- Saves a whole generated lesson as a draft, or nothing at all.
create or replace function public.save_lesson_draft(p_class_id uuid, p_material_id uuid, p_lesson jsonb)
returns uuid language plpgsql security invoker set search_path = '' as $$
declare
  v_id uuid;
begin
  insert into public.lessons (class_id, material_id, title, position, summary, layers, verses, translations)
  values (
    p_class_id, p_material_id, p_lesson ->> 'title',
    (select coalesce(max(l.position), 0) + 1 from public.lessons l where l.class_id = p_class_id),
    coalesce(p_lesson ->> 'summary', ''),
    p_lesson -> 'layers', coalesce(p_lesson -> 'verses', '[]'), coalesce(p_lesson -> 'translations', '{}')
  )
  returning id into v_id;

  insert into public.quiz_questions (lesson_id, position, prompt, options, correct_index, explanation)
  select v_id, q.n, q.item ->> 'prompt', q.item -> 'options', (q.item ->> 'correct_index')::int, coalesce(q.item ->> 'explanation', '')
  from jsonb_array_elements(coalesce(p_lesson -> 'quiz', '[]')) with ordinality as q (item, n);

  insert into public.flashcards (lesson_id, position, front, back, kind)
  select v_id, f.n, f.item ->> 'front', f.item ->> 'back', f.item ->> 'kind'
  from jsonb_array_elements(coalesce(p_lesson -> 'flashcards', '[]')) with ordinality as f (item, n);

  return v_id;
end $$;

-- Recordings and live links for a class, without the facilitator's pasted notes.
create or replace function public.class_links(p_class_id uuid)
returns table (id uuid, kind text, title text, url text, created_at timestamptz)
language sql stable security definer set search_path = '' as $$
  select m.id, m.kind, m.title, m.url, m.created_at from public.materials m
  where m.class_id = p_class_id and m.kind in ('video_link', 'live_link')
    and (public.in_class(p_class_id) or public.owns_class(p_class_id))
  order by m.created_at desc;
$$;

-- "Send this to my facilitator"
create or replace function public.send_question(p_question_id uuid)
returns void language plpgsql security definer set search_path = '' as $$
begin
  update public.question_log set sent_at = coalesce(sent_at, now())
  where id = p_question_id and student_id = auth.uid();
  if not found then
    raise exception 'Question not found' using errcode = 'P0002';
  end if;
end $$;

create or replace function public.reply_to_question(p_question_id uuid, p_reply text)
returns void language plpgsql security definer set search_path = '' as $$
begin
  update public.question_log set reply = trim(p_reply), replied_at = now()
  where id = p_question_id and public.owns_class(class_id) and (sent_at is not null or needs_care);
  if not found then
    raise exception 'Question not found' using errcode = 'P0002';
  end if;
end $$;

-- One row per student for the check in list, in a single light request.
-- A personal flag stays open until it is replied to or the student is checked in on.
create or replace function public.class_care(p_class_id uuid)
returns table (
  student_id uuid, full_name text, phone text, language text, joined_at timestamptz,
  last_active_at timestamptz, lessons_done int, lessons_published int,
  needs_care_at timestamptz, last_nudge_at timestamptz, last_check_in_at timestamptz
)
language sql stable security invoker set search_path = '' as $$
  select m.student_id, p.full_name, p.phone, p.language, m.joined_at,
    (select max(a.created_at) from public.activity a
      where a.class_id = m.class_id and a.student_id = m.student_id),
    (select count(*)::int from public.lesson_progress g join public.lessons l on l.id = g.lesson_id
      where g.class_id = m.class_id and g.student_id = m.student_id
        and g.completed_at is not null and l.status = 'published'),
    (select count(*)::int from public.lessons l where l.class_id = m.class_id and l.status = 'published'),
    (select max(q.created_at) from public.question_log q
      where q.class_id = m.class_id and q.student_id = m.student_id and q.needs_care and q.replied_at is null
        and q.created_at > coalesce(c.last_at, '-infinity')),
    (select max(n.created_at) from public.nudges n
      where n.class_id = m.class_id and n.student_id = m.student_id),
    c.last_at
  from public.class_members m
  join public.profiles p on p.id = m.student_id
  left join lateral (
    select max(k.created_at) as last_at from public.check_ins k
    where k.class_id = m.class_id and k.student_id = m.student_id
  ) c on true
  where m.class_id = p_class_id and public.owns_class(p_class_id);
$$;

-- Activity per week for the last 8 weeks, oldest first, for the sparkline.
create or replace function public.class_weeks(p_class_id uuid)
returns table (week_start date, total int)
language sql stable security invoker set search_path = '' as $$
  select w.start::date, (
    select count(*)::int from public.activity a
    where a.class_id = p_class_id and a.created_at >= w.start and a.created_at < w.start + interval '7 days')
  from generate_series(date_trunc('week', now()) - interval '7 weeks', date_trunc('week', now()), interval '1 week') as w (start)
  where public.owns_class(p_class_id)
  order by 1;
$$;

-- Rate limit for the AI routes. Counts the call and says whether it may go ahead.
-- The limits live here so a caller cannot choose their own.
create or replace function public.use_ai(p_kind text)
returns boolean language plpgsql volatile security definer set search_path = '' as $$
declare
  v_user uuid := auth.uid();
  v_minute_limit int;
  v_day_limit int;
  v_minute int;
  v_day int;
begin
  if v_user is null then return false; end if;
  case p_kind
    when 'ask' then v_minute_limit := 12; v_day_limit := 200;
    when 'lesson' then v_minute_limit := 4; v_day_limit := 40;
    when 'ocr' then v_minute_limit := 6; v_day_limit := 60;
    else return false;
  end case;
  if p_kind in ('lesson', 'ocr') and not public.is_facilitator() then return false; end if;

  delete from public.ai_usage where user_id = v_user and minute < now() - interval '1 day';
  insert into public.ai_usage as u (user_id, kind, minute)
  values (v_user, p_kind, date_trunc('minute', now()))
  on conflict (user_id, kind, minute) do update set calls = u.calls + 1
  returning u.calls into v_minute;
  select sum(calls) into v_day from public.ai_usage where user_id = v_user and kind = p_kind;
  return v_minute <= v_minute_limit and v_day <= v_day_limit;
end $$;

-- Row Level Security
-- ============================================================
alter table public.materials enable row level security;
alter table public.lessons enable row level security;
alter table public.lesson_progress enable row level security;
alter table public.lesson_answers enable row level security;
alter table public.quiz_questions enable row level security;
alter table public.flashcards enable row level security;
alter table public.card_reviews enable row level security;
alter table public.question_log enable row level security;
alter table public.activity enable row level security;
alter table public.nudges enable row level security;
alter table public.check_ins enable row level security;
alter table public.ai_usage enable row level security;

-- Start from no access, then grant only what each screen needs.
revoke all on
  public.materials, public.lessons, public.lesson_progress, public.lesson_answers, public.quiz_questions,
  public.flashcards, public.card_reviews, public.question_log, public.activity, public.nudges,
  public.check_ins, public.ai_usage
  from anon, authenticated;

grant select, insert, update, delete on
  public.materials, public.lessons, public.quiz_questions, public.flashcards to authenticated;
grant select, insert, update on public.lesson_progress, public.lesson_answers, public.card_reviews to authenticated;
grant select on public.question_log, public.activity, public.nudges, public.check_ins to authenticated;
-- Dates, authors and replies are set by the database, never by the caller.
grant insert (class_id, lesson_id, question, answer, cited_lesson_ids, refused, needs_care) on public.question_log to authenticated;
grant insert (class_id, type) on public.activity to authenticated;
grant insert (class_id, student_id, channel) on public.nudges to authenticated;
grant insert (class_id, student_id, note) on public.check_ins to authenticated;

-- materials
create policy "Facilitators manage materials" on public.materials
  for all to authenticated
  using (public.owns_class(class_id))
  with check (public.owns_class(class_id) and created_by = (select auth.uid()));
create policy "Students read the teaching behind published lessons" on public.materials
  for select to authenticated
  using (public.in_class(class_id) and exists (
    select 1 from public.lessons l where l.material_id = materials.id and l.status = 'published'));

-- lessons
create policy "Facilitators manage lessons" on public.lessons
  for all to authenticated using (public.owns_class(class_id)) with check (public.owns_class(class_id));
create policy "Students read published lessons" on public.lessons
  for select to authenticated using (status = 'published' and public.in_class(class_id));

-- quiz_questions and flashcards
create policy "Facilitators manage quiz questions" on public.quiz_questions
  for all to authenticated using (public.owns_lesson(lesson_id)) with check (public.owns_lesson(lesson_id));
create policy "Students read published quiz questions" on public.quiz_questions
  for select to authenticated using (public.can_learn(lesson_id));
create policy "Facilitators manage flashcards" on public.flashcards
  for all to authenticated using (public.owns_lesson(lesson_id)) with check (public.owns_lesson(lesson_id));
create policy "Students read published flashcards" on public.flashcards
  for select to authenticated using (public.can_learn(lesson_id));

-- lesson_progress
create policy "Students read own progress" on public.lesson_progress
  for select to authenticated using (student_id = (select auth.uid()));
create policy "Facilitators read class progress" on public.lesson_progress
  for select to authenticated using (public.owns_class(class_id));
create policy "Students start own progress" on public.lesson_progress
  for insert to authenticated with check (student_id = (select auth.uid()) and public.can_learn(lesson_id));
create policy "Students update own progress" on public.lesson_progress
  for update to authenticated
  using (student_id = (select auth.uid()))
  with check (student_id = (select auth.uid()) and public.can_learn(lesson_id));

-- lesson_answers: private to the student, on purpose
create policy "Students read own answers" on public.lesson_answers
  for select to authenticated using (student_id = (select auth.uid()));
create policy "Students write own answers" on public.lesson_answers
  for insert to authenticated with check (student_id = (select auth.uid()) and public.can_learn(lesson_id));
create policy "Students update own answers" on public.lesson_answers
  for update to authenticated
  using (student_id = (select auth.uid()))
  with check (student_id = (select auth.uid()) and public.can_learn(lesson_id));

-- card_reviews
create policy "Students read own reviews" on public.card_reviews
  for select to authenticated using (student_id = (select auth.uid()));
create policy "Facilitators read class reviews" on public.card_reviews
  for select to authenticated using (exists (
    select 1 from public.flashcards f where f.id = card_id and public.owns_lesson(f.lesson_id)));
create policy "Students start own reviews" on public.card_reviews
  for insert to authenticated with check (student_id = (select auth.uid()) and exists (
    select 1 from public.flashcards f where f.id = card_id and public.can_learn(f.lesson_id)));
create policy "Students update own reviews" on public.card_reviews
  for update to authenticated
  using (student_id = (select auth.uid()))
  with check (student_id = (select auth.uid()) and exists (
    select 1 from public.flashcards f where f.id = card_id and public.can_learn(f.lesson_id)));

-- question_log: facilitators see what a student sent them, and anything flagged
-- for personal care. Other questions stay private to the student.
create policy "Students read own questions" on public.question_log
  for select to authenticated using (student_id = (select auth.uid()));
create policy "Facilitators read sent and flagged questions" on public.question_log
  for select to authenticated using (public.owns_class(class_id) and (sent_at is not null or needs_care));
create policy "Students log own questions" on public.question_log
  for insert to authenticated with check (student_id = (select auth.uid()) and public.in_class(class_id));

-- activity
create policy "Students read own activity" on public.activity
  for select to authenticated using (student_id = (select auth.uid()));
create policy "Facilitators read class activity" on public.activity
  for select to authenticated using (public.owns_class(class_id));
create policy "Students add own activity" on public.activity
  for insert to authenticated with check (student_id = (select auth.uid()) and public.in_class(class_id));

-- nudges and check_ins: facilitators only
create policy "Facilitators read nudges" on public.nudges
  for select to authenticated using (public.owns_class(class_id));
create policy "Facilitators log nudges" on public.nudges
  for insert to authenticated with check (public.owns_class(class_id) and created_by = (select auth.uid()));
create policy "Facilitators read check ins" on public.check_ins
  for select to authenticated using (public.owns_class(class_id));
create policy "Facilitators log check ins" on public.check_ins
  for insert to authenticated with check (public.owns_class(class_id) and created_by = (select auth.uid()));

-- ai_usage has no policies and no grants: only use_ai() touches it.

-- Function permissions: signed-in users only.
revoke execute on function
  public.owns_lesson(uuid), public.can_learn(uuid), public.save_lesson_draft(uuid, uuid, jsonb),
  public.class_links(uuid), public.send_question(uuid), public.reply_to_question(uuid, text),
  public.class_care(uuid), public.class_weeks(uuid), public.use_ai(text)
  from public, anon;
grant execute on function
  public.owns_lesson(uuid), public.can_learn(uuid), public.save_lesson_draft(uuid, uuid, jsonb),
  public.class_links(uuid), public.send_question(uuid), public.reply_to_question(uuid, text),
  public.class_care(uuid), public.class_weeks(uuid), public.use_ai(text)
  to authenticated;
revoke execute on function public.stamp_published(), public.settle_progress(), public.check_citations()
  from public, anon, authenticated;

commit;
