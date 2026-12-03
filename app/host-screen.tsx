"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { formatCountdown, useCountdown } from "./use-countdown.js";
import { useRoomPoll } from "./room-poll.js";
import { formatAnswer, readApiError } from "./ui-types.js";
import { Leaderboard } from "./leaderboard.js";

const HOST_TOKEN_KEY = "krillion-lite.host-token";

export function HostScreen() {
  const [token, setToken] = useState("");
  const [roomCode, setRoomCode] = useState("");
  const [busy, setBusy] = useState(false);
  const [toastMessage, setToastMessage] = useState("");
  const [toastExiting, setToastExiting] = useState(false);
  const [toastError, setToastError] = useState(false);
  const { snapshot, serverOffsetMs, connectionError } = useRoomPoll(roomCode);
  const deadline = snapshot?.room.phase === "question" ? snapshot.room.deadlineAtMs : null;
  const remainingMs = useCountdown(deadline, serverOffsetMs);
  const remaining = formatCountdown(remainingMs);

  useEffect(() => {
    setToken(sessionStorage.getItem(HOST_TOKEN_KEY) ?? "");
  }, []);

  useEffect(() => {
    if (token) sessionStorage.setItem(HOST_TOKEN_KEY, token);
  }, [token]);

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

  async function hostAction(action: "start" | "advance") {
    setBusy(true);
    setToastMessage("");
    try {
      const response = await fetch(`/api/room/${encodeURIComponent(roomCode)}/${action}`, {
        method: "POST",
        headers: { Authorization: `Bearer ${token}` },
      });
      if (!response.ok) throw new Error(await readApiError(response));
      const result = await response.json() as { room: { phase: string } };
      showToast(result.room.phase === "finished" ? "Game finished." : result.room.phase === "results" ? "Answers are closed. Results are showing." : "Turn started.");
    } catch (error) {
      showToast(error instanceof Error ? error.message : "Host action failed.", true);
    } finally {
      setBusy(false);
    }
  }

  async function resetGame() {
    if (!window.confirm(`Reset game ${roomCode}? This permanently deletes the room, players, scores, and answers.`)) return;
    setBusy(true);
    setToastMessage("");
    try {
      const response = await fetch(`/api/room/${encodeURIComponent(roomCode)}/reset`, {
        method: "POST",
        headers: { Authorization: `Bearer ${token}` },
      });
      if (!response.ok) throw new Error(await readApiError(response));
      showToast("Game reset. Players can join again.");
    } catch (error) {
      showToast(error instanceof Error ? error.message : "Could not reset the game.", true);
    } finally {
      setBusy(false);
    }
  }

  const room = snapshot?.room;
  const buttonLabel = room?.phase === "lobby"
    ? "Start first question"
    : room?.phase === "question"
      ? "End turn and show results"
      : room?.phase === "results" && room.questionIndex + 1 >= (snapshot?.questionCount ?? 0)
        ? "Finish game"
        : room?.phase === "results"
          ? "Start next question"
          : "Game finished";
  const action = room?.phase === "lobby" ? "start" : "advance";
  const canAct = Boolean(token) && Boolean(room) && room?.phase !== "finished";

  return (
    <main className="page-shell host-shell">
      {toastMessage && <div className={`side-toast${toastExiting ? " exiting" : ""}${toastError ? " error" : ""}`} role={toastError ? "alert" : "status"}>{toastMessage}</div>}
      <header className="topbar"><Link href="/" className="brand">Clarillion</Link><span className="host-tag">HOST PANEL</span></header>
      <section className="hero"><div><p className="eyebrow">GAME CONTROL</p><h1>Run the room.</h1><p className="lede">Start each turn, watch the timer, and reveal answers when you’re ready.</p></div><Link href="/" className="subtle-link">Player view ↗</Link></section>

      <section className="panel host-setup">
        <label>Room code<input value={roomCode} onChange={(event) => setRoomCode(event.target.value.toLocaleUpperCase("en-US"))} autoCapitalize="characters" /></label>
        <label>Host token<input type="password" value={token} onChange={(event) => setToken(event.target.value)} autoComplete="current-password" placeholder="From HOST_TOKEN in .env.local" /></label>
        <p className="field-hint">The token is kept in this browser tab and sent only with host actions.</p>
      </section>

      {connectionError && <p className="error-banner">{connectionError}</p>}
      {!snapshot ? <section className="panel"><p className="muted">Connecting to room…</p></section> : (
        <>
          <section className="panel host-control-panel">
            <div className="control-copy"><p className="eyebrow">{room?.phase === "question" ? `QUESTION ${(room.questionIndex ?? 0) + 1} OF ${snapshot.questionCount}` : room?.phase?.toUpperCase()}</p><h2>{snapshot.question?.prompt ?? (room?.phase === "lobby" ? "Waiting for players" : "All questions complete")}</h2><p className="muted">{snapshot.players.length} players · room <strong>{roomCode}</strong></p></div>
            {room?.phase === "question" && <div key={remainingMs !== null && remainingMs <= 5000 ? Math.ceil(remainingMs / 1000) : "idle"} className={`timer host-timer ${(remainingMs ?? 0) <= 5000 ? "urgent" : ""}`} aria-live="polite">{remaining}</div>}
            {canAct && <button className="primary-button host-action" onClick={() => void hostAction(action)} disabled={busy || (room?.phase === "lobby" && snapshot.players.length === 0)}>{busy ? "Updating…" : buttonLabel}</button>}
            {token && <button className="reset-action" onClick={() => void resetGame()} disabled={busy}>{busy ? "Updating…" : "Reset game"}</button>}
            {!token && <p className="field-hint">Enter your host token to control the game.</p>}
          </section>

          <div className="host-columns">
            <section className="panel leaderboard-panel"><div className="section-heading"><div><p className="eyebrow">ROOM</p><h2>Leaderboard</h2></div><span className="count-badge">{snapshot.players.length} {snapshot.players.length === 1 ? "player" : "players"}</span></div>
              {snapshot.players.length === 0 ? <p className="muted">Players will appear here when they join.</p> : <Leaderboard players={snapshot.players} results={snapshot.results} scoreEnabled={room?.phase !== "question"} />}
            </section>

            <section className="panel leaderboard-panel"><div className="section-heading"><div><p className="eyebrow">{room?.phase === "question" ? "RESPONSES" : "ROUND RESULTS"}</p><h2>Answers</h2></div><span className="count-badge">{snapshot.results?.length ?? 0}</span></div>
              {room?.phase === "lobby" ? <p className="muted">Answers appear after a question starts.</p> : room?.phase === "question" ? <p className="muted">Submitted answers stay hidden until time is up or you end the turn.</p> : !snapshot.results?.length ? <p className="muted">No answers were submitted this round.</p> : <ul className="answer-results">{snapshot.results.map((submission) => {
                const player = snapshot.players.find((item) => item.id === submission.playerId);
                return <li key={submission.playerId}><span>{player?.name ?? "Player"}</span><strong>{formatAnswer(submission, snapshot.question?.choices)}</strong><em>+{submission.pointsAwarded}</em></li>;
              })}</ul>}
            </section>
          </div>
        </>
      )}
      <footer className="footer-note">Timer and turn state are controlled by the server.</footer>
    </main>
  );
}
