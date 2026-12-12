-- Run once in Supabase → SQL Editor
create table public.profiles(
  id uuid primary key references auth.users(id) on delete cascade,
  display_name text not null default 'Friend',
  share_progress boolean not null default true,
  created_at timestamptz default now());
create table public.progress(
  user_id uuid not null references auth.users(id) on delete cascade,
  idx int not null check (idx between 0 and 363),   -- position in the original JW.org order
  done_at timestamptz default now(),
  primary key(user_id,idx));
create table public.notes(
  user_id uuid not null references auth.users(id) on delete cascade,
  day int not null check (day between 1 and 183),
  note text not null,
  updated_at timestamptz default now(),
  primary key(user_id,day));
alter table public.profiles enable row level security;
alter table public.progress enable row level security;
alter table public.notes enable row level security;
-- Each person can only see/change their OWN rows
create policy "own profile"  on public.profiles for all to authenticated using (id=auth.uid()) with check (id=auth.uid());
create policy "own progress" on public.progress for all to authenticated using (user_id=auth.uid()) with check (user_id=auth.uid());
create policy "own notes"    on public.notes    for all to authenticated using (user_id=auth.uid()) with check (user_id=auth.uid());
-- Group view: ONLY display name + completed count (no notes, no per-reading history)
create or replace function public.group_stats() returns table(display_name text, completed int, is_me boolean)
language sql security definer set search_path=public as $$
  select p.display_name,(select count(*)::int from progress g where g.user_id=p.id),(p.id=auth.uid())
  from profiles p where p.share_progress or p.id=auth.uid() order by 2 desc $$;
revoke all on function public.group_stats() from public,anon;
grant execute on function public.group_stats() to authenticated;
-- Auto-create profile at sign-up
create or replace function public.handle_new_user() returns trigger language plpgsql security definer set search_path=public as $$
begin insert into profiles(id,display_name) values(new.id,coalesce(nullif(new.raw_user_meta_data->>'display_name',''),split_part(new.email,'@',1))); return new; end $$;
create trigger on_auth_user_created after insert on auth.users for each row execute function public.handle_new_user();
