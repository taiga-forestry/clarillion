export type AnswerTag = "common" | "rare" | "deep-cut" | "clarillion";

export interface AcceptedAnswer {
  /** The answer displayed in results and used as its stable identity. */
  canonical: string;
  /** Optional alternate spellings, abbreviations, or common names. */
  aliases?: readonly string[];
  /** Author-defined answer category. */
  tag: AnswerTag;
}

export interface FreeResponseQuestion {
  kind: "free_response";
  id: string;
  prompt: string;
  imageUrl?: string;
  /** Optional override for the default turn duration, in milliseconds. */
  timeLimitMs?: number;
  answers: AcceptedAnswer[];
}

export interface MultipleChoiceQuestion {
  kind: "multiple_choice";
  id: string;
  prompt: string;
  imageUrl?: string;
  /** Optional override for the default turn duration, in milliseconds. */
  timeLimitMs?: number;
  choices: Array<{ id: string; text: string }>;
  correctChoiceId: string;
}

export type GameQuestion = FreeResponseQuestion | MultipleChoiceQuestion;

export type AnswerMatch =
  | { status: "matched"; canonical: string; tag: AnswerTag; via: "exact" | "alias" | "correction" }
  | { status: "no_match" }
  | { status: "ambiguous"; candidates: string[] };
