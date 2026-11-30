import { randomUUID } from "node:crypto";
import { QUESTIONS } from "../game/questions.js";
import { closeTurn, closeTurnIfExpired, startNextTurn } from "../game/transitions.js";
import { validateQuestions } from "../game/questions.js";
import { scoreSubmission } from "../game/scoring.js";
import type { GameQuestion } from "../game/types.js";
import type { GameRoom, Player, PublicQuestion, Submission } from "../game/room-types.js";
import { ApiError } from "./errors.js";
import { turnDurationMs } from "./auth.js";
import {
  addPlayer,
  ensureRoom,
  getPlayers,
  getRoom,
  getTurnSubmissions,
  saveRoomIfVersion,
  submitAnswer,
} from "./room-repository.js";

function checkQuestionConfig(): void {
  // Validation is delayed until start so development can proceed before the
  // hand-authored question set has been added.
  try { validateQuestions(QUESTIONS); }
  catch (error) { throw new ApiError(503, error instanceof Error ? error.message : "Game questions are not configured."); }
}

function serializePublicQuestion(question: GameQuestion): PublicQuestion {
  return question.kind === "free_response"
    ? { id: question.id, kind: question.kind, prompt: question.prompt }
    : { id: question.id, kind: question.kind, prompt: question.prompt, choices: question.choices };
}

async function readCurrentRoom(code: string): Promise<GameRoom> {
  const room = await getRoom(code);
  if (!room) return ensureRoom(code);
  return room;
}

export async function joinRoom(code: string, requestedName: string): Promise<{ player: Player; room: GameRoom }> {
  const name = requestedName.trim().replace(/\s+/g, " ");
  if (name.length < 1 || name.length > 24) throw new ApiError(400, "Name must be 1–24 characters.");
  const room = await ensureRoom(code);
  if (room.phase !== "lobby") throw new ApiError(409, "This game has already started.");

  const player: Player = { id: randomUUID(), name, totalScore: 0, joinedAtMs: Date.now() };
  const result = await addPlayer(code, player);
  if (result === "closed") throw new ApiError(409, "This game has already started.");
  if (result === "full") throw new ApiError(409, "This room is full.");
  return { player, room };
}

export async function startGame(code: string): Promise<GameRoom> {
  checkQuestionConfig();
  const room = await readCurrentRoom(code);
  let next: GameRoom;
  try { next = startNextTurn(room, QUESTIONS.length, Date.now(), turnDurationMs()); }
  catch (error) { throw new ApiError(409, error instanceof Error ? error.message : "Cannot start the game."); }
  if (!await saveRoomIfVersion(next, room.version)) throw new ApiError(409, "Room changed; refresh and try again.");
  return next;
}

export async function advanceGame(code: string): Promise<GameRoom> {
  checkQuestionConfig();
  const room = await readCurrentRoom(code);
  let next: GameRoom;
  try {
    if (room.phase === "question") {
      const expired = closeTurnIfExpired(room, Date.now());
      next = expired.phase === "results" ? expired : closeTurn(expired);
    } else {
      next = startNextTurn(room, QUESTIONS.length, Date.now(), turnDurationMs());
    }
  } catch (error) {
    throw new ApiError(409, error instanceof Error ? error.message : "Cannot advance the game.");
  }
  if (!await saveRoomIfVersion(next, room.version)) throw new ApiError(409, "Room changed; refresh and try again.");
  return next;
}

export async function submitPlayerAnswer(code: string, playerId: string, questionIndex: number, input: string): Promise<{
  status: string;
  submission?: Submission;
  candidates?: string[];
}> {
  const room = await readCurrentRoom(code);
  if (!Number.isInteger(questionIndex) || questionIndex < 0 || questionIndex !== room.questionIndex) {
    throw new ApiError(409, "That question is no longer active.");
  }
  const question = QUESTIONS[questionIndex];
  if (!question) throw new ApiError(409, "Question not found.");
  const receivedAtMs = Date.now();
  const scored = scoreSubmission(question, playerId, input, receivedAtMs);
  if ("status" in scored) return scored;

  const status = await submitAnswer(code, questionIndex, scored);
  if (status === "accepted") return { status, submission: scored };
  if (status === "duplicate") throw new ApiError(409, "You have already answered this question.");
  if (status === "unknown_player") throw new ApiError(401, "Join this room before answering.");
  if (status === "late") throw new ApiError(409, "Time is up for this question.");
  throw new ApiError(409, "This question is no longer accepting answers.");
}

export async function getRoomSnapshot(code: string, playerId?: string): Promise<Record<string, unknown>> {
  let room = await readCurrentRoom(code);
  const expired = closeTurnIfExpired(room, Date.now());
  if (expired !== room) {
    const saved = await saveRoomIfVersion(expired, room.version);
    room = saved ? expired : (await readCurrentRoom(code));
  }

  const [players, submissions] = await Promise.all([
    getPlayers(code),
    room.questionIndex >= 0 ? getTurnSubmissions(code, room.questionIndex) : Promise.resolve([] as Submission[]),
  ]);
  const question = room.questionIndex >= 0 ? QUESTIONS[room.questionIndex] : undefined;
  const publicSubmissions = room.phase === "results" || room.phase === "finished" ? submissions : undefined;
  return {
    room,
    serverNowMs: Date.now(),
    players,
    question: question ? serializePublicQuestion(question) : null,
    mySubmission: playerId ? submissions.find((submission) => submission.playerId === playerId) ?? null : null,
    results: publicSubmissions ?? null,
  };
}
