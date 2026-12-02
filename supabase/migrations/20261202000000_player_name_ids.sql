begin;

drop function if exists public.join_game_room(text, uuid, text, bigint, text, integer);
drop function if exists public.join_game_room(text, text, bigint, text, integer);
drop function if exists public.record_rejected_free_response(text, integer, uuid, bigint, text, text, jsonb);
drop function if exists public.record_rejected_free_response(text, integer, text, bigint, text, text, jsonb);

create temp table player_name_map on commit drop as
select room_code, id as old_id, name as player_name from public.game_players;

do $$
begin
  if exists (
    select 1 from public.game_players
    group by room_code, lower(name)
    having count(*) > 1
  ) then
    raise exception 'Cannot use names as IDs while duplicate names (ignoring case) exist in a room. Rename duplicates and rerun this migration.';
  end if;
end;
$$;

alter table public.game_submissions
  drop constraint if exists game_submissions_room_code_player_id_fkey,
  drop constraint if exists game_submissions_pkey;
alter table public.game_submissions add column player_id_name text;
update public.game_submissions s
set player_id_name = m.player_name
from player_name_map m
where s.room_code = m.room_code and s.player_id = m.old_id;
update public.game_submissions s
set payload = jsonb_set(s.payload, '{playerId}', to_jsonb(m.player_name), false)
from player_name_map m
where s.room_code = m.room_code and s.player_id = m.old_id;
alter table public.game_submissions alter column player_id_name set not null;
alter table public.game_submissions drop column player_id;
alter table public.game_submissions rename column player_id_name to player_id;

alter table public.game_answer_attempts
  drop constraint if exists game_answer_attempts_room_code_player_id_fkey;
alter table public.game_answer_attempts add column player_id_name text;
update public.game_answer_attempts a
set player_id_name = m.player_name
from player_name_map m
where a.room_code = m.room_code and a.player_id = m.old_id;
alter table public.game_answer_attempts alter column player_id_name set not null;
alter table public.game_answer_attempts drop column player_id;
alter table public.game_answer_attempts rename column player_id_name to player_id;

alter table public.game_players
  drop constraint if exists game_players_pkey,
  drop constraint if exists game_players_room_code_id_key;
alter table public.game_players alter column id type text using name;
alter table public.game_players drop column name;
alter table public.game_players add constraint game_players_pkey primary key (room_code, id);

alter table public.game_submissions
  add constraint game_submissions_room_code_player_id_fkey
    foreign key (room_code, player_id)
    references public.game_players(room_code, id) on delete cascade,
  add constraint game_submissions_pkey primary key (room_code, question_index, player_id);
alter table public.game_answer_attempts
  add constraint game_answer_attempts_room_code_player_id_fkey
    foreign key (room_code, player_id)
    references public.game_players(room_code, id) on delete cascade;

drop index if exists public.game_players_room_name_unique_idx;
create unique index game_players_room_name_unique_idx
  on public.game_players (room_code, lower(id));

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
  if exists (select 1 from public.game_players where room_code = p_code and lower(id) = lower(p_player_id)) then
    return 'name_taken';
  end if;

  insert into public.game_players (id, room_code, total_score, joined_at_ms, auth_token_hash)
  values (p_player_id, p_code, 0, p_joined_at_ms, p_auth_token_hash);
  return 'added';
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
    update public.game_rooms set phase = 'results', version = version + 1 where code = p_code;
    return 'late';
  end if;

  submitted_player_id := p_submission ->> 'playerId';
  if not exists (select 1 from public.game_players where room_code = p_code and id = submitted_player_id) then
    return 'unknown_player';
  end if;

  points := coalesce((p_submission ->> 'pointsAwarded')::integer, 0);
  insert into public.game_submissions (room_code, question_index, player_id, received_at_ms, points_awarded, payload)
  values (p_code, p_question_index, submitted_player_id, received_at, points, p_submission)
  on conflict (room_code, question_index, player_id) do nothing;
  get diagnostics inserted_count = row_count;
  if inserted_count = 0 then return 'duplicate'; end if;

  update public.game_players set total_score = total_score + points
  where room_code = p_code and id = submitted_player_id;
  return 'accepted';
end;
$$;

create or replace function public.record_rejected_free_response(
  p_code text, p_question_index integer, p_player_id text, p_received_at_ms bigint,
  p_raw_answer text, p_outcome text, p_candidates jsonb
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
  if not exists (select 1 from public.game_players where room_code = p_code and id = p_player_id) then
    return 'unknown_player';
  end if;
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

revoke execute on function public.join_game_room(text, text, bigint, text, integer) from public, anon, authenticated;
revoke execute on function public.record_rejected_free_response(text, integer, text, bigint, text, text, jsonb) from public, anon, authenticated;
grant execute on function public.join_game_room(text, text, bigint, text, integer) to service_role;
grant execute on function public.record_rejected_free_response(text, integer, text, bigint, text, text, jsonb) to service_role;

commit;
