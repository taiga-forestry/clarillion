import type { PublicQuestion, Submission } from "../src/game/room-types.js";

type RoundCategory = "common" | "rare" | "deep-cut" | "clarillion" | "correct" | "incorrect" | "no-answer" | "choice";
type Bar = { id: string; label: string; count: number; styleCategory?: RoundCategory; correct?: boolean };

export function RoundCategoryChart({ question, results, playerCount, onStartNext, busy = false, turnStartedAtMs }: {
  question: PublicQuestion | null;
  results: Submission[];
  playerCount: number;
  onStartNext?: () => void;
  busy?: boolean;
  turnStartedAtMs: number | null;
}) {
  if (!question) return null;

  let bars: Bar[];
  if (question.kind === "multiple_choice") {
    const choiceResults = results.filter((result) => result.kind === "multiple_choice");
    bars = question.choices?.map((choice) => ({
      id: choice.id,
      label: choice.text,
      count: choiceResults.filter((result) => result.kind === "multiple_choice" && result.choiceId === choice.id).length,
      styleCategory: "choice",
      correct: question.correctChoiceId === choice.id,
    })) ?? [];
  } else {
    const counts: Record<"common" | "rare" | "deep-cut" | "clarillion", number> = {
      common: 0,
      rare: 0,
      "deep-cut": 0,
      clarillion: 0,
    };
    for (const result of results) {
      if (result.kind !== "free_response") continue;
      if (result.rarity < 40) counts.common += 1;
      else if (result.rarity < 60) counts.rare += 1;
      else if (result.rarity < 75) counts["deep-cut"] += 1;
      else counts.clarillion += 1;
    }
    bars = [
      { id: "common", label: "Common", count: counts.common },
      { id: "rare", label: "Rare", count: counts.rare },
      { id: "deep-cut", label: "Deep Cut", count: counts["deep-cut"] },
      { id: "clarillion", label: "Clarillion", count: counts.clarillion },
      { id: "no-answer", label: "Incorrect / No Answer", count: Math.max(0, playerCount - results.length) },
    ];
  }

  const maxCount = Math.max(1, ...bars.map(({ count }) => count));
  const shoutouts: string[] = [];
  const joinNames = (names: string[]) => names.length < 2
    ? names[0] ?? ""
    : `${names.slice(0, -1).join(", ")} and ${names[names.length - 1]}`;

  if (question.kind === "multiple_choice" && turnStartedAtMs !== null) {
    const correctAnswers = results.filter((result) => result.kind === "multiple_choice" && result.correct);
    if (correctAnswers.length > 0) {
      const fastestAt = Math.min(...correctAnswers.map(({ receivedAtMs }) => receivedAtMs));
      const fastestNames = correctAnswers.filter(({ receivedAtMs }) => receivedAtMs === fastestAt).map(({ playerId }) => playerId);
      const elapsedSeconds = Math.max(0, (fastestAt - turnStartedAtMs) / 1000).toFixed(1).replace(/\.0$/, "");
      shoutouts.push(`Shoutout to ${joinNames(fastestNames)} for answering correctly within ${elapsedSeconds} s!`);
    }
  } else if (question.kind === "free_response") {
    const clarillionNames = results.filter((result) => result.kind === "free_response" && result.rarity >= 75).map(({ playerId }) => playerId);
    const deepCutNames = results.filter((result) => result.kind === "free_response" && result.rarity >= 60 && result.rarity < 75).map(({ playerId }) => playerId);
    if (clarillionNames.length > 0) {
      shoutouts.push(`Shoutout to ${joinNames(clarillionNames)} for getting ${clarillionNames.length === 1 ? "a Clarillion" : "Clarillions"}!`);
    }
    if (deepCutNames.length > 0) {
      shoutouts.push(`Shoutout to ${joinNames(deepCutNames)} for getting ${deepCutNames.length === 1 ? "a Deep Cut" : "Deep Cuts"}!`);
    }
  }

  return (
    <section className="final-category-chart host-round-chart" aria-label="Round response categories">
      <h3>ROUND BREAKDOWN</h3>
      <ul>
        {bars.map(({ id, label, count, styleCategory, correct }) => (
          <li className={`category-row category-${styleCategory ?? id}`} key={id}>
            <span className="category-label">{label}{correct && <small className="correct-choice-tag">✓ Correct</small>}</span>
            <span className="category-track" aria-hidden="true"><span style={{ width: `${(count / maxCount) * 100}%` }} /></span>
            <strong aria-label={`${label}: ${count}`}>{count}</strong>
          </li>
        ))}
      </ul>
      {shoutouts.length > 0 && <div className="round-shoutouts">{shoutouts.map((shoutout) => <p key={shoutout}>{shoutout}</p>)}</div>}
      {onStartNext && <button type="button" className="primary-button round-next-action" onClick={onStartNext} disabled={busy}>{busy ? "Updating…" : "Next question"}</button>}
    </section>
  );
}
