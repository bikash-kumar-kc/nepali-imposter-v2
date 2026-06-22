"use client";

import { Player } from "@/lib/game";
import Confetti from "@/components/Confetti";
import PlayerName from "@/components/PlayerName";

type ImposterStat = {
  name: string;
  totalBlendPoints: number;
  bestRatio: number;
  timesImposter: number;
};

type Props = {
  players: Player[];
  scores: Record<string, number>;
  imposterStats: Record<string, ImposterStat>;
  totalRounds: number;
  onNewSeries: () => void;
};

export default function FinalResultsScreen({
  players,
  scores,
  imposterStats,
  totalRounds,
  onNewSeries,
}: Props) {
  const ranked = [...players]
    .map((p) => ({ ...p, score: scores[p.id] ?? 0 }))
    .sort((a, b) => b.score - a.score);

  const winner = ranked[0];

  const bestImposterEntry = Object.entries(imposterStats).sort(
    (a, b) => b[1].totalBlendPoints - a[1].totalBlendPoints
  )[0];

  return (
    <div className="relative flex min-h-dvh flex-col bg-paper px-5 py-8">
      <Confetti />

      <header className="mb-7 text-center">
        <p className="text-xs font-semibold uppercase tracking-[0.18em] text-crimson">
          Series complete — {totalRounds} rounds
        </p>
        <h1 className="font-display mt-1 text-3xl font-semibold text-ink">
          <PlayerName name={winner?.name ?? ""} /> wins
        </h1>
        <p className="mt-1 text-sm text-ink-soft">
          Final score: {winner?.score} points
        </p>
      </header>

      {bestImposterEntry && bestImposterEntry[1].totalBlendPoints > 0 && (
        <div className="mb-6 rounded-xl border border-gold bg-gold/10 p-4 text-center">
          <p className="text-xs font-semibold uppercase tracking-[0.18em] text-gold">
            Best Imposter of the Series
          </p>
          <p className="font-display mt-1 text-xl font-semibold text-ink">
            <PlayerName name={bestImposterEntry[1].name} />
          </p>
          <p className="mt-0.5 text-xs text-ink-soft">
            Fooled {bestImposterEntry[1].totalBlendPoints} crew member
            {bestImposterEntry[1].totalBlendPoints === 1 ? "" : "s"} across{" "}
            {bestImposterEntry[1].timesImposter} round
            {bestImposterEntry[1].timesImposter === 1 ? "" : "s"} as imposter
          </p>
        </div>
      )}

      <ol className="mb-8 flex flex-col gap-2">
        {ranked.map((p, i) => (
          <li
            key={p.id}
            className={`flex items-center justify-between rounded-lg border px-4 py-3 ${
              i === 0 ? "border-gold bg-gold/10" : "border-border bg-surface"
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
        onClick={onNewSeries}
        className="mt-auto w-full rounded-xl bg-crimson py-3.5 text-base font-semibold text-white shadow-sm active:bg-crimson-dark"
      >
        Start a new series
      </button>
    </div>
  );
}
