"use client";

import { useCallback, useEffect, useRef, useState } from "react";

type AudioPhase = "lobby" | "question" | "results" | "finished" | null;

type BrowserWindow = Window & {
  webkitAudioContext?: typeof AudioContext;
};

function getAudioContext(): AudioContext | null {
  if (typeof window === "undefined") return null;
  const AudioContextConstructor = window.AudioContext ?? (window as BrowserWindow).webkitAudioContext;
  return AudioContextConstructor ? new AudioContextConstructor() : null;
}

function playTone(context: AudioContext, frequency: number, startAt: number, duration: number, volume: number, type: OscillatorType = "triangle") {
  const oscillator = context.createOscillator();
  const gain = context.createGain();
  oscillator.type = type;
  oscillator.frequency.setValueAtTime(frequency, startAt);
  gain.gain.setValueAtTime(0.0001, startAt);
  gain.gain.exponentialRampToValueAtTime(volume, startAt + 0.025);
  gain.gain.exponentialRampToValueAtTime(0.0001, startAt + duration);
  oscillator.connect(gain).connect(context.destination);
  oscillator.start(startAt);
  oscillator.stop(startAt + duration + 0.03);
}

export function useGameAudio(phase: AudioPhase, questionIndex: number) {
  const [muted, setMuted] = useState(false);
  const [unlocked, setUnlocked] = useState(false);
  const contextRef = useRef<AudioContext | null>(null);
  const musicTimerRef = useRef<number | null>(null);
  const musicStepRef = useRef(0);
  const musicPlayingRef = useRef(false);
  const previousPhaseRef = useRef<AudioPhase>(null);
  const previousQuestionRef = useRef(-1);

  const unlockAudio = useCallback(() => {
    const context = contextRef.current ?? getAudioContext();
    if (!context) return;
    contextRef.current = context;
    if (context.state === "suspended") {
      void context.resume().then(() => setUnlocked(true)).catch(() => undefined);
    } else {
      setUnlocked(true);
    }
  }, []);

  const stopMusic = useCallback(() => {
    if (musicTimerRef.current !== null) {
      window.clearInterval(musicTimerRef.current);
      musicTimerRef.current = null;
    }
    musicPlayingRef.current = false;
  }, []);

  const startMusic = useCallback(() => {
    const context = contextRef.current;
    if (!context || muted || musicPlayingRef.current) return;
    musicPlayingRef.current = true;
    musicStepRef.current = 0;

    const scheduleNextNote = () => {
      const notes = [220, 261.63, 329.63, 293.66, 196, 246.94, 293.66, 329.63];
      const note = notes[musicStepRef.current % notes.length];
      const startAt = context.currentTime + 0.02;
      playTone(context, note, startAt, 0.34, 0.12, "sine");
      if (musicStepRef.current % 4 === 0) playTone(context, note / 2, startAt, 0.42, 0.07, "triangle");
      musicStepRef.current += 1;
    };

    scheduleNextNote();
    musicTimerRef.current = window.setInterval(scheduleNextNote, 460);
  }, [muted]);

  const playResultsJingle = useCallback(() => {
    const context = contextRef.current;
    if (!context || muted) return;
    const startAt = context.currentTime + 0.03;
    [392, 493.88, 587.33, 783.99].forEach((frequency, index) => {
      playTone(context, frequency, startAt + index * 0.16, index === 3 ? 0.7 : 0.2, 0.09, "triangle");
    });
  }, [muted]);

  const playFinalJingle = useCallback(() => {
    const context = contextRef.current;
    if (!context || muted) return;
    const startAt = context.currentTime + 0.03;
    [261.63, 329.63, 392, 523.25, 659.25, 783.99, 1046.5].forEach((frequency, index) => {
      playTone(context, frequency, startAt + index * 0.18, index >= 5 ? 1.2 : 0.28, index >= 5 ? 0.12 : 0.08, "triangle");
    });
    playTone(context, 130.81, startAt, 1.05, 0.045, "sine");
  }, [muted]);

  useEffect(() => {
    if (!unlocked) return;
    if (muted) {
      stopMusic();
      return;
    }
    if (phase === "question") startMusic();
    else stopMusic();
  }, [muted, phase, questionIndex, startMusic, stopMusic, unlocked]);

  useEffect(() => {
    const previousPhase = previousPhaseRef.current;
    const previousQuestion = previousQuestionRef.current;
    previousPhaseRef.current = phase;
    previousQuestionRef.current = questionIndex;
    if (unlocked && previousPhase === "question" && phase === "results" && previousQuestion === questionIndex) {
      playResultsJingle();
    }
    if (unlocked && previousPhase === "results" && phase === "finished") {
      playFinalJingle();
    }
  }, [phase, questionIndex, playFinalJingle, playResultsJingle, unlocked]);

  useEffect(() => () => {
    stopMusic();
    const context = contextRef.current;
    contextRef.current = null;
    if (context && context.state !== "closed") void context.close().catch(() => undefined);
  }, [stopMusic]);

  return {
    muted,
    toggleMuted: () => setMuted((value) => !value),
    unlockAudio,
    stopAudio: stopMusic,
  };
}
