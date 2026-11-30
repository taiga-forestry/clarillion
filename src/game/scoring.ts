import { isCorrectChoice } from "./multiple-choice.js";
import { matchAnswer } from "./answer-matching.js";
import type { GameQuestion } from "./types.js";
import type { FreeResponseSubmission, MultipleChoiceSubmission, Submission } from "./room-types.js";

/**
 * Current policy: a free-response rarity value is the points awarded. Correct
 * multiple-choice answers are recorded as correct but score 0 until that rule is set.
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
    pointsAwarded: 0,
    receivedAtMs,
  };
  return submission;
}
