-- PurrPair Couple Widget — 1-Paste Supabase Setup SQL
-- Run this once in your free Supabase project: SQL Editor -> New Query -> Run

create table if not exists public.couple_rooms (
  room_code text primary key,
  shared_state jsonb not null default '{}'::jsonb,
  updated_at timestamptz not null default now()
);

-- Enable Row Level Security with room-code access for your private couple key
grant usage on schema public to anon, authenticated;
grant select, insert, update on table public.couple_rooms to anon, authenticated;

alter table public.couple_rooms enable row level security;

drop policy if exists "Allow anon read couple_rooms" on public.couple_rooms;
create policy "Allow anon read couple_rooms"
  on public.couple_rooms for select
  using (true);

drop policy if exists "Allow anon insert couple_rooms" on public.couple_rooms;
create policy "Allow anon insert couple_rooms"
  on public.couple_rooms for insert
  with check (true);

drop policy if exists "Allow anon update couple_rooms" on public.couple_rooms;
create policy "Allow anon update couple_rooms"
  on public.couple_rooms for update
  using (true);

-- Enable Realtime broadcasts on couple_rooms
alter publication supabase_realtime add table public.couple_rooms;
