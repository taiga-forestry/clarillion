"use client";

import { useEffect, useRef, useState } from "react";

type ScoreNumberProps = {
  value: number;
  enabled: boolean;
  initialValue?: number;
};

export function ScoreNumber({ value, enabled, initialValue }: ScoreNumberProps) {
  const [displayedValue, setDisplayedValue] = useState(initialValue ?? value);
  const displayedValueRef = useRef(displayedValue);

  useEffect(() => {
    if (!enabled || displayedValueRef.current === value) return;

    const startValue = displayedValueRef.current;
    const change = value - startValue;
    const duration = 700;
    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduceMotion) {
      displayedValueRef.current = value;
      setDisplayedValue(value);
      return;
    }

    let frame = 0;
    let startTime: number | undefined;
    const animate = (time: number) => {
      startTime ??= time;
      const progress = Math.min((time - startTime) / duration, 1);
      const eased = 1 - (1 - progress) ** 3;
      const nextValue = Math.round(startValue + change * eased);
      displayedValueRef.current = nextValue;
      setDisplayedValue(nextValue);
      if (progress < 1) frame = window.requestAnimationFrame(animate);
    };
    frame = window.requestAnimationFrame(animate);
    return () => window.cancelAnimationFrame(frame);
  }, [enabled, value]);

  return <>{displayedValue}</>;
}
