create table if not exists public.game_player_memories (
  game_code text not null,
  player_id text not null,
  payload text not null,
  primary key (game_code, player_id),
  foreign key (game_code, player_id)
    references public.game_players(room_code, id) on delete cascade
);

alter table public.game_player_memories enable row level security;
revoke all on public.game_player_memories from anon, authenticated;
grant all on public.game_player_memories to service_role;
