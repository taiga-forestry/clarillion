"use client";

import { useState } from "react";
import type { PublicQuestion } from "../src/game/room-types.js";

const RARITY_ORDER = ["common", "rare", "deep-cut", "clarillion"] as const;
const RARITY_LABELS: Record<(typeof RARITY_ORDER)[number], string> = {
  common: "Common",
  rare: "Rare",
  "deep-cut": "Deep cut",
  clarillion: "Clarillion",
};

export function QuestionReview({ questions }: { questions: PublicQuestion[] }) {
  const [openQuestionId, setOpenQuestionId] = useState<string | null>(null);

  return (
    <section className="panel question-review-panel" aria-labelledby="question-review-title">
      <div className="section-heading">
        <div>
          <p className="eyebrow">GAME RECAP</p>
          <h2 id="question-review-title">All questions</h2>
        </div>
        <span className="count-badge">{questions.length}</span>
      </div>
      <p className="muted question-review-intro">Open a question to see its answer.</p>
      <div className="question-review-list">
        {questions.map((question, index) => {
          const isOpen = openQuestionId === question.id;
          const answer = question.kind === "free_response" ? null : question.choices?.find((choice) => choice.id === question.correctChoiceId)?.text;
          const answersByRarity = question.kind === "free_response"
            ? RARITY_ORDER.map((tag) => ({ tag, answers: (question.acceptedAnswers ?? []).filter((acceptedAnswer) => acceptedAnswer.tag === tag) })).filter(({ answers }) => answers.length > 0)
            : [];

          return (
            <div className={`question-review-item${isOpen ? " open" : ""}`} key={question.id}>
              <button
                type="button"
                className="question-review-trigger"
                aria-expanded={isOpen}
                onClick={() => setOpenQuestionId(isOpen ? null : question.id)}
              >
                <span className="question-review-number">{index + 1}</span>
                <span className="question-review-prompt">{question.prompt}</span>
                <span className="question-review-chevron" aria-hidden="true">{isOpen ? "−" : "+"}</span>
              </button>
              {isOpen && <div className="question-review-answer">
                {question.kind === "free_response" ? answersByRarity.length > 0 ? (
                  <div className="question-review-rarities">
                    {answersByRarity.map(({ tag, answers }) => <div className="question-review-rarity" key={tag}><span>{RARITY_LABELS[tag]}</span><strong>{answers.map(({ text }) => text).join(" / ")}</strong></div>)}
                  </div>
                ) : <strong>No answer configured</strong> : <div className="question-review-rarity"><span>Correct answer</span><strong>{answer ?? "No answer configured"}</strong></div>}
              </div>}
            </div>
          );
        })}
      </div>
    </section>
  );
}
