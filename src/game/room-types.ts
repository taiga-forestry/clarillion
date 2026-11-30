import type { GameQuestion } from "./types.js";

export type RoomPhase = "lobby" | "question" | "results" | "finished";

export interface GameRoom {
  code: string;
  phase: RoomPhase;
  questionIndex: number;
  turnStartedAtMs: number | null;
  deadlineAtMs: number | null;
  version: number;
}

export interface Player {
  id: string;
  name: string;
  totalScore: number;
  joinedAtMs: number;
}

export interface FreeResponseSubmission {
  kind: "free_response";
  playerId: string;
  rawAnswer: string;
  canonicalAnswer: string;
  rarity: number;
  pointsAwarded: number;
  matchedVia: "exact" | "alias" | "correction";
  receivedAtMs: number;
}

export interface MultipleChoiceSubmission {
  kind: "multiple_choice";
  playerId: string;
  choiceId: string;
  correct: boolean;
  pointsAwarded: number;
  receivedAtMs: number;
}

export type Submission = FreeResponseSubmission | MultipleChoiceSubmission;

export interface PublicQuestion {
  id: string;
  kind: GameQuestion["kind"];
  prompt: string;
  choices?: Array<{ id: string; text: string }>;
}
