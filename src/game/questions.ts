import type { AnswerTag, GameQuestion } from "./types.js";
import { normalizeAnswer } from "./answer-matching.js";

const ANSWER_TAGS = new Set<AnswerTag>(["common", "rare", "deep-cut", "clarillion"]);

// const MONTH_ANSWERS = [
//   { canonical: "January", aliases: ["Jan"], tag: "common" },
//   { canonical: "February", aliases: ["Feb"], tag: "rare" },
//   { canonical: "March", aliases: ["Mar"], tag: "deep-cut" },
//   { canonical: "April", aliases: ["Apr"], tag: "clarillion" },
//   { canonical: "May", tag: "common" },
//   { canonical: "June", aliases: ["Jun"], tag: "rare" },
//   { canonical: "July", aliases: ["Jul"], tag: "rare" },
//   { canonical: "August", aliases: ["Aug"], tag: "rare" },
//   { canonical: "September", aliases: ["Sep", "Sept"], tag: "clarillion" },
//   { canonical: "October", aliases: ["Oct"], tag: "clarillion" },
//   { canonical: "November", aliases: ["Nov"], tag: "deep-cut" },
//   { canonical: "December", aliases: ["Dec"], tag: "clarillion" },
// ] as const;

// {
//   kind: "free_response",
//   id: "demo-month",
//   prompt: "Name a month of the year.",
//   answers: [...MONTH_ANSWERS],
// },

/** Replace these demo rounds with the hand-authored game set. Answer keys are never sent to clients. */
export const QUESTIONS: GameQuestion[] = [
  {
    kind: "multiple_choice",
    id: "fav-meal",
    prompt: "What is Claire's favorite meal to cook?",
    choices: [
      { id: "salmon", text: "Salmon Bowl" },
      { id: "steak", text: "Steak" },
      { id: "pasta", text: "Pesto Pasta" },
      { id: "pork", text: "Pork Belly" },
    ],
    correctChoiceId: "salmon",
  },
  {
    kind: "multiple_choice",
    id: "dance-group",
    prompt: "Which of these was a dance group Claire was NOT in at Brown?",
    choices: [
      { id: "moli", text: "Moli" },
      { id: "impulse", text: "Impulse" },
      { id: "attitude", text: "Attitude" },
      { id: "fusion", text: "Fusion" },
    ],
    correctChoiceId: "attitude",
  },
  {
    kind: "multiple_choice",
    id: "affirm-team",
    prompt: "What is the name of Claire's team at her company, Affirm?",
    choices: [
      { id: "payments", text: "Payments Integration" },
      { id: "upfunnel", text: "Upfunnel" },
      { id: "checkout", text: "Checkout Experience" },
      { id: "loans", text: "Loan Origination" },
    ],
    correctChoiceId: "upfunnel",
  },
  {
    kind: "multiple_choice",
    id: "high-school",
    prompt: "What is the name of Claire's high school?",
    choices: [
      { id: "tesla", text: "Tesla STEM" },
      { id: "interlake", text: "Interlake" },
      { id: "redmond", text: "Redmond High School" },
      { id: "sss", text: "Seattle School of Science" },
    ],
    correctChoiceId: "tesla",
  },
  {
    kind: "multiple_choice",
    id: "bday-date",
    prompt: "What date is Claire's birthday?",
    choices: [
      { id: "11.26", text: "Nov 26" },
      { id: "11.28", text: "Nov 28" },
      { id: "12.04", text: "Dec 4" },
      { id: "12.05", text: "Dec 5" },
    ],
    correctChoiceId: "11.28",
  },
  {
    kind: "multiple_choice",
    id: "chinese-name",
    prompt: "Which one is Claire's Chinese name?",
    choices: [
      { id: "xin-qi", text: "杨欣琪 (Yang Xin Qi)" },
      { id: "mei-ling", text: "杨美玲 (Yang Mei Ling)" },
      { id: "xiu-ying", text: "杨秀英 (Yang Xiu Ying)" },
      { id: "xin-lei", text: "杨欣蕾 (Yang Xin Lei)" },
    ],
    correctChoiceId: "xin-lei",
  },
  {
    kind: "multiple_choice",
    id: "first-concert",
    prompt: "Which artist did Claire see at her first concert?",
    choices: [
      { id: "joji", text: "Joji" },
      { id: "ricky", text: "Ricky Montgomery" },
      { id: "mitski", text: "Mitski" },
      { id: "rodrigo", text: "Olivia Rodrigo" },
    ],
    correctChoiceId: "ricky",
  },
  {
    kind: "multiple_choice",
    id: "number of ",
    prompt: "As of yesterday, how many photos did Claire have in her phone camera roll?",
    choices: [
      { id: "51942", text: "51,942" },
      { id: "59869", text: "59,869" },
      { id: "67309", text: "67,309" },
      { id: "70587", text: "70,587" },
    ],
    correctChoiceId: "70587",
  },
  // {
  //   kind: "multiple_choice",
  //   id: "expensive-clothing",
  //   prompt: "What is Claire's most expensive piece of clothing?",
  //   choices: [
  //     { id: "earth", text: "Earth" },
  //     { id: "jupiter", text: "Jupiter" },
  //     { id: "mars", text: "Mars" },
  //     { id: "saturn", text: "Saturn" },
  //   ],
  //   correctChoiceId: "jupiter",
  // },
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
        if (!answer.canonical.trim() || !ANSWER_TAGS.has(answer.tag)) {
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
