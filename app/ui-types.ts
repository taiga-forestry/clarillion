import type { GameRoom, Player, PublicQuestion, Submission } from "../src/game/room-types.js";

export interface RoomSnapshot {
  room: GameRoom;
  serverNowMs: number;
  questionCount: number;
  players: Player[];
  question: PublicQuestion | null;
  questions: PublicQuestion[] | null;
  mySubmission: Submission | null;
  results: Submission[] | null;
  myGameSubmissions: Submission[] | null;
}

export interface StoredPlayer {
  roomCode: string;
  playerId: string;
  playerToken: string;
  name: string;
}

export async function readApiError(response: Response): Promise<string> {
  try {
    const body = await response.json() as { error?: string };
    return body.error ?? `Request failed (${response.status})`;
  } catch {
    return `Request failed (${response.status})`;
  }
}

export function formatAnswer(submission: Submission, choices?: Array<{ id: string; text: string }>, showCorrectness = true): string {
  return submission.kind === "free_response"
    ? submission.canonicalAnswer
    : `${choices?.find((choice) => choice.id === submission.choiceId)?.text ?? submission.choiceId}${showCorrectness ? (submission.correct ? " ✓" : " ✗") : ""}`;
}
