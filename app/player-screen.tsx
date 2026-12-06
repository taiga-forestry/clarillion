"use client";

import Link from "next/link";
import { useEffect, useRef, useState, type FormEvent } from "react";
import type { Submission } from "../src/game/room-types.js";
import { formatCountdown, useCountdown } from "./use-countdown.js";
import { useRoomPoll } from "./room-poll.js";
import { ScoreNumber } from "./score-number.js";
import { Leaderboard } from "./leaderboard.js";
import { FinalCategoryChart } from "./final-category-chart.js";
import { Avatar, AvatarPicker } from "./avatar-picker.js";
import { formatAnswer, readApiError, type StoredPlayer } from "./ui-types.js";

const PLAYER_STORAGE_KEY = "krillion-lite.player";
const ENTRANCE_PHOTOS = [
  { src: "/photos/photo-1.svg", alt: "Placeholder photo 1" },
  { src: "/photos/photo-2.svg", alt: "Placeholder photo 2" },
  { src: "/photos/photo-3.svg", alt: "Placeholder photo 3" },
];

function answerBannerTone(submission: Submission, revealed: boolean): string {
  if (!revealed) return "answer-banner-neutral";
  if (submission.kind === "multiple_choice") return submission.correct ? "answer-banner-correct" : "answer-banner-neutral";
  return `answer-banner-${submission.tag}`;
}

function answerTagLabel(submission: Submission): string | null {
  if (submission.kind === "multiple_choice") return submission.correct ? "Correct" : null;
  return submission.tag === "deep-cut" ? "Deep Cut" : submission.tag[0].toUpperCase() + submission.tag.slice(1);
}

export function PlayerScreen() {
  const [storedPlayer, setStoredPlayer] = useState<StoredPlayer | null>(null);
  const [optimisticLobby, setOptimisticLobby] = useState(false);
  const [roomCode, setRoomCode] = useState("");
  const [name, setName] = useState("");
  const [favoriteMemory, setFavoriteMemory] = useState("");
  const [answer, setAnswer] = useState("");
  const [answerRejected, setAnswerRejected] = useState(false);
  const [answerCorrection, setAnswerCorrection] = useState<{ from: string; to: string } | null>(null);
  const [answerRejectCount, setAnswerRejectCount] = useState(0);
  const [optimisticSubmission, setOptimisticSubmission] = useState<{ questionIndex: number; submission: Submission } | null>(null);
  const [busy, setBusy] = useState(false);
  const [toastMessage, setToastMessage] = useState("");
  const [toastExiting, setToastExiting] = useState(false);
  const [toastError, setToastError] = useState(false);
  const [entrancePhotoIndex, setEntrancePhotoIndex] = useState(0);
  const [questionStartFlash, setQuestionStartFlash] = useState(false);
  const [avatarPickerOpen, setAvatarPickerOpen] = useState(false);
  const [avatarBusy, setAvatarBusy] = useState(false);
  const previousQuestion = useRef<{ phase: string; index: number } | null>(null);
  const previousLeaderboardOrder = useRef<string[]>([]);
  const { snapshot, serverOffsetMs, connectionError } = useRoomPoll(
    storedPlayer?.roomCode ?? "",
    storedPlayer?.playerToken,
  );

  useEffect(() => {
    if (!toastMessage) return;
    setToastExiting(false);
    const exitTimeout = window.setTimeout(() => setToastExiting(true), 2700);
    const removeTimeout = window.setTimeout(() => setToastMessage(""), 3100);
    return () => {
      window.clearTimeout(exitTimeout);
      window.clearTimeout(removeTimeout);
    };
  }, [toastMessage]);

  function showToast(message: string, isError = false) {
    setToastError(isError);
    setToastMessage(message);
  }

  useEffect(() => {
    if (connectionError) showToast(connectionError, true);
  }, [connectionError]);

  useEffect(() => {
    if (storedPlayer) return;
    const interval = window.setInterval(() => {
      setEntrancePhotoIndex((index) => (index + 1) % ENTRANCE_PHOTOS.length);
    }, 5000);
    return () => window.clearInterval(interval);
  }, [storedPlayer]);

  useEffect(() => {
    if (!answerRejected) return;
    const timeout = window.setTimeout(() => {
      setAnswerRejected(false);
    }, 1800);
    return () => window.clearTimeout(timeout);
  }, [answerRejected, answerRejectCount]);

  useEffect(() => {
    try {
      const saved = localStorage.getItem(PLAYER_STORAGE_KEY);
      if (!saved) return;
      const parsed = JSON.parse(saved) as StoredPlayer;
      if (parsed.roomCode && parsed.playerId && parsed.playerToken && parsed.name) {
        setStoredPlayer(parsed);
        setRoomCode(parsed.roomCode);
        setName(parsed.name);
      }
    } catch {
      localStorage.removeItem(PLAYER_STORAGE_KEY);
    }
  }, []);

  useEffect(() => {
    if (snapshot?.room.phase === "results") {
      previousLeaderboardOrder.current = snapshot.players.slice(0, 5).map((player) => player.id);
    }
  }, [snapshot?.room.phase, snapshot?.room.questionIndex, snapshot?.players]);

  useEffect(() => {
    if (!snapshot) return;
    const previous = previousQuestion.current;
    previousQuestion.current = { phase: snapshot.room.phase, index: snapshot.room.questionIndex };
    if (!previous || snapshot.room.phase !== "question" || (previous.phase === "question" && previous.index === snapshot.room.questionIndex)) return;

    setQuestionStartFlash(true);
    const timeout = window.setTimeout(() => setQuestionStartFlash(false), 1000);
    return () => window.clearTimeout(timeout);
  }, [snapshot?.room.phase, snapshot?.room.questionIndex]);

  useEffect(() => {
    if (snapshot) setOptimisticLobby(false);
  }, [snapshot]);
  const deadline = snapshot?.room.phase === "question" ? snapshot.room.deadlineAtMs : null;
  const remainingMs = useCountdown(deadline, serverOffsetMs);
  const remaining = formatCountdown(remainingMs);

  useEffect(() => {
    if (!snapshot || !storedPlayer) return;
    if (snapshot.players.some((player) => player.id === storedPlayer.playerId)) return;

    localStorage.removeItem(PLAYER_STORAGE_KEY);
    setStoredPlayer(null);
    setOptimisticSubmission(null);
    setAnswer("");
    setAnswerRejected(false);
    setAnswerCorrection(null);
    showToast("The game was reset. Please join again.");
  }, [snapshot, storedPlayer]);

  async function join(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setBusy(true);
    setToastMessage("");
    try {
      const response = await fetch("/api/room/join", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ roomCode, name, favoriteMemory }),
      });
      if (!response.ok) throw new Error(await readApiError(response));
      const result = await response.json() as { player: { id: string; name: string }; playerToken: string };
      const player: StoredPlayer = {
        roomCode: roomCode.trim().toLocaleUpperCase("en-US"),
        playerId: result.player.id,
        playerToken: result.playerToken,
        name: result.player.name,
      };
      localStorage.setItem(PLAYER_STORAGE_KEY, JSON.stringify(player));
      setOptimisticSubmission(null);
      setOptimisticLobby(true);
      setStoredPlayer(player);
      showToast("You joined the room.");
    } catch (error) {
      showToast(error instanceof Error ? error.message : "Could not join the room.", true);
    } finally {
      setBusy(false);
    }
  }

  async function submitAnswer(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!storedPlayer || !snapshot) return;
    setBusy(true);
    setToastMessage("");
    setAnswerRejected(false);
    setAnswerCorrection(null);
    try {
      const response = await fetch(`/api/room/${encodeURIComponent(storedPlayer.roomCode)}/answer`, {
        method: "POST",
        headers: { "Content-Type": "application/json", "x-player-token": storedPlayer.playerToken },
        body: JSON.stringify({ questionIndex: snapshot.room.questionIndex, answer }),
      });
      const result = await response.json() as { status?: string; candidates?: string[]; submission?: Submission; suggestion?: Submission; error?: string };
      if (!response.ok) throw new Error(result.error ?? `Request failed (${response.status})`);
      if (result.status === "correction_suggested" && result.suggestion?.kind === "free_response") {
        setAnswer(result.suggestion.canonicalAnswer);
        setAnswerCorrection({ from: result.suggestion.rawAnswer, to: result.suggestion.canonicalAnswer });
      } else if (result.status === "no_match") {
        setAnswerRejected(snapshot.question?.kind === "free_response");
        if (snapshot.question?.kind === "free_response") setAnswerRejectCount((count) => count + 1);
      } else if (result.status === "ambiguous") {
        setAnswerRejected(snapshot.question?.kind === "free_response");
        if (snapshot.question?.kind === "free_response") setAnswerRejectCount((count) => count + 1);
      } else {
        setAnswerRejected(false);
        setToastMessage("");
        if (result.status === "accepted" && result.submission) {
          setOptimisticSubmission({ questionIndex: snapshot.room.questionIndex, submission: result.submission });
          if (result.submission.kind === "free_response" && result.submission.matchedVia === "correction") {
            setAnswer(result.submission.canonicalAnswer);
            setAnswerCorrection({ from: result.submission.rawAnswer, to: result.submission.canonicalAnswer });
          } else {
            setAnswer("");
          }
        }
      }
    } catch (error) {
      showToast(error instanceof Error ? error.message : "Could not submit your answer.", true);
    } finally {
      setBusy(false);
    }
  }

  async function chooseAvatar(avatarUrl: string) {
    if (!storedPlayer) return;
    setAvatarBusy(true);
    try {
      const response = await fetch(`/api/room/${encodeURIComponent(storedPlayer.roomCode)}/avatar`, {
        method: "POST",
        headers: { "Content-Type": "application/json", "x-player-token": storedPlayer.playerToken },
        body: JSON.stringify({ avatarUrl }),
      });
      if (!response.ok) throw new Error(await readApiError(response));
      setAvatarPickerOpen(false);
      showToast("Avatar updated.");
    } catch (error) {
      showToast(error instanceof Error ? error.message : "Could not update your avatar.", true);
    } finally {
      setAvatarBusy(false);
    }
  }

  async function leaveRoom() {
    if (!storedPlayer) return;
    setBusy(true);
    setToastMessage("");
    try {
      const response = await fetch(`/api/room/${encodeURIComponent(storedPlayer.roomCode)}/leave`, {
        method: "POST",
        headers: { "x-player-token": storedPlayer.playerToken },
      });
      if (!response.ok) throw new Error(await readApiError(response));
      localStorage.removeItem(PLAYER_STORAGE_KEY);
      setStoredPlayer(null);
      setOptimisticLobby(false);
      setOptimisticSubmission(null);
      setRoomCode(storedPlayer.roomCode);
      setName(storedPlayer.name);
      setAnswer("");
      showToast("You left the room.");
    } catch (error) {
      showToast(error instanceof Error ? error.message : "Could not leave the room.", true);
    } finally {
      setBusy(false);
    }
  }

  const currentSubmission = (snapshot && optimisticSubmission?.questionIndex === snapshot.room.questionIndex ? optimisticSubmission.submission : null)
    ?? snapshot?.mySubmission;
  const active = snapshot?.room.phase === "question" && (remainingMs ?? 0) > 0;
  const showLeaderboard = snapshot?.room.phase === "results"
    || snapshot?.room.phase === "finished";
  const finishedPlayerIndex = snapshot?.players.findIndex((player) => player.id === storedPlayer?.playerId) ?? -1;
  const playerImmediatelyBehind = finishedPlayerIndex >= 0 ? snapshot?.players[finishedPlayerIndex + 1] : undefined;
  const playerImmediatelyAhead = finishedPlayerIndex > 0 ? snapshot?.players[finishedPlayerIndex - 1] : undefined;
  const selectedAvatar = snapshot?.players.find((player) => player.id === storedPlayer?.playerId)?.avatarUrl ?? null;
  const waitingForHostState = <div className="waiting-state"><span className="big-icon">◷</span><p className="eyebrow">WAITING FOR HOST</p><h2>You’re in.</h2><p>The next question will appear here when the host starts the game.</p><div className="avatar-choice"><Avatar avatarUrl={selectedAvatar} name={storedPlayer?.name ?? "Player"} /><span>{storedPlayer?.name}</span><button type="button" className="secondary-button" onClick={() => setAvatarPickerOpen((open) => !open)}>{selectedAvatar ? "Change avatar" : "Choose an avatar"}</button></div>{avatarPickerOpen && <AvatarPicker selectedAvatar={selectedAvatar} busy={avatarBusy} onSelect={(avatarUrl) => void chooseAvatar(avatarUrl)} />}</div>;

  return (
    <main className={`page-shell${!storedPlayer ? " home-entrance" : ""}`}>
      {toastMessage && <div className={`side-toast${toastExiting ? " exiting" : ""}${toastError ? " error" : ""}`} role={toastError ? "alert" : "status"}>{toastMessage}</div>}
      <header className="topbar">
        {/* <Link href="/" className="brand">Clarillion</Link> */}
      </header>

      <section className="hero">
        <div>
          {/* <p className="eyebrow">PLAYER</p> */}
          <h1>Claire turns 23!</h1>
          <p className="lede clarillion-prompt">But how well do you really know her...?</p>
        </div>
      </section>

      {!storedPlayer ? (
        <>
          <div className="entrance-carousel">
            <img src={ENTRANCE_PHOTOS[entrancePhotoIndex].src} alt={ENTRANCE_PHOTOS[entrancePhotoIndex].alt} />
          </div>
          <section className="panel join-panel">
            <form onSubmit={join} className="stack-form">
              <label>PIN<input value={roomCode} onChange={(event) => setRoomCode(event.target.value.toLocaleUpperCase("en-US"))} autoCapitalize="characters" autoComplete="off" required /></label>
              <label>Name<input value={name} onChange={(event) => setName(event.target.value)} maxLength={24} autoComplete="nickname" required /></label>
              <label>Fav memory with Claire :)<textarea value={favoriteMemory} onChange={(event) => setFavoriteMemory(event.target.value)} maxLength={500} rows={3} /></label>
              <button className="primary-button" disabled={busy}>{busy ? "Joining…" : "Join the Clarillion 🌟"}</button>
            </form>
          </section>
        </>
      ) : (
        <>
          <section className="status-grid">
            <div className="panel player-card"><p className="eyebrow">PLAYING AS</p><div className="player-identity"><Avatar avatarUrl={selectedAvatar} name={storedPlayer.name} /><strong>{storedPlayer.name}</strong></div><button className="text-button" onClick={() => void leaveRoom()} disabled={busy}>Leave room</button></div>
            <div className="panel score-card"><p className="eyebrow">YOUR SCORE</p><strong>{snapshot ? <ScoreNumber value={snapshot.players.find((player) => player.id === storedPlayer.playerId)?.totalScore ?? 0} enabled={snapshot.room.phase !== "question"} /> : 0}</strong><span>points</span></div>
          </section>

          <section className={`panel game-panel${snapshot?.question ? " has-question" : ""}${snapshot?.room.phase === "question" && currentSubmission ? " has-locked-answer" : ""}${questionStartFlash ? " question-start-flash" : ""}`}>
            {!snapshot ? optimisticLobby ? (
              waitingForHostState
            ) : <p className="muted">Connecting to the room…</p> : snapshot.room.phase === "lobby" ? (
              waitingForHostState
            ) : snapshot.room.phase === "finished" ? (
              <div className="waiting-state finished-state"><p className="eyebrow">GAME COMPLETE</p><h2>Nice work, {storedPlayer.name}.</h2><p>Final Score: <strong>{snapshot.players.find((player) => player.id === storedPlayer.playerId)?.totalScore ?? 0}</strong></p><p>Placed <strong>{finishedPlayerIndex + 1}</strong> out of <strong>{snapshot.players.length}</strong> players</p><div className="placement-neighbors">{playerImmediatelyBehind && <p>Just in front of <strong>{playerImmediatelyBehind.name}</strong></p>}{playerImmediatelyAhead && <p>Just behind <strong>{playerImmediatelyAhead.name}</strong></p>}</div><FinalCategoryChart submissions={snapshot.myGameSubmissions ?? []} questionCount={snapshot.questionCount} /></div>
            ) : snapshot.question ? (
              <>
                <div className="question-header"><div><p className="eyebrow">QUESTION {snapshot.room.questionIndex + 1} OF {snapshot.questionCount}</p><h2>{snapshot.question.prompt}</h2></div><div key={remainingMs !== null && remainingMs <= 5000 ? Math.ceil(remainingMs / 1000) : "idle"} className={`timer ${remainingMs !== null && remainingMs <= 5000 ? "urgent" : ""}`} aria-live="polite">{remaining}</div></div>
                {snapshot.room.phase === "results" ? (
                  <div className="result-state">
                    <p className="muted">Waiting for the host to continue…</p>
                    {currentSubmission ? <p className={`answer-result-banner ${answerBannerTone(currentSubmission, true)}`}>
                      Your answer: <strong>{formatAnswer(currentSubmission, snapshot.question?.choices)}</strong>
                      {answerTagLabel(currentSubmission) && <span className="rarity-chip">{answerTagLabel(currentSubmission)}</span>}
                      · +{currentSubmission.pointsAwarded} points
                    </p> : <p className="notice">No answer was recorded for this question.</p>}
                  </div>
                ) : currentSubmission ? (
                  <p className="locked-answer-banner">Locked in: <strong>{formatAnswer(currentSubmission, snapshot.question?.choices, false)}</strong></p>
                ) : active ? (
                  <form onSubmit={submitAnswer} className="answer-form">
                    {snapshot.question.kind === "free_response" ? (
                      <>
                        {answerCorrection ? <p className="correction-notice" role="status">Matched “{answerCorrection.from}” to “{answerCorrection.to}”. Submit again to confirm.</p> : <p className="rejection-notice" role="alert" aria-hidden={!answerRejected}>{answerRejected ? "Try again, answer not accepted." : ""}</p>}
                        <label className={answerRejected ? "answer-rejected" : ""}><input key={answerRejectCount} autoFocus value={answer} onChange={(event) => { setAnswer(event.target.value); setAnswerRejected(false); setAnswerCorrection(null); }} maxLength={200} autoComplete="off" placeholder="Type your answer…" aria-invalid={answerRejected} /></label>
                      </>
                    ) : (
                      <div className="choice-list" role="group" aria-label="Answer choices">
                        {snapshot.question.choices?.map((choice) => <button key={choice.id} type="button" className={`choice-button ${answer === choice.id ? "selected" : ""}`} onClick={() => setAnswer(choice.id)} aria-pressed={answer === choice.id}>{choice.text}</button>)}
                      </div>
                    )}
                    <button className="primary-button" disabled={busy || !answer}>{busy ? "Sending…" : "Submit"}</button>
                  </form>
                ) : <p className="notice">Time is up. Waiting for results…</p>}
              </>
            ) : <p className="muted">Waiting for the next question…</p>}
          </section>

          {showLeaderboard && snapshot && <section className="panel leaderboard-panel"><div className="section-heading"><div><p className="eyebrow">LIVE SCORES</p><h2>Leaderboard</h2></div><span className="count-badge">{snapshot.players.length} {snapshot.players.length === 1 ? "player" : "players"}</span></div>
            {snapshot.players.length === 0 ? <p className="muted">No players yet.</p> : <Leaderboard players={snapshot.players} results={snapshot.results} selfPlayerId={storedPlayer.playerId} scoreEnabled previousOrder={previousLeaderboardOrder.current} />}
          </section>}
        </>
      )}
      {/* <footer className="footer-note">Answers and scores update automatically.</footer> */}
    </main>
  );
}
