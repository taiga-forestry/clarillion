import { isCorrectChoice } from "./multiple-choice.js";
import { matchAnswer } from "./answer-matching.js";
import type { GameQuestion } from "./types.js";
import type { FreeResponseSubmission, MultipleChoiceSubmission, Submission } from "./room-types.js";

const MULTIPLE_CHOICE_CORRECT_POINTS = 50;
const MULTIPLE_CHOICE_MIN_CORRECT_POINTS = 10;

type TurnTiming = { startedAtMs: number; deadlineAtMs: number };

function speedAdjustedPoints(receivedAtMs: number, timing?: TurnTiming): number {
  if (!timing) return MULTIPLE_CHOICE_CORRECT_POINTS;
  const durationMs = timing.deadlineAtMs - timing.startedAtMs;
  if (durationMs <= 0) return 0;
  const remainingFraction = Math.max(0, Math.min(1, (timing.deadlineAtMs - receivedAtMs) / durationMs));
  const variablePoints = MULTIPLE_CHOICE_CORRECT_POINTS - MULTIPLE_CHOICE_MIN_CORRECT_POINTS;
  return MULTIPLE_CHOICE_MIN_CORRECT_POINTS + Math.round(variablePoints * remainingFraction);
}

/**
 * Free-response rarity determines points. Correct multiple-choice answers earn
 * between 10 and 50 points, scaled linearly by the fraction of the turn remaining.
 */
export function scoreSubmission(
  question: GameQuestion,
  playerId: string,
  input: string,
  receivedAtMs: number,
  timing?: TurnTiming,
): Submission | { status: "no_match" | "ambiguous"; candidates?: string[] } {
  if (question.kind === "free_response") {
    const result = matchAnswer(input, question.answers);
    if (result.status !== "matched") return result;
    const submission: FreeResponseSubmission = {
      kind: "free_response",
      playerId,
      rawAnswer: input,
      canonicalAnswer: result.canonical,
      rarity: result.rarity,
      pointsAwarded: result.rarity,
      matchedVia: result.via,
      receivedAtMs,
    };
    return submission;
  }

  const choice = question.choices.find(({ id }) => id === input);
  if (!choice) return { status: "no_match" };
  const submission: MultipleChoiceSubmission = {
    kind: "multiple_choice",
    playerId,
    choiceId: choice.id,
    correct: isCorrectChoice(question, choice.id),
    pointsAwarded: isCorrectChoice(question, choice.id) ? speedAdjustedPoints(receivedAtMs, timing) : 0,
    receivedAtMs,
  };
  return submission;
}
