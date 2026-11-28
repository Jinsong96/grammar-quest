-- 句型工坊 Supabase 建表脚本（兼容免班级版与积分统计）
-- 使用方式：在 Supabase Dashboard → SQL Editor 中直接粘贴运行

create table if not exists public.student_sessions (
  id text primary key,
  student_name text not null,
  class_name text not null default 'default',
  current_level text not null default 'passive',
  completed_levels jsonb not null default '[]'::jsonb,
  total_correct integer not null default 0,
  total_attempts integer not null default 0,
  max_combo integer not null default 0,
  score integer not null default 0,
  elapsed_seconds integer not null default 0,
  input_mode text not null default 'tiles',
  updated_at timestamptz not null default now()
);

alter table public.student_sessions add column if not exists score integer not null default 0;
create index if not exists idx_student_sessions_updated on public.student_sessions (updated_at desc);

create table if not exists public.question_attempts (
  id uuid primary key default gen_random_uuid(),
  session_id text not null references public.student_sessions(id) on delete cascade,
  student_name text not null,
  class_name text not null default 'default',
  level_id text not null,
  item_id text not null,
  english text not null,
  topic text not null,
  mistakes integer not null default 0,
  wrong_words jsonb not null default '[]'::jsonb,
  duration_ms integer not null default 0,
  used_hint boolean not null default false,
  mode text not null default 'tiles',
  created_at timestamptz not null default now()
);

create index if not exists idx_question_attempts_item on public.question_attempts (item_id);

create table if not exists public.writing_submissions (
  id uuid primary key default gen_random_uuid(),
  session_id text not null references public.student_sessions(id) on delete cascade,
  student_name text not null,
  class_name text not null default 'default',
  prompt_id text not null,
  prompt_title text not null,
  sentence text not null,
  has_passive boolean not null default false,
  has_attributive boolean not null default false,
  matched_passive jsonb not null default '[]'::jsonb,
  matched_relative jsonb not null default '[]'::jsonb,
  created_at timestamptz not null default now()
);

create index if not exists idx_writing_submissions_created on public.writing_submissions (created_at desc);

alter table public.student_sessions enable row level security;
alter table public.question_attempts enable row level security;
alter table public.writing_submissions enable row level security;

drop policy if exists "classroom_sessions_all" on public.student_sessions;
create policy "classroom_sessions_all" on public.student_sessions
  for all to anon using (true) with check (true);

drop policy if exists "classroom_attempts_all" on public.question_attempts;
create policy "classroom_attempts_all" on public.question_attempts
  for all to anon using (true) with check (true);

drop policy if exists "classroom_writings_all" on public.writing_submissions;
create policy "classroom_writings_all" on public.writing_submissions
  for all to anon using (true) with check (true);
