import { getRedis } from "./redis.js";
import type { GameRoom, Player, Submission } from "../game/room-types.js";

const DEFAULT_TTL_SECONDS = 24 * 60 * 60;

export function roomKey(code: string): string { return `game:${code}:room`; }
export function playersKey(code: string): string { return `game:${code}:players`; }
export function turnAnswersKey(code: string, index: number): string { return `game:${code}:turn:${index}:answers`; }

function ttlSeconds(): number {
  const configured = Number(process.env.ROOM_TTL_SECONDS ?? DEFAULT_TTL_SECONDS);
  return Number.isInteger(configured) && configured > 0 ? configured : DEFAULT_TTL_SECONDS;
}

function roomFields(room: GameRoom): Record<string, string> {
  return {
    code: room.code,
    phase: room.phase,
    questionIndex: String(room.questionIndex),
    turnStartedAtMs: room.turnStartedAtMs === null ? "" : String(room.turnStartedAtMs),
    deadlineAtMs: room.deadlineAtMs === null ? "" : String(room.deadlineAtMs),
    version: String(room.version),
  };
}

function parseRoom(fields: Record<string, string>): GameRoom | null {
  if (!fields.phase) return null;
  return {
    code: fields.code,
    phase: fields.phase as GameRoom["phase"],
    questionIndex: Number(fields.questionIndex),
    turnStartedAtMs: fields.turnStartedAtMs ? Number(fields.turnStartedAtMs) : null,
    deadlineAtMs: fields.deadlineAtMs ? Number(fields.deadlineAtMs) : null,
    version: Number(fields.version),
  };
}

function parseJsonMap<T>(raw: Record<string, unknown>): T[] {
  return Object.values(raw).map((value) => typeof value === "string" ? JSON.parse(value) as T : value as T);
}

export async function ensureRoom(code: string): Promise<GameRoom> {
  await getRedis().eval<unknown[], number>(INITIALIZE_ROOM_SCRIPT, [roomKey(code)], [code, ttlSeconds()]);
  const room = await getRoom(code);
  if (!room) throw new Error("Could not initialize the game room.");
  return room;
}

const INITIALIZE_ROOM_SCRIPT = `
if redis.call('HSETNX', KEYS[1], 'phase', 'lobby') == 1 then
  redis.call('HSET', KEYS[1],
    'code', ARGV[1],
    'questionIndex', '-1',
    'turnStartedAtMs', '',
    'deadlineAtMs', '',
    'version', '0')
  redis.call('EXPIRE', KEYS[1], tonumber(ARGV[2]))
  return 1
end
return 0
`;

export async function getRoom(code: string): Promise<GameRoom | null> {
  const fields = await getRedis().hgetall<Record<string, string>>(roomKey(code));
  return parseRoom(fields ?? {});
}

const SAVE_IF_VERSION_SCRIPT = `
local current = tonumber(redis.call('HGET', KEYS[1], 'version') or '-1')
if current ~= tonumber(ARGV[1]) then return 0 end
redis.call('HSET', KEYS[1],
  'phase', ARGV[2],
  'questionIndex', ARGV[3],
  'turnStartedAtMs', ARGV[4],
  'deadlineAtMs', ARGV[5],
  'version', ARGV[6])
redis.call('EXPIRE', KEYS[1], tonumber(ARGV[7]))
return 1
`;

export async function saveRoomIfVersion(room: GameRoom, expectedVersion: number): Promise<boolean> {
  const fields = roomFields(room);
  const result = await getRedis().eval<unknown[], number>(SAVE_IF_VERSION_SCRIPT, [roomKey(room.code)], [
    expectedVersion,
    fields.phase,
    fields.questionIndex,
    fields.turnStartedAtMs,
    fields.deadlineAtMs,
    fields.version,
    ttlSeconds(),
  ]);
  return result === 1;
}

export async function getPlayers(code: string): Promise<Player[]> {
  const raw = await getRedis().hgetall<Record<string, unknown>>(playersKey(code));
  return parseJsonMap<Player>(raw ?? {}).sort((a, b) => b.totalScore - a.totalScore || a.joinedAtMs - b.joinedAtMs);
}

const ADD_PLAYER_SCRIPT = `
if redis.call('EXISTS', KEYS[1]) == 0 then return 0 end
if redis.call('HGET', KEYS[1], 'phase') ~= 'lobby' then return -1 end
if redis.call('HLEN', KEYS[2]) >= tonumber(ARGV[3]) then return -2 end
local added = redis.call('HSETNX', KEYS[2], ARGV[1], ARGV[2])
if added == 1 then redis.call('EXPIRE', KEYS[2], tonumber(ARGV[4])) end
return added
`;

export async function addPlayer(code: string, player: Player, maxPlayers = 40): Promise<"added" | "closed" | "full"> {
  const result = await getRedis().eval<unknown[], number>(ADD_PLAYER_SCRIPT,
    [roomKey(code), playersKey(code)],
    [player.id, JSON.stringify(player), maxPlayers, ttlSeconds()]);
  if (result === 1) return "added";
  if (result === -1 || result === 0) return "closed";
  return "full";
}

const SUBMIT_SCRIPT = `
if redis.call('HGET', KEYS[1], 'phase') ~= 'question' then return 'closed' end
if redis.call('HGET', KEYS[1], 'questionIndex') ~= ARGV[5] then return 'stale' end
local deadline = tonumber(redis.call('HGET', KEYS[1], 'deadlineAtMs') or '0')
if tonumber(ARGV[1]) >= deadline then
  redis.call('HSET', KEYS[1], 'phase', 'results')
  redis.call('HINCRBY', KEYS[1], 'version', 1)
  redis.call('EXPIRE', KEYS[1], tonumber(ARGV[6]))
  return 'late'
end
if redis.call('HEXISTS', KEYS[2], ARGV[2]) == 0 then return 'unknown_player' end
local added = redis.call('HSETNX', KEYS[3], ARGV[2], ARGV[3])
if added == 0 then return 'duplicate' end
local player = cjson.decode(redis.call('HGET', KEYS[2], ARGV[2]))
player.totalScore = (tonumber(player.totalScore) or 0) + tonumber(ARGV[4])
redis.call('HSET', KEYS[2], ARGV[2], cjson.encode(player))
redis.call('EXPIRE', KEYS[2], tonumber(ARGV[6]))
redis.call('EXPIRE', KEYS[3], tonumber(ARGV[6]))
redis.call('EXPIRE', KEYS[1], tonumber(ARGV[6]))
return 'accepted'
`;

export type SubmitResult = "accepted" | "closed" | "stale" | "late" | "unknown_player" | "duplicate";

export async function submitAnswer(code: string, questionIndex: number, submission: Submission): Promise<SubmitResult> {
  const result = await getRedis().eval<unknown[], SubmitResult>(SUBMIT_SCRIPT,
    [roomKey(code), playersKey(code), turnAnswersKey(code, questionIndex)],
    [submission.receivedAtMs, submission.playerId, JSON.stringify(submission), submission.pointsAwarded, questionIndex, ttlSeconds()]);
  return result as SubmitResult;
}

export async function getTurnSubmissions(code: string, questionIndex: number): Promise<Submission[]> {
  const raw = await getRedis().hgetall<Record<string, unknown>>(turnAnswersKey(code, questionIndex));
  return parseJsonMap<Submission>(raw ?? {}).sort((a, b) => a.receivedAtMs - b.receivedAtMs);
}
