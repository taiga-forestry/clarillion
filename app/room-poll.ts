"use client";

import { useEffect, useState } from "react";
import type { RoomSnapshot } from "./ui-types.js";
import { readApiError } from "./ui-types.js";

export function useRoomPoll(roomCode: string, playerToken?: string, hostToken?: string) {
  const [snapshot, setSnapshot] = useState<RoomSnapshot | null>(null);
  const [serverOffsetMs, setServerOffsetMs] = useState(0);
  const [connectionError, setConnectionError] = useState("");

  useEffect(() => {
    if (!roomCode) {
      setSnapshot(null);
      setConnectionError("");
      return;
    }
    let stopped = false;
    let timer: number | undefined;

    const poll = async () => {
      try {
        const response = await fetch(`/api/room/${encodeURIComponent(roomCode)}`, {
          cache: "no-store",
          headers: {
            ...(playerToken ? { "x-player-token": playerToken } : {}),
            ...(hostToken ? { Authorization: `Bearer ${hostToken}` } : {}),
          },
        });
        if (!response.ok) throw new Error(await readApiError(response));
        const next = await response.json() as RoomSnapshot;
        if (stopped) return;
        setSnapshot(next);
        setServerOffsetMs(next.serverNowMs - Date.now());
        setConnectionError("");
      } catch (error) {
        if (!stopped) setConnectionError(error instanceof Error ? error.message : "Could not reach the game server.");
      }
      if (!stopped) timer = window.setTimeout(poll, 1000);
    };

    setSnapshot(null);
    void poll();
    return () => {
      stopped = true;
      if (timer !== undefined) window.clearTimeout(timer);
    };
  }, [roomCode, playerToken]);

  return { snapshot, serverOffsetMs, connectionError };
}
