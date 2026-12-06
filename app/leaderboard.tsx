"use client";

import { useLayoutEffect, useRef } from "react";
import type { PublicPlayer, Submission } from "../src/game/room-types.js";
import { ScoreNumber } from "./score-number.js";
import { Avatar } from "./avatar-picker.js";

type LeaderboardProps = {
  players: PublicPlayer[];
  results: Submission[] | null;
  selfPlayerId?: string;
  scoreEnabled: boolean;
  previousOrder?: string[];
};

export function Leaderboard({ players, results, selfPlayerId, scoreEnabled, previousOrder = [] }: LeaderboardProps) {
  const listRef = useRef<HTMLOListElement>(null);
  const settledOrder = useRef(previousOrder);
  const visiblePlayers = players.slice(0, 5);
  const orderKey = visiblePlayers.map((player) => player.id).join("|");

  useLayoutEffect(() => {
    const list = listRef.current;
    if (!list || !scoreEnabled) return;
    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const oldOrder = settledOrder.current;

    for (const [index, row] of Array.from(list.querySelectorAll<HTMLLIElement>("li[data-player-id]")).entries()) {
      const id = row.dataset.playerId;
      if (!id || reduceMotion) continue;
      const oldIndex = oldOrder.indexOf(id);
      const rowHeight = row.getBoundingClientRect().height;
      const startY = oldIndex < 0 ? 14 : (oldIndex - index) * rowHeight;
      const startOpacity = oldIndex < 0 ? 0 : 0.45;
      if (oldIndex === index && oldIndex >= 0) continue;
      row.animate(
        [
          { transform: `translateY(${startY}px)`, opacity: startOpacity },
          { transform: "translateY(0)", opacity: 1 },
        ],
        { duration: 2_000, delay: index * 75, easing: "cubic-bezier(.2,.8,.2,1)" },
      );
    }

    settledOrder.current = visiblePlayers.map((player) => player.id);
  }, [orderKey, scoreEnabled]);

  return (
    <ol className="leaderboard" ref={listRef}>
      {visiblePlayers.map((player, index) => {
        const roundPoints = results?.find((result) => result.playerId === player.id)?.pointsAwarded ?? 0;
        return (
          <li key={player.id} data-player-id={player.id} className={player.id === selfPlayerId ? "self" : ""}>
            <span className="rank">{index + 1}</span>
            <Avatar avatarUrl={player.avatarUrl} name={player.name} size="small" />
            <span className="player-name">{player.name}{player.id === selfPlayerId && <small>YOU</small>}</span>
            <strong><ScoreNumber value={player.totalScore} initialValue={player.totalScore - roundPoints} enabled={scoreEnabled} /></strong>
          </li>
        );
      })}
    </ol>
  );
}
