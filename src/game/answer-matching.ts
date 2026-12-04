import type { AcceptedAnswer, AnswerMatch } from "./types.js";

/** Normalize formatting only; semantic variants belong in the explicit aliases list. */
export function normalizeAnswer(input: string): string {
  return input
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLocaleLowerCase("en-US")
    .replace(/[^\p{L}\p{N}]+/gu, " ")
    .trim()
    .replace(/\s+/g, " ");
}

interface Candidate {
  answer: AcceptedAnswer;
  normalized: string;
  via: "exact" | "alias";
}

/** Resolve exact names/aliases first, then offer a conservative spelling correction. */
export function matchAnswer(
  input: string,
  answers: readonly AcceptedAnswer[],
): AnswerMatch {
  const normalizedInput = normalizeAnswer(input);
  if (!normalizedInput) return { status: "no_match" };

  const candidates: Candidate[] = [];
  for (const answer of answers) {
    candidates.push({ answer, normalized: normalizeAnswer(answer.canonical), via: "exact" });
    for (const alias of answer.aliases ?? []) {
      candidates.push({ answer, normalized: normalizeAnswer(alias), via: "alias" });
    }
  }

  const exactMatches = candidates.filter((candidate) => candidate.normalized === normalizedInput);
  const exactAnswers = [...new Map(exactMatches.map((candidate) => [candidate.answer.canonical, candidate.answer])).values()];
  if (exactAnswers.length > 1) {
    return { status: "ambiguous", candidates: exactAnswers.map((answer) => answer.canonical) };
  }
  const exact = exactMatches[0];
  if (exact) {
    return {
      status: "matched",
      canonical: exact.answer.canonical,
      tag: exact.answer.tag,
      via: exact.via,
    };
  }

  // Compare each accepted answer once, using its canonical form and aliases.
  // The canonical answer is still returned when an alias is the closest match.
  const ranked = answers
    .map((answer) => ({
      answer,
      distance: Math.min(
        ...[answer.canonical, ...(answer.aliases ?? [])].map((variant) =>
          damerauLevenshtein(normalizedInput, normalizeAnswer(variant)),
        ),
      ),
    }))
    .sort((a, b) => a.distance - b.distance);
  if (ranked.length === 0) return { status: "no_match" };

  const best = ranked[0]!;
  const maxDistance = allowedEditDistance(normalizedInput);
  if (best.distance > maxDistance) return { status: "no_match" };

  const second = ranked[1];
  if (second && second.distance <= maxDistance && second.distance - best.distance < 2) {
    return { status: "ambiguous", candidates: [best.answer.canonical, second.answer.canonical] };
  }

  return {
    status: "matched",
    canonical: best.answer.canonical,
    tag: best.answer.tag,
    via: "correction",
  };
}

function allowedEditDistance(input: string): number {
  const length = input.replace(/\s/g, "").length;
  if (length < 5) return 0;
  if (length < 10) return 1;
  return 2;
}

/** Optimal string alignment distance, including adjacent transpositions. */
function damerauLevenshtein(left: string, right: string): number {
  const a = [...left];
  const b = [...right];
  const matrix = Array.from({ length: a.length + 1 }, () => Array<number>(b.length + 1).fill(0));
  for (let i = 0; i <= a.length; i++) matrix[i]![0] = i;
  for (let j = 0; j <= b.length; j++) matrix[0]![j] = j;

  for (let i = 1; i <= a.length; i++) {
    for (let j = 1; j <= b.length; j++) {
      const cost = a[i - 1] === b[j - 1] ? 0 : 1;
      matrix[i]![j] = Math.min(
        matrix[i - 1]![j]! + 1,
        matrix[i]![j - 1]! + 1,
        matrix[i - 1]![j - 1]! + cost,
      );
      if (i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) {
        matrix[i]![j] = Math.min(matrix[i]![j]!, matrix[i - 2]![j - 2]! + 1);
      }
    }
  }
  return matrix[a.length]![b.length]!;
}
