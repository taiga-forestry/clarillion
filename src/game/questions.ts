import type { GameQuestion } from "./types.js";
import { normalizeAnswer } from "./answer-matching.js";

/** Replace these demo rounds with the hand-authored game set. Answer keys are never sent to clients. */
export const QUESTIONS: GameQuestion[] = [
  {
    kind: "free_response",
    id: "demo-month",
    prompt: "Name a month of the year.",
    answers: [
      { canonical: "January", aliases: ["Jan"], rarity: 30 },
      { canonical: "February", aliases: ["Feb"], rarity: 50 },
      { canonical: "March", aliases: ["Mar"], rarity: 65 },
      { canonical: "April", aliases: ["Apr"], rarity: 80 },
      { canonical: "May", rarity: 30 },
      { canonical: "June", aliases: ["Jun"], rarity: 40 },
      { canonical: "July", aliases: ["Jul"], rarity: 45 },
      { canonical: "August", aliases: ["Aug"], rarity: 55 },
      { canonical: "September", aliases: ["Sep", "Sept"], rarity: 75 },
      { canonical: "October", aliases: ["Oct"], rarity: 80 },
      { canonical: "November", aliases: ["Nov"], rarity: 70 },
      { canonical: "December", aliases: ["Dec"], rarity: 85 },
    ],
  },
    {
    kind: "free_response",
    id: "demo-month-2",
    prompt: "Name a month of the year.",
    answers: [
      { canonical: "January", aliases: ["Jan"], rarity: 30 },
      { canonical: "February", aliases: ["Feb"], rarity: 50 },
      { canonical: "March", aliases: ["Mar"], rarity: 65 },
      { canonical: "April", aliases: ["Apr"], rarity: 80 },
      { canonical: "May", rarity: 30 },
      { canonical: "June", aliases: ["Jun"], rarity: 40 },
      { canonical: "July", aliases: ["Jul"], rarity: 45 },
      { canonical: "August", aliases: ["Aug"], rarity: 55 },
      { canonical: "September", aliases: ["Sep", "Sept"], rarity: 75 },
      { canonical: "October", aliases: ["Oct"], rarity: 80 },
      { canonical: "November", aliases: ["Nov"], rarity: 70 },
      { canonical: "December", aliases: ["Dec"], rarity: 85 },
    ],
  },
    {
    kind: "free_response",
    id: "demo-month-3",
    prompt: "Name a month of the year.",
    answers: [
      { canonical: "January", aliases: ["Jan"], rarity: 30 },
      { canonical: "February", aliases: ["Feb"], rarity: 50 },
      { canonical: "March", aliases: ["Mar"], rarity: 65 },
      { canonical: "April", aliases: ["Apr"], rarity: 80 },
      { canonical: "May", rarity: 30 },
      { canonical: "June", aliases: ["Jun"], rarity: 40 },
      { canonical: "July", aliases: ["Jul"], rarity: 45 },
      { canonical: "August", aliases: ["Aug"], rarity: 55 },
      { canonical: "September", aliases: ["Sep", "Sept"], rarity: 75 },
      { canonical: "October", aliases: ["Oct"], rarity: 80 },
      { canonical: "November", aliases: ["Nov"], rarity: 70 },
      { canonical: "December", aliases: ["Dec"], rarity: 85 },
    ],
  },
  {
    kind: "multiple_choice",
    id: "demo-largest-planet",
    prompt: "Which planet is largest by diameter?",
    choices: [
      { id: "earth", text: "Earth" },
      { id: "jupiter", text: "Jupiter" },
      { id: "mars", text: "Mars" },
      { id: "saturn", text: "Saturn" },
    ],
    correctChoiceId: "jupiter",
  },
];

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
