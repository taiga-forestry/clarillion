import type { AnswerTag, GameQuestion } from "./types.js";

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
  avatarUrl: string | null;
  totalScore: number;
  joinedAtMs: number;
  /** SHA-256 digest of the one-time player credential; never sent to clients. */
  authTokenHash: string;
}

export type PublicPlayer = Omit<Player, "authTokenHash">;

export interface FreeResponseSubmission {
  kind: "free_response";
  playerId: string;
  rawAnswer: string;
  canonicalAnswer: string;
  tag: AnswerTag;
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
  imageUrl?: string;
  choices?: Array<{ id: string; text: string }>;
  /** Revealed with results, never during an active question. */
  correctChoiceId?: string;
  /** Revealed only in the finished-game question review. */
  acceptedAnswers?: Array<{ text: string; tag: AnswerTag }>;
}
