import type { AnswerTag, GameQuestion } from "./types.js";
import { normalizeAnswer } from "./answer-matching.js";

const ANSWER_TAGS = new Set<AnswerTag>(["common", "rare", "deep-cut", "clarillion"]);

/** Replace these demo rounds with the hand-authored game set. Answer keys are never sent to clients. */
export const QUESTIONS: GameQuestion[] = [
  // ========= MULTIPLE CHOICE =========
  {
    kind: "multiple_choice",
    id: "fav-meal",
    prompt: "What is Claire's favorite meal to cook?",
    imageUrl: "https://images.unsplash.com/photo-1512621776951-a57141f2eefd?auto=format&fit=crop&w=1200&q=85",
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
    imageUrl: "https://images.unsplash.com/photo-1508700115892-45ecd05ae2ad?auto=format&fit=crop&w=1200&q=85",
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
    imageUrl: "https://images.unsplash.com/photo-1497366754035-f200968a6e72?auto=format&fit=crop&w=1200&q=85",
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
    imageUrl: "https://images.unsplash.com/photo-1580582932707-520aed937b7b?auto=format&fit=crop&w=1200&q=85",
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
    imageUrl: "https://images.unsplash.com/photo-1464349095431-e9a21285b5f3?auto=format&fit=crop&w=1200&q=85",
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
    imageUrl: "https://images.unsplash.com/photo-1508804185872-d7badad00f7d?auto=format&fit=crop&w=1200&q=85",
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
    imageUrl: "https://images.unsplash.com/photo-1501386761578-eac5c94b800a?auto=format&fit=crop&w=1200&q=85",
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
    id: "camera-roll",
    prompt: "As of yesterday, how many photos did Claire have in her phone camera roll?",
    imageUrl: "https://images.unsplash.com/photo-1516035069371-29a1b244cc32?auto=format&fit=crop&w=1200&q=85",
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
    imageUrl: "https://images.unsplash.com/photo-1542291026-7eec264c27ff?auto=format&fit=crop&w=1200&q=85",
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

      // clarillion!
      { canonical: "Onitsuka Tigers", aliases: ["Tigers", "Onitsuka"], tag: "clarillion" },
    ]
  },
  {
    kind: "free_response",
    id: "halloween-frq",
    prompt: "Name a costume Claire has ever worn for Halloween.",
    imageUrl: "https://images.unsplash.com/photo-1519389950473-47ba0277781c?auto=format&fit=crop&w=1200&q=85",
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
      { canonical: "Winnie the Pooh", aliases: ["Winnie", "Pooh"], tag: "clarillion" },
    ]
  },
  {
    kind: "free_response",
    id: "electrical-device-frq",
    prompt: "Name an electrical device that Claire personally owns.",
    imageUrl: "https://images.unsplash.com/photo-1509557965875-b88c97052f0e?auto=format&fit=crop&w=1200&q=85",
    answers: [
      // common
      { canonical: "iPhone", aliases: ["iPhone 14", "iPhone 14 Pro", "Mobile Phone", "Phone", "Cell Phone"], tag: "common" },
      { canonical: "MacBook", aliases: ["Laptop", "MacBook Pro", "Computer", "Work Laptop", "Work Computer"], tag: "common" },
      { canonical: "AirPods", aliases: ["Earbuds", "AirPods Pro", "AirPods Pro 3", "AirPods Pro 2", "Clairpods"], tag: "common" },
      { canonical: "Lamp", aliases: ["Light", "Night Light"], tag: "common" },

      // rare
      { canonical: "Digital Camera", aliases: ["Kodak", "Digi", "Kodak Camera", "Kodak Digi", "Kodak PixPro FZ55", "Kodak PixPro"], tag: "rare" },
      { canonical: "Headphones", aliases: ["Sony XM4", "Sony Headphones"], tag: "rare" },
      { canonical: "Hairdryer", aliases: [], tag: "rare" },
      { canonical: "iPad", aliases: ["iPad Air", "iPad Pro"], tag: "rare" },
      { canonical: "Kindle", aliases: ["Amazon Kindle"], tag: "rare" },
      { canonical: "Speaker", aliases: ["Portable Speaker"], tag: "rare" },
      { canonical: "Rice Cooker", aliases: [], tag: "rare" },
      { canonical: "Air Fryer", aliases: [], tag: "rare" },
      { canonical: "Vacuum", aliases: [], tag: "deep-cut" },

      // deep cut
      { canonical: "Frog Light", aliases: ["Frog Lamp", "Frog"], tag: "deep-cut" },
      { canonical: "Nebula Light", aliases: ["Nebula Lamp", "Sunset Lamp", "Astronaut Lamp", "Galaxy Lamp"], tag: "deep-cut" },
      { canonical: "Apple Pencil", aliases: [], tag: "deep-cut" },
      { canonical: "DJI Osmo Pocket 3", aliases: ["DJI", "Osmo Pocket", "Osmo Pocket 3", "DJI Osmo Pocket", "DJI Camera", "Gimbal Camera"], tag: "deep-cut" },
      { canonical: "Dyson Airwrap", aliases: ["Dyson", "Airwrap"], tag: "deep-cut" },
      { canonical: "Air Purifier", aliases: [], tag: "deep-cut" },
      { canonical: "Space Heater", aliases: [], tag: "deep-cut" },
      { canonical: "Camcorder", aliases: ["Video Recorder"], tag: "deep-cut" },
      { canonical: "AirTag", aliases: [], tag: "deep-cut" },
      { canonical: "Vanity Mirror", aliases: ["Vanity"], tag: "deep-cut" },

      // clarillion!
      { canonical: "Pumpkin Light", aliases: [], tag: "clarillion" },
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
