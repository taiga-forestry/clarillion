"use client";

import { useEffect, useState } from "react";

export function useCountdown(deadlineAtMs: number | null, serverOffsetMs: number): number | null {
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => {
    const timer = window.setInterval(() => setNow(Date.now()), 200);
    return () => window.clearInterval(timer);
  }, []);
  if (deadlineAtMs === null) return null;
  return Math.max(0, deadlineAtMs - (now + serverOffsetMs));
}

export function formatCountdown(milliseconds: number | null): string {
  if (milliseconds === null) return "—";
  const seconds = Math.ceil(milliseconds / 1000);
  return `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, "0")}`;
}
