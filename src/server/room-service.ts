import { createHash, randomBytes } from "node:crypto";
import { QUESTIONS } from "../game/questions.js";
import { AVATAR_OPTIONS } from "../game/avatars.js";
import { closeTurn, closeTurnIfExpired, startNextTurn } from "../game/transitions.js";
import { validateQuestions } from "../game/questions.js";
import { scoreSubmission } from "../game/scoring.js";
import type { GameQuestion } from "../game/types.js";
import type { GameRoom, Player, PublicQuestion, Submission } from "../game/room-types.js";
import { ApiError } from "./errors.js";
import {
  addPlayer,
  deleteRoomKeys,
  ensureRoom,
  getPlayers,
  getPlayerGameSubmissions,
  getPlayerIdForTokenHash,
  getRoom,
  getTurnSubmissions,
  recordRejectedFreeResponse,
  removePlayer,
  savePlayerMemory,
  savePlayerAvatar,
  saveRoomIfVersion,
  submitAnswer,
} from "./room-repository.js";

function checkQuestionConfig(): void {
  // Validation is delayed until start so development can proceed before the
  // hand-authored question set has been added.
  try { validateQuestions(QUESTIONS); }
  catch (error) { throw new ApiError(503, error instanceof Error ? error.message : "Game questions are not configured."); }
}

function serializePublicQuestion(question: GameQuestion, revealAnswer = false): PublicQuestion {
  return question.kind === "free_response"
    ? {
      id: question.id,
      kind: question.kind,
      prompt: question.prompt,
      ...(question.imageUrl ? { imageUrl: question.imageUrl } : {}),
      ...(revealAnswer ? { acceptedAnswers: question.answers.map((answer) => ({ text: answer.canonical, tag: answer.tag })) } : {}),
    }
    : {
      id: question.id,
      kind: question.kind,
      prompt: question.prompt,
      ...(question.imageUrl ? { imageUrl: question.imageUrl } : {}),
      choices: question.choices,
      ...(revealAnswer ? { correctChoiceId: question.correctChoiceId } : {}),
    };
}

function durationForNextQuestion(room: GameRoom): number {
  const question = QUESTIONS[room.questionIndex + 1];
  return question?.timeLimitMs ?? (question?.kind === "multiple_choice" ? 18_000 : 25_000);
}

async function readCurrentRoom(code: string): Promise<GameRoom> {
  const room = await getRoom(code);
  if (!room) return ensureRoom(code);
  return room;
}

export async function resetGame(code: string): Promise<number> {
  return await deleteRoomKeys(code);
}

export async function joinRoom(code: string, requestedName: string, requestedMemory = ""): Promise<{ player: Omit<Player, "authTokenHash">; playerToken: string; room: GameRoom }> {
  const name = requestedName.trim().replace(/\s+/g, " ");
  if (name.length < 1 || name.length > 24) throw new ApiError(400, "Name must be 1–24 characters.");
  const favoriteMemory = requestedMemory.trim();
  if (favoriteMemory.length > 500) throw new ApiError(400, "Favorite memory must be 500 characters or fewer.");
  const room = await ensureRoom(code);
  if (room.phase !== "lobby") throw new ApiError(409, "This game has already started.");

  const playerToken = randomBytes(32).toString("base64url");
  const authTokenHash = createHash("sha256").update(playerToken).digest("hex");
  const player: Player = { id: name, name, avatarUrl: null, totalScore: 0, joinedAtMs: Date.now(), authTokenHash };
  const result = await addPlayer(code, player);
  if (result === "closed") throw new ApiError(409, "This game has already started.");
  if (result === "full") throw new ApiError(409, "This room is full.");
  if (result === "name_taken") throw new ApiError(409, "That name is already taken in this room. Choose another.");
  if (favoriteMemory) {
    try {
      await savePlayerMemory(code, player.id, favoriteMemory);
    } catch (error) {
      await removePlayer(code, player.id, authTokenHash).catch(() => undefined);
      throw error;
    }
  }
  const { authTokenHash: _authTokenHash, ...publicPlayer } = player;
  return { player: publicPlayer, playerToken, room };
}

export async function updatePlayerAvatar(code: string, playerToken: string, avatarUrl: string): Promise<void> {
  if (!(AVATAR_OPTIONS as readonly string[]).includes(avatarUrl)) throw new ApiError(400, "Choose an available avatar.");
  const tokenHash = createHash("sha256").update(playerToken).digest("hex");
  if (!await savePlayerAvatar(code, tokenHash, avatarUrl)) throw new ApiError(401, "Join this room before choosing an avatar.");
}

export async function startGame(code: string): Promise<GameRoom> {
  checkQuestionConfig();
  const room = await readCurrentRoom(code);
  let next: GameRoom;
  try { next = startNextTurn(room, QUESTIONS.length, Date.now(), durationForNextQuestion(room)); }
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
      next = startNextTurn(room, QUESTIONS.length, Date.now(), durationForNextQuestion(room));
    }
  } catch (error) {
    throw new ApiError(409, error instanceof Error ? error.message : "Cannot advance the game.");
  }
  if (!await saveRoomIfVersion(next, room.version)) throw new ApiError(409, "Room changed; refresh and try again.");
  return next;
}

export async function submitPlayerAnswer(code: string, playerToken: string, questionIndex: number, input: string): Promise<{
  status: string;
  submission?: Submission;
  suggestion?: Submission;
  candidates?: string[];
}> {
  const room = await readCurrentRoom(code);
  if (!Number.isInteger(questionIndex) || questionIndex < 0 || questionIndex !== room.questionIndex) {
    throw new ApiError(409, "That question is no longer active.");
  }
  const question = QUESTIONS[questionIndex];
  if (!question) throw new ApiError(409, "Question not found.");
  const tokenHash = createHash("sha256").update(playerToken).digest("hex");
  const playerId = await getPlayerIdForTokenHash(code, tokenHash);
  if (!playerId) throw new ApiError(401, "Join this room before answering.");
  const receivedAtMs = Date.now();
  const timing = room.turnStartedAtMs !== null && room.deadlineAtMs !== null
    ? { startedAtMs: room.turnStartedAtMs, deadlineAtMs: room.deadlineAtMs }
    : undefined;
  const scored = scoreSubmission(question, playerId, input, receivedAtMs, timing);
  if ("status" in scored) {
    if (question.kind !== "free_response") return scored;
    const attemptResult = await recordRejectedFreeResponse(
      code,
      questionIndex,
      playerId,
      receivedAtMs,
      input,
      scored.status,
      scored.candidates,
    );
    if (attemptResult === "recorded") return scored;
    if (attemptResult === "unknown_player") throw new ApiError(401, "Join this room before answering.");
    if (attemptResult === "late") throw new ApiError(409, "Time is up for this question.");
    throw new ApiError(409, "This question is no longer accepting answers.");
  }

  if (scored.kind === "free_response" && scored.matchedVia !== "exact") {
    return { status: "correction_suggested", suggestion: scored };
  }

  const status = await submitAnswer(code, questionIndex, scored);
  if (status === "accepted") return { status, submission: scored };
  if (status === "duplicate") throw new ApiError(409, "You have already answered this question.");
  if (status === "unknown_player") throw new ApiError(401, "Join this room before answering.");
  if (status === "late") throw new ApiError(409, "Time is up for this question.");
  throw new ApiError(409, "This question is no longer accepting answers.");
}

export async function leaveRoom(code: string, playerToken: string): Promise<void> {
  const tokenHash = createHash("sha256").update(playerToken).digest("hex");
  const playerId = await getPlayerIdForTokenHash(code, tokenHash);
  if (!playerId) return;
  await removePlayer(code, playerId, tokenHash);
}

export async function getRoomSnapshot(code: string, playerToken?: string, includeQuestionReview = false): Promise<Record<string, unknown>> {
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
  let viewerPlayerId: string | null = null;
  if (playerToken) {
    const tokenHash = createHash("sha256").update(playerToken).digest("hex");
    viewerPlayerId = await getPlayerIdForTokenHash(code, tokenHash);
  }
  const myGameSubmissions = viewerPlayerId && room.phase === "finished"
    ? await getPlayerGameSubmissions(code, viewerPlayerId, room.questionIndex)
    : null;
  const question = room.questionIndex >= 0 ? QUESTIONS[room.questionIndex] : undefined;
  const publicSubmissions = room.phase === "results" || room.phase === "finished" ? submissions : undefined;
  const questions = includeQuestionReview && room.phase === "finished"
    ? QUESTIONS.map((configuredQuestion) => serializePublicQuestion(configuredQuestion, true))
    : null;
  return {
    room,
    serverNowMs: Date.now(),
    questionCount: QUESTIONS.length,
    players,
    question: question ? serializePublicQuestion(question, room.phase === "results" || room.phase === "finished") : null,
    questions,
    mySubmission: viewerPlayerId ? submissions.find((submission) => submission.playerId === viewerPlayerId) ?? null : null,
    results: publicSubmissions ?? null,
    myGameSubmissions,
  };
}
