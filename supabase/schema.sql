-- ============================================================================
-- Studento Education — Supabase PostgreSQL Schema
-- Reconstructed from src/lib/types.ts & src/app/api/**
-- Safe to run in Supabase Dashboard -> SQL Editor (idempotent)
-- ============================================================================

create extension if not exists pgcrypto;

-- ----------------------------------------------------------------------------
-- 1. groups
-- ----------------------------------------------------------------------------
create table if not exists public.groups (
  id uuid primary key default gen_random_uuid(),
  name text not null unique,
  type text not null,
  status text not null default 'Not started',
  members text,
  started date not null,
  finished date,
  schedule_time text,
  journal_url text,
  telegram_url text,
  notes text,
  created_at timestamptz not null default now()
);

-- ----------------------------------------------------------------------------
-- 2. students
-- ----------------------------------------------------------------------------
create table if not exists public.students (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  type text not null,
  status text not null default 'In progress',
  telegram text,
  group_name text not null,
  started date not null,
  finished date,
  github_username text,
  exam_project_url text,
  notes text,
  created_at timestamptz not null default now()
);

-- ----------------------------------------------------------------------------
-- 3. lessons
-- ----------------------------------------------------------------------------
create table if not exists public.lessons (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  group_name text not null,
  type text not null,
  date date not null,
  status text not null default 'planning',
  hours numeric(4, 1) not null default 2,
  youtube_url text,
  has_homework boolean not null default false,
  has_feedback boolean not null default false,
  comment text,
  created_at timestamptz not null default now()
);

-- ----------------------------------------------------------------------------
-- 4. homework
-- ----------------------------------------------------------------------------
create table if not exists public.homework (
  id uuid primary key default gen_random_uuid(),
  date date not null,
  group_name text not null,
  type text not null,
  status text not null default 'planning',
  title text not null,
  notes text,
  created_at timestamptz not null default now()
);

-- ----------------------------------------------------------------------------
-- 5. student_homework_records
-- ----------------------------------------------------------------------------
create table if not exists public.student_homework_records (
  id uuid primary key default gen_random_uuid(),
  student_id uuid not null references public.students(id) on delete cascade,
  homework_id uuid references public.homework(id) on delete set null,
  date date not null,
  completed boolean not null default false,
  created_at timestamptz not null default now()
);

-- ----------------------------------------------------------------------------
-- 6. student_tokens
-- IMPORTANT: student_id intentionally has NO foreign key to students(id),
-- because group share tokens store groups.id in student_id
-- (see src/app/api/student-tokens/route.ts and src/app/api/view/[token]/route.ts).
-- ----------------------------------------------------------------------------
create table if not exists public.student_tokens (
  id uuid primary key default gen_random_uuid(),
  student_id uuid not null,
  expires_at timestamptz not null,
  created_at timestamptz not null default now()
);

-- ----------------------------------------------------------------------------
-- Indexes
-- ----------------------------------------------------------------------------
create index if not exists idx_students_group_name on public.students(group_name);
create index if not exists idx_students_status on public.students(status);
create index if not exists idx_lessons_group_name_date on public.lessons(group_name, date desc);
create index if not exists idx_lessons_date on public.lessons(date desc);
create index if not exists idx_homework_group_name_date on public.homework(group_name, date desc);
create index if not exists idx_homework_date on public.homework(date desc);
create index if not exists idx_shr_student_id on public.student_homework_records(student_id);
create index if not exists idx_shr_homework_id on public.student_homework_records(homework_id);
create index if not exists idx_student_tokens_expires_at on public.student_tokens(expires_at);

-- ----------------------------------------------------------------------------
-- Row Level Security (RLS)
-- ----------------------------------------------------------------------------
alter table public.groups enable row level security;
alter table public.students enable row level security;
alter table public.lessons enable row level security;
alter table public.homework enable row level security;
alter table public.student_homework_records enable row level security;
alter table public.student_tokens enable row level security;

-- Note: All write operations (INSERT/UPDATE/DELETE) and public /api/view/[token]
-- lookups go through Next.js API routes using SUPABASE_SECRET_KEY (bypasses RLS).
-- All dashboard reads (SSR & client) run as an authenticated Supabase user.
-- Zero anon access is granted on any table; student_tokens is secret-key only.

drop policy if exists "groups_select" on public.groups;
create policy "groups_select"
  on public.groups
  for select
  to authenticated
  using (true);

drop policy if exists "lessons_select" on public.lessons;
create policy "lessons_select"
  on public.lessons
  for select
  to authenticated
  using (true);

drop policy if exists "homework_select" on public.homework;
create policy "homework_select"
  on public.homework
  for select
  to authenticated
  using (true);

drop policy if exists "students_select_authenticated" on public.students;
create policy "students_select_authenticated"
  on public.students
  for select
  to authenticated
  using (true);

drop policy if exists "shr_select_authenticated" on public.student_homework_records;
create policy "shr_select_authenticated"
  on public.student_homework_records
  for select
  to authenticated
  using (true);
