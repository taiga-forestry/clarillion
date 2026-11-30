export interface AcceptedAnswer {
  /** The answer displayed in results and used as its stable identity. */
  canonical: string;
  /** Optional alternate spellings, abbreviations, or common names. */
  aliases?: string[];
  /** Author-defined score or rarity value. */
  rarity: number;
}

export interface FreeResponseQuestion {
  kind: "free_response";
  id: string;
  prompt: string;
  answers: AcceptedAnswer[];
}

export interface MultipleChoiceQuestion {
  kind: "multiple_choice";
  id: string;
  prompt: string;
  choices: Array<{ id: string; text: string }>;
  correctChoiceId: string;
}

export type GameQuestion = FreeResponseQuestion | MultipleChoiceQuestion;

export type AnswerMatch =
  | { status: "matched"; canonical: string; rarity: number; via: "exact" | "alias" | "correction" }
  | { status: "no_match" }
  | { status: "ambiguous"; candidates: string[] };
