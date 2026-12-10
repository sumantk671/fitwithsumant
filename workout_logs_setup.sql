-- FitWithSumant: private cloud workout journal
-- Run this entire script in Supabase Dashboard > SQL Editor > New query > Run.

create table if not exists public.workout_logs (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  workout_date date not null default current_date,
  exercise text not null check (char_length(exercise) between 1 and 160),
  notes text not null default '' check (char_length(notes) <= 1000),
  created_at timestamptz not null default now()
);

create index if not exists workout_logs_user_date_idx
  on public.workout_logs (user_id, workout_date desc, created_at desc);

alter table public.workout_logs enable row level security;

-- Each signed-in user can read, add, and delete only their own workout rows.
drop policy if exists "Users can read their own workouts" on public.workout_logs;
create policy "Users can read their own workouts"
  on public.workout_logs for select
  to authenticated
  using ((select auth.uid()) = user_id);

drop policy if exists "Users can add their own workouts" on public.workout_logs;
create policy "Users can add their own workouts"
  on public.workout_logs for insert
  to authenticated
  with check ((select auth.uid()) = user_id);

drop policy if exists "Users can delete their own workouts" on public.workout_logs;
create policy "Users can delete their own workouts"
  on public.workout_logs for delete
  to authenticated
  using ((select auth.uid()) = user_id);
