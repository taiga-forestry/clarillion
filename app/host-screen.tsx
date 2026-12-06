"use client";

import Link from "next/link";
import { useEffect, useState, type FormEvent } from "react";
import { formatCountdown, useCountdown } from "./use-countdown.js";
import { useRoomPoll } from "./room-poll.js";
import { readApiError } from "./ui-types.js";
import { Leaderboard } from "./leaderboard.js";
import { RoundCategoryChart } from "./round-category-chart.js";
import { Podium } from "./podium.js";
import { useGameAudio } from "./use-game-audio.js";

const HOST_TOKEN_KEY = "krillion-lite.host-token";
const LOBBY_PHOTOS = [
  { src: "/photos/photo-1.svg", alt: "Placeholder photo 1" },
  { src: "/photos/photo-2.svg", alt: "Placeholder photo 2" },
  { src: "/photos/photo-3.svg", alt: "Placeholder photo 3" },
];

export function HostScreen() {
  const [token, setToken] = useState("");
  const [roomCode, setRoomCode] = useState("");
  const [hostEntered, setHostEntered] = useState(false);
  const [busy, setBusy] = useState(false);
  const [toastMessage, setToastMessage] = useState("");
  const [toastExiting, setToastExiting] = useState(false);
  const [toastError, setToastError] = useState(false);
  const [lobbyPhotoIndex, setLobbyPhotoIndex] = useState(0);
  const { snapshot, serverOffsetMs, connectionError } = useRoomPoll(hostEntered ? roomCode : "");
  const { muted, toggleMuted, unlockAudio, stopAudio } = useGameAudio(snapshot?.room.phase ?? null, snapshot?.room.questionIndex ?? -1);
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

  useEffect(() => {
    if (connectionError) showToast(connectionError, true);
  }, [connectionError]);

  useEffect(() => {
    if (snapshot?.room.phase !== "lobby") return;
    const interval = window.setInterval(() => {
      setLobbyPhotoIndex((index) => (index + 1) % LOBBY_PHOTOS.length);
    }, 5000);
    return () => window.clearInterval(interval);
  }, [snapshot?.room.phase]);

  function showToast(message: string, isError = false) {
    setToastError(isError);
    setToastMessage(message);
  }

  function enterHost(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    unlockAudio();
    setHostEntered(true);
  }

  async function hostAction(action: "start" | "advance") {
    unlockAudio();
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
      stopAudio();
      showToast("Game reset. Players can join again.");
    } catch (error) {
      showToast(error instanceof Error ? error.message : "Could not reset the game.", true);
    } finally {
      setBusy(false);
    }
  }

  const room = snapshot?.room;
  const isLastResults = room?.phase === "results" && room.questionIndex + 1 >= (snapshot?.questionCount ?? 0);
  const action = room?.phase === "lobby" ? "start" : "advance";
  const canAct = Boolean(token) && Boolean(room) && room?.phase !== "finished";

  return (
    <main className={`page-shell host-shell${!hostEntered ? " home-entrance" : ""}`}>
      {toastMessage && <div className={`side-toast${toastExiting ? " exiting" : ""}${toastError ? " error" : ""}`} role={toastError ? "alert" : "status"}>{toastMessage}</div>}
      <header className="topbar"><Link href="/" className="brand">Clarillion</Link><span className="host-tag">HOST PANEL</span>{hostEntered && <button type="button" className="text-button audio-toggle" onClick={toggleMuted}>{muted ? "Sound off" : "Sound on"}</button>}</header>
      <section className="hero"><div><h1>Claire turns 23!</h1><p className="lede clarillion-prompt">But how well do you really know her...?</p></div></section>

      {room?.phase === "lobby" && <div className="entrance-carousel host-carousel"><img src={LOBBY_PHOTOS[lobbyPhotoIndex].src} alt={LOBBY_PHOTOS[lobbyPhotoIndex].alt} /></div>}
      {!hostEntered ? <section className="panel host-entry-panel">
        <form onSubmit={enterHost} className="stack-form">
          <label>Room code<input value={roomCode} onChange={(event) => setRoomCode(event.target.value.toLocaleUpperCase("en-US"))} autoCapitalize="characters" autoComplete="off" required /></label>
          <label>Host token<input type="password" value={token} onChange={(event) => setToken(event.target.value)} autoComplete="current-password" required /></label>
          <button className="primary-button">Enter host panel</button>
        </form>
      </section> : !snapshot ? <section className="panel"><p className="muted">Connecting to room…</p></section> : (
        <>
          {room?.phase !== "finished" && <section className="panel host-control-panel">
            <div className="control-copy"><p className="eyebrow">{room?.phase === "question" || room?.phase === "results" ? `QUESTION ${room.questionIndex + 1} OF ${snapshot.questionCount}` : room?.phase?.toUpperCase()}</p>{room?.phase === "lobby"}<h2>{snapshot.question?.prompt ?? (room?.phase === "lobby" ? `Waiting for players …` : "All questions complete")}</h2></div>
            {room?.phase === "lobby" && <span className="count-badge lobby-player-count">{snapshot.players.length} {snapshot.players.length === 1 ? "player" : "players"}</span>}
            {room?.phase === "question" && <div key={remainingMs !== null && remainingMs <= 5000 ? Math.ceil(remainingMs / 1000) : "idle"} className={`timer host-timer ${(remainingMs ?? 0) <= 5000 ? "urgent" : ""}`} aria-live="polite">{remaining}</div>}
            {!token && <p className="field-hint">Enter your host token to control the game.</p>}
            {room?.phase === "lobby" && <>
              {snapshot.players.length === 0 ? <p className="muted lobby-empty">Players will appear here when they join.</p> : <ul className="player-name-wall">{snapshot.players.map((player) => <li key={player.id}>{player.name}</li>)}</ul>}
            </>}
            {room?.phase === "results" && snapshot.question?.imageUrl && <img className="host-answer-image" src={snapshot.question.imageUrl} alt={`Related image for: ${snapshot.question.prompt}`} loading="lazy" />}
            {canAct && room?.phase === "lobby" && <button className="primary-button host-action" onClick={() => void hostAction(action)} disabled={busy || snapshot.players.length === 0}>{busy ? "Updating…" : "Start first question"}</button>}
            {room?.phase === "results" && <RoundCategoryChart question={snapshot.question} results={snapshot.results ?? []} playerCount={snapshot.players.length} turnStartedAtMs={room.turnStartedAtMs} onStartNext={!isLastResults ? () => void hostAction("advance") : undefined} busy={busy} />}
          </section>}

          {room?.phase !== "lobby" && <div className="host-columns">
              {room?.phase === "finished" && snapshot.players.length > 0 && <Podium players={snapshot.players} />}
              <section className="panel leaderboard-panel"><div className="section-heading"><div><p className="eyebrow">ROOM</p><h2>Leaderboard</h2></div><span className="count-badge">{snapshot.players.length} {snapshot.players.length === 1 ? "player" : "players"}</span></div>
                {snapshot.players.length === 0 ? <p className="muted">Players will appear here when they join.</p> : <Leaderboard players={snapshot.players} results={snapshot.results} scoreEnabled={room?.phase !== "question"} />}
              </section>
          </div>}
          {(token || (canAct && (room?.phase === "question" || room?.phase === "results"))) && <div className={`host-bottom-action${canAct && (room?.phase === "question" || room?.phase === "results") ? " has-main-action" : ""}`}>
            {canAct && (room?.phase === "question" || room?.phase === "results") && <button className="primary-button" onClick={() => void hostAction(action)} disabled={busy || (room?.phase === "results" && !isLastResults)}>{busy ? "Updating…" : room?.phase === "question" ? "End turn and show results" : isLastResults ? "Finish game" : "End turn and show results"}</button>}
            {token && <button className="reset-action" onClick={() => void resetGame()} disabled={busy}>{busy ? "Updating…" : "Reset game"}</button>}
          </div>}
        </>
      )}
    </main>
  );
}
