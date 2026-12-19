-- One row per signed-in user holding their synced BioSync state
-- (cabinet, dose history, rule thresholds, reminder times) as JSON.
-- Apply once the biosync Supabase project exists.

create table if not exists public.user_state (
  user_id uuid primary key references auth.users (id) on delete cascade,
  data jsonb not null,
  updated_at timestamptz not null default now()
);

alter table public.user_state enable row level security;

create policy "own state: select" on public.user_state
  for select to authenticated using ((select auth.uid()) = user_id);
create policy "own state: insert" on public.user_state
  for insert to authenticated with check ((select auth.uid()) = user_id);
create policy "own state: update" on public.user_state
  for update to authenticated
  using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);
create policy "own state: delete" on public.user_state
  for delete to authenticated using ((select auth.uid()) = user_id);

-- Lets a signed-in user delete their own account (and, by cascade, their state).
create or replace function public.delete_my_account()
returns void
language sql
security definer
set search_path = ''
as $$
  delete from auth.users where id = (select auth.uid());
$$;

revoke all on function public.delete_my_account() from public, anon;
grant execute on function public.delete_my_account() to authenticated;
