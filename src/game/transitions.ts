import type { GameRoom } from "./room-types.js";

export function createRoom(code: string): GameRoom {
  return {
    code,
    phase: "lobby",
    questionIndex: -1,
    turnStartedAtMs: null,
    deadlineAtMs: null,
    version: 0,
  };
}

export function startNextTurn(room: GameRoom, questionCount: number, nowMs: number, durationMs: number): GameRoom {
  if (room.phase !== "lobby" && room.phase !== "results") throw new Error("A new turn can only start from the lobby or results.");
  if (!Number.isInteger(questionCount) || questionCount < 1) throw new Error("No questions are configured.");
  if (!Number.isFinite(nowMs) || !Number.isFinite(durationMs) || durationMs <= 0) throw new Error("Invalid turn timing.");

  const questionIndex = room.questionIndex + 1;
  if (questionIndex >= questionCount) {
    return { ...room, phase: "finished", turnStartedAtMs: null, deadlineAtMs: null, version: room.version + 1 };
  }

  return {
    ...room,
    phase: "question",
    questionIndex,
    turnStartedAtMs: nowMs,
    deadlineAtMs: nowMs + durationMs,
    version: room.version + 1,
  };
}

export function closeTurn(room: GameRoom): GameRoom {
  if (room.phase !== "question") throw new Error("Only an active question can be closed.");
  return { ...room, phase: "results", version: room.version + 1 };
}

export function closeTurnIfExpired(room: GameRoom, nowMs: number): GameRoom {
  if (room.phase !== "question" || room.deadlineAtMs === null || nowMs < room.deadlineAtMs) return room;
  return closeTurn(room);
}
