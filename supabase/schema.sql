-- Abide: profiles, classes and class codes
-- Run once in the Supabase SQL editor (Dashboard > SQL Editor > New query).
-- ============================================================

-- Join codes like ABZ-4KD. No 0/O, 1/I/L, so codes read cleanly aloud and on a small screen.
create or replace function public.generate_class_code()
returns text language plpgsql volatile security definer set search_path = '' as $$
declare
  alphabet constant text := 'ABCDEFGHJKMNPQRSTUVWXYZ23456789';
  candidate text;
begin
  loop
    candidate := '';
    for i in 1..6 loop
      candidate := candidate || substr(alphabet, 1 + floor(random() * length(alphabet))::int, 1);
      if i = 3 then candidate := candidate || '-'; end if;
    end loop;
    exit when not exists (select 1 from public.classes where code = candidate);
  end loop;
  return candidate;
end $$;

-- 'abz 4kd', 'ABZ4KD' and 'abz-4kd' all become 'ABZ-4KD'.
create or replace function public.normalize_class_code(p_code text)
returns text language sql immutable set search_path = '' as $$
  select case when length(c) = 6 then substr(c, 1, 3) || '-' || substr(c, 4, 3) else c end
  from (select upper(regexp_replace(coalesce(p_code, ''), '[^A-Za-z0-9]', '', 'g')) as c) s;
$$;

-- Tables
create table public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  role text not null check (role in ('facilitator', 'student')),
  full_name text not null check (char_length(full_name) between 1 and 120),
  created_at timestamptz not null default now()
);

create table public.classes (
  id uuid primary key default gen_random_uuid(),
  owner uuid not null default auth.uid() references public.profiles (id) on delete cascade,
  name text not null check (char_length(trim(name)) between 1 and 80),
  code text not null unique default public.generate_class_code(),
  created_at timestamptz not null default now()
);
create index classes_owner_idx on public.classes (owner);

create table public.class_members (
  class_id uuid not null references public.classes (id) on delete cascade,
  student_id uuid not null references public.profiles (id) on delete cascade,
  joined_at timestamptz not null default now(),
  primary key (class_id, student_id)
);
create index class_members_student_idx on public.class_members (student_id);

-- A profile is created for every new account, from the name and role given at sign up.
-- Works even when email confirmation is on and there is no session yet.
create or replace function public.handle_new_user()
returns trigger language plpgsql security definer set search_path = '' as $$
begin
  insert into public.profiles (id, role, full_name)
  values (
    new.id,
    case when new.raw_user_meta_data ->> 'role' = 'facilitator' then 'facilitator' else 'student' end,
    left(coalesce(nullif(trim(new.raw_user_meta_data ->> 'full_name'), ''), split_part(new.email, '@', 1)), 120)
  );
  return new;
end $$;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- Helpers for the policies. Security definer so policies on one table can
-- check another without recursive RLS.
create or replace function public.is_facilitator()
returns boolean language sql stable security definer set search_path = '' as $$
  select exists (select 1 from public.profiles where id = auth.uid() and role = 'facilitator');
$$;

create or replace function public.owns_class(p_class_id uuid)
returns boolean language sql stable security definer set search_path = '' as $$
  select exists (select 1 from public.classes where id = p_class_id and owner = auth.uid());
$$;

create or replace function public.in_class(p_class_id uuid)
returns boolean language sql stable security definer set search_path = '' as $$
  select exists (select 1 from public.class_members where class_id = p_class_id and student_id = auth.uid());
$$;

create or replace function public.teaches_student(p_student_id uuid)
returns boolean language sql stable security definer set search_path = '' as $$
  select exists (
    select 1 from public.class_members m
    join public.classes c on c.id = m.class_id
    where m.student_id = p_student_id and c.owner = auth.uid()
  );
$$;

-- Students join with a code. This is the only way into class_members, and it
-- reads exactly one class by its code, so nobody can browse other classes.
create or replace function public.join_class(p_code text)
returns table (id uuid, name text, code text)
language plpgsql security definer set search_path = '' as $$
#variable_conflict use_column
declare
  v_class public.classes;
begin
  if auth.uid() is null then
    raise exception 'Please sign in first' using errcode = '28000';
  end if;
  if not exists (select 1 from public.profiles p where p.id = auth.uid() and p.role = 'student') then
    raise exception 'Only students can join a class' using errcode = '42501';
  end if;
  select * into v_class from public.classes c where c.code = public.normalize_class_code(p_code);
  if not found then
    raise exception 'No class has that code' using errcode = 'P0002';
  end if;
  insert into public.class_members (class_id, student_id)
  values (v_class.id, auth.uid())
  on conflict do nothing;
  return query select v_class.id, v_class.name, v_class.code;
end $$;

-- Row Level Security
-- ============================================================
alter table public.profiles enable row level security;
alter table public.classes enable row level security;
alter table public.class_members enable row level security;

-- profiles
create policy "Read own profile" on public.profiles
  for select to authenticated using (id = (select auth.uid()));
create policy "Facilitators read their students" on public.profiles
  for select to authenticated using (public.teaches_student(id));
create policy "Update own profile" on public.profiles
  for update to authenticated
  using (id = (select auth.uid())) with check (id = (select auth.uid()));
-- Only the name can be edited: nobody can change their own role.
revoke update on public.profiles from anon, authenticated;
grant update (full_name) on public.profiles to authenticated;

-- classes
create policy "Facilitators read own classes" on public.classes
  for select to authenticated using (owner = (select auth.uid()));
create policy "Students read classes they joined" on public.classes
  for select to authenticated using (public.in_class(id));
create policy "Facilitators create classes" on public.classes
  for insert to authenticated
  with check (owner = (select auth.uid()) and public.is_facilitator());
create policy "Facilitators update own classes" on public.classes
  for update to authenticated
  using (owner = (select auth.uid())) with check (owner = (select auth.uid()));
create policy "Facilitators delete own classes" on public.classes
  for delete to authenticated using (owner = (select auth.uid()));

-- class_members (no insert policy: joining goes through join_class)
create policy "Read own memberships and own rosters" on public.class_members
  for select to authenticated
  using (student_id = (select auth.uid()) or public.owns_class(class_id));
create policy "Leave a class or remove a student" on public.class_members
  for delete to authenticated
  using (student_id = (select auth.uid()) or public.owns_class(class_id));

-- Function permissions: signed-in users only.
revoke execute on function
  public.generate_class_code(), public.is_facilitator(), public.owns_class(uuid),
  public.in_class(uuid), public.teaches_student(uuid), public.join_class(text)
  from public, anon;
grant execute on function
  public.generate_class_code(), public.is_facilitator(), public.owns_class(uuid),
  public.in_class(uuid), public.teaches_student(uuid), public.join_class(text)
  to authenticated;
revoke execute on function public.handle_new_user() from public, anon, authenticated;
