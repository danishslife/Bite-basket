"use client";

import { useCallback, useEffect, useRef, useState } from "react";

export interface KitchenTimer {
  id: string;
  stepIndex: number;
  durationSeconds: number;
  label: string;
  endsAt: number;
  ringing: boolean;
}

export interface StartKitchenTimerInput {
  stepIndex: number;
  durationSeconds: number;
  label: string;
}

function getAudioContext(ctxRef: { current: AudioContext | null }) {
  const AudioCtx =
    window.AudioContext ||
    (window as unknown as { webkitAudioContext?: typeof AudioContext })
      .webkitAudioContext;
  if (!AudioCtx) return null;
  if (!ctxRef.current) ctxRef.current = new AudioCtx();
  return ctxRef.current;
}

function unlockAudio(ctxRef: { current: AudioContext | null }) {
  const ctx = getAudioContext(ctxRef);
  void ctx?.resume();
}

function playTimerDone(ctxRef: { current: AudioContext | null }) {
  const ctx = getAudioContext(ctxRef);
  if (!ctx) return;
  void ctx.resume();

  const beep = (at: number, freq: number) => {
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = "sine";
    osc.frequency.value = freq;
    gain.gain.setValueAtTime(0.0001, at);
    gain.gain.exponentialRampToValueAtTime(0.12, at + 0.02);
    gain.gain.exponentialRampToValueAtTime(0.0001, at + 0.22);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(at);
    osc.stop(at + 0.24);
  };

  const t = ctx.currentTime;
  beep(t, 880);
  beep(t + 0.28, 880);
  beep(t + 0.56, 1175);
}

export function useKitchenTimers() {
  const [timers, setTimers] = useState<KitchenTimer[]>([]);
  const [now, setNow] = useState(() => Date.now());
  const audioRef = useRef<AudioContext | null>(null);
  const announced = useRef(new Set<string>());

  useEffect(() => {
    if (timers.length === 0) return;
    const id = window.setInterval(() => setNow(Date.now()), 250);
    return () => window.clearInterval(id);
  }, [timers.length]);

  useEffect(() => {
    setTimers((prev) => {
      let changed = false;
      const next = prev.map((timer) => {
        if (!timer.ringing && timer.endsAt <= now) {
          changed = true;
          return { ...timer, ringing: true };
        }
        return timer;
      });
      return changed ? next : prev;
    });
  }, [now]);

  useEffect(() => {
    for (const timer of timers) {
      if (!timer.ringing || announced.current.has(timer.id)) continue;
      announced.current.add(timer.id);
      playTimerDone(audioRef);
      navigator.vibrate?.([240, 120, 240, 120, 400]);
    }
  }, [timers]);

  const startTimer = useCallback((input: StartKitchenTimerInput) => {
    unlockAudio(audioRef);
    const started = Date.now();
    setNow(started);
    const id =
      typeof crypto !== "undefined" && crypto.randomUUID
        ? crypto.randomUUID()
        : `timer-${Date.now()}-${Math.random().toString(16).slice(2)}`;
    setTimers((prev) => [
      ...prev,
      {
        id,
        stepIndex: input.stepIndex,
        durationSeconds: input.durationSeconds,
        label: input.label,
        endsAt: started + input.durationSeconds * 1000,
        ringing: false,
      },
    ]);
  }, []);

  const cancelTimer = useCallback((id: string) => {
    announced.current.delete(id);
    setTimers((prev) => prev.filter((timer) => timer.id !== id));
  }, []);

  const clearTimers = useCallback(() => {
    announced.current.clear();
    setTimers([]);
  }, []);

  return { timers, now, startTimer, cancelTimer, clearTimers };
}
