import type { GameQuestion } from "./types.js";
import { normalizeAnswer } from "./answer-matching.js";

/** Add the hand-authored rounds here. Prompts are not sent with their answer key. */
export const QUESTIONS: GameQuestion[] = [];

export function validateQuestions(questions: readonly GameQuestion[]): void {
  if (questions.length < 1) throw new Error("Configure at least one game question before starting.");

  const ids = new Set<string>();
  for (const question of questions) {
    if (!question.id.trim() || ids.has(question.id)) throw new Error(`Question IDs must be unique: ${question.id}`);
    ids.add(question.id);
    if (!question.prompt.trim()) throw new Error(`Question ${question.id} needs a prompt.`);

    if (question.kind === "free_response") {
      if (question.answers.length === 0) throw new Error(`Question ${question.id} needs accepted answers.`);
      const answerNames = new Set<string>();
      for (const answer of question.answers) {
        if (!answer.canonical.trim() || !Number.isFinite(answer.rarity) || answer.rarity < 0) {
          throw new Error(`Question ${question.id} has an invalid accepted answer.`);
        }
        for (const name of [answer.canonical, ...(answer.aliases ?? [])]) {
          const normalized = normalizeAnswer(name);
          if (!normalized) throw new Error(`Question ${question.id} has an empty answer or alias.`);
          if (answerNames.has(normalized)) throw new Error(`Question ${question.id} has a duplicate answer or alias: ${name}`);
          answerNames.add(normalized);
        }
      }
    } else {
      const ids = new Set(question.choices.map(({ id }) => id));
      if (question.choices.length < 2 || ids.size !== question.choices.length || !ids.has(question.correctChoiceId)) {
        throw new Error(`Question ${question.id} needs unique choices and a valid correctChoiceId.`);
      }
    }
  }
}
