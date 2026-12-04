import test from "node:test";
import assert from "node:assert/strict";
import {
  matchAnswer, normalizeAnswer, isCorrectChoice, createTimedTurn, remainingMs, isWithinTurn,
  createRoom, startNextTurn, closeTurn, closeTurnIfExpired, scoreSubmission,
  QUESTIONS, validateQuestions,
} from "../dist/index.js";

const answers = [
  { canonical: "Axolotl", aliases: ["Mexican walking fish"], tag: "clarillion" },
  { canonical: "Salamander", aliases: ["newt"], tag: "common" },
  { canonical: "Aardvark", tag: "deep-cut" },
];

test("normalizes case, accents, punctuation, and whitespace", () => {
  assert.equal(normalizeAnswer("  CAFÉ—AU   LAIT! "), "cafe au lait");
});

test("matches canonical answers and explicit aliases", () => {
  assert.deepEqual(matchAnswer("AXOLOTL", answers), {
    status: "matched", canonical: "Axolotl", tag: "clarillion", via: "exact",
  });
  assert.deepEqual(matchAnswer("Mexican walking fish", answers), {
    status: "matched", canonical: "Axolotl", tag: "clarillion", via: "alias",
  });
});

test("corrects a clear typo", () => {
  assert.deepEqual(matchAnswer("axolotll", answers), {
    status: "matched", canonical: "Axolotl", tag: "clarillion", via: "correction",
  });
});

test("corrects a clear typo in an alias", () => {
  assert.deepEqual(matchAnswer("Mexican walkng fish", answers), {
    status: "matched", canonical: "Axolotl", tag: "clarillion", via: "correction",
  });
});

test("returns no match for unrelated input", () => {
  assert.deepEqual(matchAnswer("spaceship", answers), { status: "no_match" });
});

test("ships a valid demo set with a correctable free-response answer", () => {
  validateQuestions(QUESTIONS);
  assert.equal(QUESTIONS.length, 4);
  assert.deepEqual(matchAnswer("Januarry", QUESTIONS[0].answers), {
    status: "matched", canonical: "January", tag: "common", via: "correction",
  });
});

test("grades only a listed correct multiple choice option", () => {
  const question = {
    kind: "multiple_choice",
    id: "q1",
    prompt: "Pick one",
    choices: [{ id: "a", text: "A" }, { id: "b", text: "B" }],
    correctChoiceId: "b",
  };
  assert.equal(isCorrectChoice(question, "b"), true);
  assert.equal(isCorrectChoice(question, "a"), false);
  assert.equal(isCorrectChoice(question, "missing"), false);
});

test("calculates a shared turn deadline and rejects late answers", () => {
  const turn = createTimedTurn(1_000, 20_000);
  assert.deepEqual(turn, { startedAtMs: 1_000, deadlineAtMs: 21_000 });
  assert.equal(remainingMs(turn, 8_000), 13_000);
  assert.equal(isWithinTurn(turn, 20_999), true);
  assert.equal(isWithinTurn(turn, 21_000), false);
});

test("starts a turn, closes it on expiry, and advances only from results", () => {
  const room = createRoom("K7P2");
  const firstTurn = startNextTurn(room, 2, 1_000, 25_000);
  assert.equal(firstTurn.phase, "question");
  assert.equal(firstTurn.questionIndex, 0);
  assert.equal(firstTurn.deadlineAtMs, 26_000);
  assert.equal(closeTurnIfExpired(firstTurn, 25_999), firstTurn);
  const results = closeTurnIfExpired(firstTurn, 26_000);
  assert.equal(results.phase, "results");
  const secondTurn = startNextTurn(results, 2, 30_000, 25_000);
  assert.equal(secondTurn.questionIndex, 1);
  assert.equal(startNextTurn(closeTurn(secondTurn), 2, 60_000, 25_000).phase, "finished");
  assert.equal(closeTurn(firstTurn).phase, "results");
});

test("scores free response from its tag and multiple choice by timing", () => {
  const free = scoreSubmission(
    { kind: "free_response", id: "f1", prompt: "Name one", answers },
    "player-1", "AXOLOTL", 1_000,
  );
  assert.equal(free.pointsAwarded, 230);
  assert.equal(free.tag, "clarillion");
  assert.equal(free.canonicalAnswer, "Axolotl");

  const multipleChoice = scoreSubmission(
    {
      kind: "multiple_choice", id: "m1", prompt: "Pick one",
      choices: [{ id: "a", text: "A" }, { id: "b", text: "B" }], correctChoiceId: "b",
    },
    "player-1", "b", 1_000,
  );
  assert.equal(multipleChoice.correct, true);
  assert.equal(multipleChoice.pointsAwarded, 100);

  const atDeadline = scoreSubmission(
    {
      kind: "multiple_choice", id: "m2", prompt: "Pick one",
      choices: [{ id: "a", text: "A" }, { id: "b", text: "B" }], correctChoiceId: "b",
    },
    "player-1", "b", 10_000, { startedAtMs: 0, deadlineAtMs: 10_000 },
  );
  assert.equal(atDeadline.pointsAwarded, 20);
});

// ====== personal tests ======

test("waaa", () => {
  // FIXME
})
