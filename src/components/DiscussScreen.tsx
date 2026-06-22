"use client";

import { useEffect, useRef, useState } from "react";
import { Player } from "@/lib/game";

type Props = {
  players: Player[];
  onProceedToVote: () => void;
};

const TIMER_OPTIONS = [60, 120, 180];

export default function DiscussScreen({ players, onProceedToVote }: Props) {
  const [duration, setDuration] = useState<number | null>(null);
  const [secondsLeft, setSecondsLeft] = useState<number | null>(null);
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);

  useEffect(() => {
    if (duration === null) return;
    setSecondsLeft(duration);
    intervalRef.current = setInterval(() => {
      setSecondsLeft((s) => {
        if (s === null) return null;
        if (s <= 1) {
          if (intervalRef.current) clearInterval(intervalRef.current);
          return 0;
        }
        return s - 1;
      });
    }, 1000);
    return () => {
      if (intervalRef.current) clearInterval(intervalRef.current);
    };
  }, [duration]);

  const mins = secondsLeft !== null ? Math.floor(secondsLeft / 60) : null;
  const secs = secondsLeft !== null ? secondsLeft % 60 : null;

  return (
    <div className="flex min-h-dvh flex-col bg-paper px-5 py-8">
      <header className="mb-6">
        <p className="text-xs font-semibold uppercase tracking-[0.18em] text-crimson">
          Discussion
        </p>
        <h1 className="font-display mt-1 text-2xl font-semibold text-ink">
          Give your clue
        </h1>
        <p className="mt-1 text-sm text-ink-soft">
          Go around in order. Say one word or phrase related to the secret —
          enough to prove you know it, vague enough to keep the imposter
          guessing.
        </p>
      </header>

      <ol className="mb-7 space-y-2">
        {players.map((p, i) => (
          <li
            key={p.id}
            className="flex items-center gap-3 rounded-lg border border-border bg-surface px-3.5 py-2.5"
          >
            <span className="font-display flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-indigo text-xs font-semibold text-white">
              {i + 1}
            </span>
            <span className="text-sm text-ink">{p.name}</span>
          </li>
        ))}
      </ol>

      <div className="mb-7 rounded-xl border border-border bg-surface p-4">
        <p className="mb-2.5 text-sm font-semibold text-ink">Optional timer</p>
        {secondsLeft === null ? (
          <div className="flex gap-2">
            {TIMER_OPTIONS.map((t) => (
              <button
                key={t}
                onClick={() => setDuration(t)}
                className="rounded-lg border border-border px-3 py-1.5 text-sm text-ink-soft active:bg-paper"
              >
                {t / 60} min
              </button>
            ))}
          </div>
        ) : (
          <div className="flex items-center justify-between">
            <span className="font-display text-3xl font-semibold text-ink">
              {mins}:{String(secs).padStart(2, "0")}
            </span>
            <button
              onClick={() => {
                if (intervalRef.current) clearInterval(intervalRef.current);
                setDuration(null);
                setSecondsLeft(null);
              }}
              className="text-sm text-crimson"
            >
              Reset
            </button>
          </div>
        )}
      </div>

      <button
        onClick={onProceedToVote}
        className="mt-auto w-full rounded-xl bg-crimson py-3.5 text-base font-semibold text-white shadow-sm active:bg-crimson-dark"
      >
        Move to voting
      </button>
    </div>
  );
}
