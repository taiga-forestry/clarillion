create table if not exists public.game_rooms (
  code text primary key,
  phase text not null check (phase in ('lobby', 'question', 'results', 'finished')),
  question_index integer not null default -1,
  turn_started_at_ms bigint,
  deadline_at_ms bigint,
  version integer not null default 0
);

create table if not exists public.game_players (
  id text not null check (char_length(id) between 1 and 24),
  room_code text not null references public.game_rooms(code) on delete cascade,
  total_score integer not null default 0,
  joined_at_ms bigint not null,
  auth_token_hash text not null unique,
  primary key (room_code, id)
);

create unique index if not exists game_players_room_name_unique_idx
  on public.game_players (room_code, lower(id));

create table if not exists public.game_submissions (
  room_code text not null,
  question_index integer not null,
  player_id text not null,
  received_at_ms bigint not null,
  points_awarded integer not null default 0,
  payload jsonb not null,
  primary key (room_code, question_index, player_id),
  foreign key (room_code, player_id)
    references public.game_players(room_code, id) on delete cascade
);

create table if not exists public.game_answer_attempts (
  id uuid primary key default gen_random_uuid(),
  room_code text not null,
  question_index integer not null,
  player_id text not null,
  received_at_ms bigint not null,
  outcome text not null check (outcome in ('no_match', 'ambiguous')),
  raw_answer text not null check (char_length(raw_answer) <= 200),
  canonical_answer text,
  candidates jsonb not null default '[]'::jsonb,
  foreign key (room_code, player_id)
    references public.game_players(room_code, id) on delete cascade
);

-- Supports reviewing attempts grouped by turn in submission order.
create index if not exists game_answer_attempts_turn_idx
  on public.game_answer_attempts (room_code, question_index, received_at_ms);

alter table public.game_rooms enable row level security;
alter table public.game_players enable row level security;
alter table public.game_submissions enable row level security;
alter table public.game_answer_attempts enable row level security;

revoke all on public.game_rooms, public.game_players, public.game_submissions, public.game_answer_attempts from anon, authenticated;
grant all on public.game_rooms, public.game_players, public.game_submissions, public.game_answer_attempts to service_role;

create or replace function public.ensure_game_room(p_code text)
returns public.game_rooms
language plpgsql
as $$
declare
  current_room public.game_rooms;
begin
  insert into public.game_rooms (code, phase, question_index, version)
  values (p_code, 'lobby', -1, 0)
  on conflict (code) do nothing;

  select * into current_room from public.game_rooms where code = p_code;
  return current_room;
end;
$$;

create or replace function public.join_game_room(
  p_code text,
  p_player_id text,
  p_joined_at_ms bigint,
  p_auth_token_hash text,
  p_max_players integer
)
returns text
language plpgsql
as $$
declare
  current_room public.game_rooms;
  player_count integer;
begin
  perform public.ensure_game_room(p_code);
  select * into current_room from public.game_rooms where code = p_code for update;
  if current_room.phase <> 'lobby' then return 'closed'; end if;

  select count(*) into player_count from public.game_players where room_code = p_code;
  if player_count >= p_max_players then return 'full'; end if;

  if exists (
    select 1 from public.game_players where room_code = p_code and lower(id) = lower(p_player_id)
  ) then return 'name_taken'; end if;

  insert into public.game_players (id, room_code, total_score, joined_at_ms, auth_token_hash)
  values (p_player_id, p_code, 0, p_joined_at_ms, p_auth_token_hash);
  return 'added';
end;
$$;

create or replace function public.remove_game_player(p_code text, p_auth_token_hash text)
returns boolean
language plpgsql
as $$
declare
  removed_count integer;
begin
  delete from public.game_players
  where room_code = p_code and auth_token_hash = p_auth_token_hash;
  get diagnostics removed_count = row_count;
  return removed_count > 0;
end;
$$;

create or replace function public.submit_game_answer(p_code text, p_question_index integer, p_submission jsonb)
returns text
language plpgsql
as $$
declare
  current_room public.game_rooms;
  submitted_player_id text;
  received_at bigint;
  points integer;
  inserted_count integer;
begin
  select * into current_room from public.game_rooms where code = p_code for update;
  if not found or current_room.phase <> 'question' then return 'closed'; end if;
  if current_room.question_index <> p_question_index then return 'stale'; end if;

  received_at := (p_submission ->> 'receivedAtMs')::bigint;
  if current_room.deadline_at_ms is null or received_at >= current_room.deadline_at_ms then
    update public.game_rooms
    set phase = 'results', version = version + 1
    where code = p_code;
    return 'late';
  end if;

  submitted_player_id := p_submission ->> 'playerId';
  if not exists (
    select 1 from public.game_players where room_code = p_code and id = submitted_player_id
  ) then return 'unknown_player'; end if;

  points := coalesce((p_submission ->> 'pointsAwarded')::integer, 0);
  insert into public.game_submissions (room_code, question_index, player_id, received_at_ms, points_awarded, payload)
  values (p_code, p_question_index, submitted_player_id, received_at, points, p_submission)
  on conflict (room_code, question_index, player_id) do nothing;
  get diagnostics inserted_count = row_count;
  if inserted_count = 0 then return 'duplicate'; end if;

  update public.game_players
  set total_score = total_score + points
  where room_code = p_code and id = submitted_player_id;
  return 'accepted';
end;
$$;

create or replace function public.record_rejected_free_response(
  p_code text,
  p_question_index integer,
  p_player_id text,
  p_received_at_ms bigint,
  p_raw_answer text,
  p_outcome text,
  p_candidates jsonb
)
returns text
language plpgsql
as $$
declare
  current_room public.game_rooms;
begin
  select * into current_room from public.game_rooms where code = p_code for update;
  if not found or current_room.phase <> 'question' then return 'closed'; end if;
  if current_room.question_index <> p_question_index then return 'stale'; end if;
  if current_room.deadline_at_ms is null or p_received_at_ms >= current_room.deadline_at_ms then
    update public.game_rooms set phase = 'results', version = version + 1 where code = p_code;
    return 'late';
  end if;
  if not exists (
    select 1 from public.game_players where room_code = p_code and id = p_player_id
  ) then return 'unknown_player'; end if;
  if p_outcome not in ('no_match', 'ambiguous') then return 'invalid_outcome'; end if;

  insert into public.game_answer_attempts (
    room_code, question_index, player_id, received_at_ms, outcome, raw_answer, candidates
  ) values (
    p_code, p_question_index, p_player_id, p_received_at_ms, p_outcome,
    p_raw_answer, coalesce(p_candidates, '[]'::jsonb)
  );
  return 'recorded';
end;
$$;

create or replace function public.reset_game_room(p_code text)
returns integer
language plpgsql
as $$
declare
  removed_count integer;
begin
  delete from public.game_rooms where code = p_code;
  get diagnostics removed_count = row_count;
  return removed_count;
end;
$$;

revoke execute on function public.ensure_game_room(text) from public, anon, authenticated;
revoke execute on function public.join_game_room(text, text, bigint, text, integer) from public, anon, authenticated;
revoke execute on function public.remove_game_player(text, text) from public, anon, authenticated;
revoke execute on function public.submit_game_answer(text, integer, jsonb) from public, anon, authenticated;
revoke execute on function public.record_rejected_free_response(text, integer, text, bigint, text, text, jsonb) from public, anon, authenticated;
revoke execute on function public.reset_game_room(text) from public, anon, authenticated;
grant execute on function public.ensure_game_room(text) to service_role;
grant execute on function public.join_game_room(text, text, bigint, text, integer) to service_role;
grant execute on function public.remove_game_player(text, text) to service_role;
grant execute on function public.submit_game_answer(text, integer, jsonb) to service_role;
grant execute on function public.record_rejected_free_response(text, integer, text, bigint, text, text, jsonb) to service_role;
grant execute on function public.reset_game_room(text) to service_role;
