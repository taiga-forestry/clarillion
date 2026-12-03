import { isCorrectChoice } from "./multiple-choice.js";
import { matchAnswer } from "./answer-matching.js";
import type { GameQuestion } from "./types.js";
import type { FreeResponseSubmission, MultipleChoiceSubmission, Submission } from "./room-types.js";

const MULTIPLE_CHOICE_CORRECT_POINTS = 50;

/**
 * Free-response rarity and the configured multiple-choice award determine points.
 */
export function scoreSubmission(
  question: GameQuestion,
  playerId: string,
  input: string,
  receivedAtMs: number,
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
    pointsAwarded: isCorrectChoice(question, choice.id) ? MULTIPLE_CHOICE_CORRECT_POINTS : 0,
    receivedAtMs,
  };
  return submission;
}
