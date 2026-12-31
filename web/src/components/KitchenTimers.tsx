"use client";

import type { KitchenTimer } from "@/hooks/useKitchenTimers";
import type { StepDuration } from "@/utils/stepTimers";
import { formatCountdown } from "@/utils/stepTimers";

function remainingSeconds(timer: KitchenTimer, now: number) {
  if (timer.ringing) return 0;
  const left = Math.ceil((timer.endsAt - now) / 1000);
  return Math.max(0, Math.min(timer.durationSeconds, left));
}

export function StepTimerButtons({
  durations,
  stepIndex,
  timers,
  now,
  onStart,
  onCancel,
  large = false,
}: {
  durations: StepDuration[];
  stepIndex: number;
  timers: KitchenTimer[];
  now: number;
  onStart: (duration: StepDuration, stepIndex: number) => void;
  onCancel: (id: string) => void;
  large?: boolean;
}) {
  if (durations.length === 0) return null;

  const chip = large
    ? "rounded-full px-5 py-2.5 text-base font-semibold"
    : "rounded-full px-3 py-1.5 text-sm font-semibold";

  return (
    <div
      className={`no-print flex flex-wrap gap-2 ${large ? "justify-center" : "justify-start"}`}
    >
      {durations.map((duration) => {
        const live = timers.find(
          (timer) =>
            timer.stepIndex === stepIndex &&
            timer.durationSeconds === duration.seconds &&
            !timer.ringing,
        );
        const ringing = timers.find(
          (timer) =>
            timer.stepIndex === stepIndex &&
            timer.durationSeconds === duration.seconds &&
            timer.ringing,
        );

        if (ringing) {
          return (
            <button
              key={duration.seconds}
              type="button"
              className={`${chip} bg-primary text-white`}
              onClick={() => onCancel(ringing.id)}
            >
              Time’s up · Dismiss
            </button>
          );
        }

        if (live) {
          return (
            <button
              key={duration.seconds}
              type="button"
              className={`${chip} border-2 border-secondary bg-white text-primary`}
              onClick={() => onCancel(live.id)}
            >
              {formatCountdown(remainingSeconds(live, now))} · Stop
            </button>
          );
        }

        return (
          <button
            key={duration.seconds}
            type="button"
            className={`${chip} bg-secondary text-primary hover:brightness-110`}
            onClick={() => onStart(duration, stepIndex)}
          >
            Start {duration.label} timer
          </button>
        );
      })}
    </div>
  );
}

export function KitchenTimerStrip({
  timers,
  now,
  onCancel,
}: {
  timers: KitchenTimer[];
  now: number;
  onCancel: (id: string) => void;
}) {
  if (timers.length === 0) return null;

  return (
    <ul className="no-print flex flex-col gap-2">
      {timers.map((timer) => {
        const left = remainingSeconds(timer, now);
        return (
          <li
            key={timer.id}
            className={`flex items-center gap-3 rounded-2xl px-4 py-2.5 ${
              timer.ringing
                ? "bg-primary text-white"
                : "border border-neutral-200 bg-white text-primary shadow-sm"
            }`}
          >
            <span className="min-w-0 flex-1 text-sm font-medium">
              Step {timer.stepIndex + 1}
              <span className="opacity-70"> · {timer.label}</span>
            </span>
            <span className="font-semibold tabular-nums">
              {timer.ringing ? "Time’s up" : formatCountdown(left)}
            </span>
            <button
              type="button"
              className="text-sm font-semibold text-secondary underline-offset-2 hover:underline"
              onClick={() => onCancel(timer.id)}
            >
              {timer.ringing ? "Dismiss" : "Stop"}
            </button>
          </li>
        );
      })}
    </ul>
  );
}
