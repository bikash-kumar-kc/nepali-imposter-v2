"use client";

import { Player } from "@/lib/game";
import PlayerName from "@/components/PlayerName";

type Props = {
  players: Player[];
  scores: Record<string, number>;
  roundNumber: number;
  totalRounds: number;
  onNext: () => void;
};

export default function LeaderboardScreen({
  players,
  scores,
  roundNumber,
  totalRounds,
  onNext,
}: Props) {
  const ranked = [...players]
    .map((p) => ({ ...p, score: scores[p.id] ?? 0 }))
    .sort((a, b) => b.score - a.score);

  const isFinalRound = roundNumber >= totalRounds;

  return (
    <div className="flex min-h-dvh flex-col bg-paper px-5 py-8">
      <header className="mb-7 text-center">
        <p className="text-xs font-semibold uppercase tracking-[0.18em] text-crimson">
          Standings
        </p>
        <h1 className="font-display mt-1 text-2xl font-semibold text-ink">
          After round {roundNumber} of {totalRounds}
        </h1>
      </header>

      <ol className="mb-8 flex flex-col gap-2">
        {ranked.map((p, i) => (
          <li
            key={p.id}
            className={`flex items-center justify-between rounded-lg border px-4 py-3 ${
              i === 0
                ? "border-gold bg-gold/10"
                : "border-border bg-surface"
            }`}
          >
            <div className="flex items-center gap-3">
              <span className="font-display w-5 text-center text-sm font-semibold text-ink-soft">
                {i + 1}
              </span>
              <span className="text-sm font-medium text-ink">
                <PlayerName name={p.name} />
              </span>
            </div>
            <span className="font-display text-lg font-semibold text-ink">
              {p.score}
            </span>
          </li>
        ))}
      </ol>

      <button
        onClick={onNext}
        className="mt-auto w-full rounded-xl bg-indigo py-3.5 text-base font-semibold text-white shadow-sm active:opacity-90"
      >
        {isFinalRound ? "See final results" : `Start round ${roundNumber + 1}`}
      </button>
    </div>
  );
}
