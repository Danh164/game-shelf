create table if not exists public.game_sessions (
 user_id uuid not null references auth.users(id) on delete cascade,
 game_id text not null,
 updated_at timestamptz not null default now(),
 primary key (user_id, game_id)
);
alter table public.game_sessions enable row level security;
create policy "Own game sessions" on public.game_sessions for all to authenticated using (auth.uid() = user_id) with check (auth.uid() = user_id);
grant select, insert, update, delete on public.game_sessions to authenticated;
