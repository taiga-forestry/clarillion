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
  // ========= MULTIPLE CHOICE =========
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
  // ========= FREE RESPONSE =========
  {
    kind: "free_response",
    id: "shoes-frq",
    prompt: "Name a pair of shoes that Claire owns.",
    answers: [
      // common
      { canonical: "Sneakers", aliases: [], tag: "common" },
      { canonical: "Heels", aliases: [], tag: "common" },

      // rare
      { canonical: "Nike Sneakers", aliases: ["Nike", "Nikes", "Nike Airmax", "Nike Airmaxes", "Airmax", "Airmaxes"], tag: "rare" },
      { canonical: "Slippers", aliases: [], tag: "rare" },
      { canonical: "Flats", aliases: [], tag: "rare" },
      { canonical: "Black Boots", aliases: ["Boots"], tag: "rare" },
      { canonical: "Black Heels", aliases: [], tag: "rare" },

      // deep cut
      { canonical: "Crocs", aliases: [], tag: "deep-cut" },
      { canonical: "Dolce Vita Flats", aliases: ["Dolce Vita", "Dolce Vitas", "Black Flats", "White Flats"], tag: "deep-cut" },
      { canonical: "Speedcats", aliases: ["Puma", "Pumas", "Silver Pumas"], tag: "deep-cut" },
      { canonical: "Tall Brown Boots", aliases: ["Brown Boots"], tag: "deep-cut" },
      { canonical: "Speedcats", aliases: ["Puma", "Pumas", "Silver Pumas"], tag: "deep-cut" },
      { canonical: "Speedcats", aliases: ["Puma", "Pumas", "Silver Pumas"], tag: "deep-cut" },

      // clarillion!
      { canonical: "Onitsuka Tigers", aliases: ["Tigers", "Onitsuka"], tag: "clarillion" },
    ]
  },
  {
    kind: "free_response",
    id: "halloween-frq",
    prompt: "Name a costume Claire has ever worn for Halloween.",
    answers: [
      // common
      { canonical: "Other Mother (Coraline)", aliases: ["Other Mother", "Coraline"], tag: "common" },

      // rare
      { canonical: "Tricky (Subway Surfers)", aliases: ["Subway Surfer", "Subway Surfers", "Subway Surfer Girl", "Subway Surfers Girl", "Tricky"], tag: "rare" },
      { canonical: "Toucan Sam (Fruit Loops)", aliases: ["Sam", "Toucan", "Toucan Sam", "Fruit Loop", "Fruit Loops", "Blue Bird", "Cereal"], tag: "rare" },
      { canonical: "Bee", aliases: ["Insect", "Insects", "Bug", "Bugs"], tag: "rare" },
      { canonical: "Deer", aliases: [], tag: "rare" },
      { canonical: "Fairy", aliases: [], tag: "rare" },

      // deep cut
      { canonical: "Eve (WALL-E)", aliases: ["WALL-E", "Eve"], tag: "deep-cut" },
      { canonical: "Sadness (Inside Out)", aliases: ["Sadness", "Inside Out"], tag: "deep-cut" },
      { canonical: "Queen of Hearts", aliases: [], tag: "deep-cut" },
      { canonical: "Mei (Avatar the Last Airbender)", aliases: ["Mei", "ATLA", "Avatar", "Avatar the Last Airbender"], tag: "deep-cut" },
      { canonical: "The B in BNPL", aliases: ["B", "BNPL", "BNPL Letters", "B in BNPL"], tag: "deep-cut" },
      { canonical: "The B in RGB", aliases: ["RGB", "Colors", "RGB Colors", "B in RGB"], tag: "deep-cut" },
      { canonical: "Puss in Boots", aliases: ["Puss", "Shrek"], tag: "deep-cut" },
      { canonical: "Mean Girls", aliases: ["Regina George", "Regina"], tag: "deep-cut" },
      { canonical: "Purple Fairy", aliases: [], tag: "deep-cut" },
      { canonical: "Avocado", aliases: [], tag: "deep-cut" },
      { canonical: "Sushi", aliases: [], tag: "deep-cut" },

      // clarillion!
      { canonical: "Winnie the Pooh", aliases: ["Winnie", "Pooh"], tag: "deep-cut" },
    ]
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
