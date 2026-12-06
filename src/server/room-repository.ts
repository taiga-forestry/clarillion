import type { GameRoom, Player, PublicPlayer, Submission } from "../game/room-types.js";
import { supabaseRequest } from "./supabase.js";

type RoomRow = {
  code: string;
  phase: GameRoom["phase"];
  question_index: number;
  turn_started_at_ms: number | null;
  deadline_at_ms: number | null;
  version: number;
};

type PlayerRow = {
  id: string;
  avatar_url: string | null;
  total_score: number;
  joined_at_ms: number;
  auth_token_hash: string;
};

function toGameRoom(row: RoomRow): GameRoom {
  return {
    code: row.code,
    phase: row.phase,
    questionIndex: row.question_index,
    turnStartedAtMs: row.turn_started_at_ms,
    deadlineAtMs: row.deadline_at_ms,
    version: row.version,
  };
}

function roomQuery(code: string, select: string): string {
  const query = new URLSearchParams({ select, code: `eq.${code}`, limit: "1" });
  return `game_rooms?${query.toString()}`;
}

export async function ensureRoom(code: string): Promise<GameRoom> {
  const row = await supabaseRequest<RoomRow>("rpc/ensure_game_room", {
    method: "POST",
    body: JSON.stringify({ p_code: code }),
  });
  return toGameRoom(row);
}

export async function getRoom(code: string): Promise<GameRoom | null> {
  const rows = await supabaseRequest<RoomRow[]>(roomQuery(code, "code,phase,question_index,turn_started_at_ms,deadline_at_ms,version"));
  return rows[0] ? toGameRoom(rows[0]) : null;
}

export async function saveRoomIfVersion(room: GameRoom, expectedVersion: number): Promise<boolean> {
  const query = new URLSearchParams({ code: `eq.${room.code}`, version: `eq.${expectedVersion}` });
  const rows = await supabaseRequest<RoomRow[]>(`game_rooms?${query.toString()}`, {
    method: "PATCH",
    prefer: "return=representation",
    body: JSON.stringify({
      phase: room.phase,
      question_index: room.questionIndex,
      turn_started_at_ms: room.turnStartedAtMs,
      deadline_at_ms: room.deadlineAtMs,
      version: room.version,
    }),
  });
  return rows.length > 0;
}

export async function getPlayers(code: string): Promise<PublicPlayer[]> {
  const query = new URLSearchParams({
    select: "id,avatar_url,total_score,joined_at_ms,auth_token_hash",
    room_code: `eq.${code}`,
    order: "total_score.desc,joined_at_ms.asc",
  });
  const rows = await supabaseRequest<PlayerRow[]>(`game_players?${query.toString()}`);
  return rows.map(({ auth_token_hash: _authTokenHash, avatar_url, total_score, joined_at_ms, id }) => ({
    id,
    name: id,
    avatarUrl: avatar_url,
    totalScore: total_score,
    joinedAtMs: joined_at_ms,
  }));
}

export async function addPlayer(code: string, player: Player, maxPlayers = 40): Promise<"added" | "closed" | "full" | "name_taken"> {
  return await supabaseRequest("rpc/join_game_room", {
    method: "POST",
    body: JSON.stringify({
      p_code: code,
      p_player_id: player.id,
      p_joined_at_ms: player.joinedAtMs,
      p_auth_token_hash: player.authTokenHash,
      p_max_players: maxPlayers,
    }),
  });
}

export async function savePlayerMemory(code: string, playerId: string, payload: string): Promise<void> {
  await supabaseRequest("game_player_memories", {
    method: "POST",
    prefer: "resolution=merge-duplicates,return=minimal",
    body: JSON.stringify({ game_code: code, player_id: playerId, payload }),
  });
}

export async function savePlayerAvatar(code: string, tokenHash: string, avatarUrl: string): Promise<boolean> {
  const query = new URLSearchParams({ room_code: `eq.${code}`, auth_token_hash: `eq.${tokenHash}` });
  const rows = await supabaseRequest<PlayerRow[]>(`game_players?${query.toString()}`, {
    method: "PATCH",
    prefer: "return=representation",
    body: JSON.stringify({ avatar_url: avatarUrl }),
  });
  return rows.length > 0;
}

export async function getPlayerIdForTokenHash(code: string, tokenHash: string): Promise<string | null> {
  const query = new URLSearchParams({
    select: "id",
    room_code: `eq.${code}`,
    auth_token_hash: `eq.${tokenHash}`,
    limit: "1",
  });
  const rows = await supabaseRequest<Array<{ id: string }>>(`game_players?${query.toString()}`);
  return rows[0]?.id ?? null;
}

export async function removePlayer(code: string, _playerId: string, tokenHash: string): Promise<boolean> {
  return await supabaseRequest("rpc/remove_game_player", {
    method: "POST",
    body: JSON.stringify({ p_code: code, p_auth_token_hash: tokenHash }),
  });
}

export type SubmitResult = "accepted" | "closed" | "stale" | "late" | "unknown_player" | "duplicate";

export async function submitAnswer(code: string, questionIndex: number, submission: Submission): Promise<SubmitResult> {
  return await supabaseRequest("rpc/submit_game_answer", {
    method: "POST",
    body: JSON.stringify({ p_code: code, p_question_index: questionIndex, p_submission: submission }),
  });
}

export async function recordRejectedFreeResponse(
  code: string,
  questionIndex: number,
  playerId: string,
  receivedAtMs: number,
  rawAnswer: string,
  outcome: "no_match" | "ambiguous",
  candidates: string[] = [],
): Promise<"recorded" | "closed" | "stale" | "late" | "unknown_player"> {
  return await supabaseRequest("rpc/record_rejected_free_response", {
    method: "POST",
    body: JSON.stringify({
      p_code: code,
      p_question_index: questionIndex,
      p_player_id: playerId,
      p_received_at_ms: receivedAtMs,
      p_raw_answer: rawAnswer,
      p_outcome: outcome,
      p_candidates: candidates,
    }),
  });
}

export async function getTurnSubmissions(code: string, questionIndex: number): Promise<Submission[]> {
  const query = new URLSearchParams({
    select: "payload",
    room_code: `eq.${code}`,
    question_index: `eq.${questionIndex}`,
    order: "received_at_ms.asc",
  });
  const rows = await supabaseRequest<Array<{ payload: Submission }>>(`game_submissions?${query.toString()}`);
  return rows.map(({ payload }) => payload);
}

export async function getPlayerGameSubmissions(code: string, playerId: string, lastQuestionIndex: number): Promise<Submission[]> {
  const query = new URLSearchParams({
    select: "payload",
    room_code: `eq.${code}`,
    player_id: `eq.${playerId}`,
    question_index: `lte.${lastQuestionIndex}`,
    order: "question_index.asc",
  });
  const rows = await supabaseRequest<Array<{ payload: Submission }>>(`game_submissions?${query.toString()}`);
  return rows.map(({ payload }) => payload);
}

export async function deleteRoomKeys(code: string): Promise<number> {
  return await supabaseRequest("rpc/reset_game_room", {
    method: "POST",
    body: JSON.stringify({ p_code: code }),
  });
}
