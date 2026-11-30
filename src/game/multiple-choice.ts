import type { MultipleChoiceQuestion } from "./types.js";

/** Pure grading helper; the caller decides how a correct answer is scored. */
export function isCorrectChoice(question: MultipleChoiceQuestion, choiceId: string): boolean {
  return question.choices.some((choice) => choice.id === choiceId) && choiceId === question.correctChoiceId;
}
