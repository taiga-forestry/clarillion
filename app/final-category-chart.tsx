import type { Submission } from "../src/game/room-types.js";

type Category = "common" | "rare" | "deep-cut" | "clarillion" | "correct" | "incorrect";

const CATEGORIES: Array<{ id: Category; label: string }> = [
  { id: "common", label: "Common" },
  { id: "rare", label: "Rare" },
  { id: "deep-cut", label: "Deep Cut" },
  { id: "clarillion", label: "Clarillion" },
  { id: "correct", label: "Correct" },
  { id: "incorrect", label: "Incorrect / No Answer" },
];

export function FinalCategoryChart({ submissions, questionCount }: { submissions: Submission[]; questionCount: number }) {
  const counts: Record<Category, number> = {
    common: 0,
    rare: 0,
    "deep-cut": 0,
    clarillion: 0,
    correct: 0,
    incorrect: 0,
  };

  for (const submission of submissions) {
    if (submission.kind === "multiple_choice") {
      counts[submission.correct ? "correct" : "incorrect"] += 1;
    } else if (submission.rarity < 40) {
      counts.common += 1;
    } else if (submission.rarity < 60) {
      counts.rare += 1;
    } else if (submission.rarity < 75) {
      counts["deep-cut"] += 1;
    } else {
      counts.clarillion += 1;
    }
  }
  counts.incorrect += Math.max(0, questionCount - submissions.length);
  const maxCount = Math.max(1, ...Object.values(counts));

  return (
    <section className="final-category-chart" aria-label="Your response categories">
      <h3>YOUR RESPONSES</h3>
      <ul>
        {CATEGORIES.map(({ id, label }) => (
          <li className={`category-row category-${id}`} key={id}>
            <span className="category-label">{label}</span>
            <span className="category-track" aria-hidden="true"><span style={{ width: `${(counts[id] / maxCount) * 100}%` }} /></span>
            <strong aria-label={`${label}: ${counts[id]}`}>{counts[id]}</strong>
          </li>
        ))}
      </ul>
    </section>
  );
}
