"use client";

import { PlayerRoundResult } from "@/lib/game";
import PlayerName from "@/components/PlayerName";

type Props = {
  imposterNames: string[];
  results: PlayerRoundResult[];
  word: { en: string; ne: string };
  categoryName: string;
  roundNumber: number;
  totalRounds: number;
  onContinue: () => void;
};

export default function ResultScreen({
  imposterNames,
  results,
  word,
  categoryName,
  roundNumber,
  totalRounds,
  onContinue,
}: Props) {
  const sorted = [...results].sort((a, b) => b.pointsDelta - a.pointsDelta);

  return (
    <div className="flex min-h-dvh flex-col bg-paper px-5 py-8">
      <header className="mb-6 text-center">
        <p className="text-xs font-semibold uppercase tracking-[0.18em] text-crimson">
          Round {roundNumber} of {totalRounds} — Result
        </p>
        <h1 className="font-display mt-1 text-2xl font-semibold text-ink">
          {imposterNames.length > 1 ? "The imposters were" : "The imposter was"}
        </h1>
        <p className="mt-1 text-sm text-ink">
          <strong>
            {imposterNames.map((n, i) => (
              <span key={n}>
                {i > 0 && ", "}
                <PlayerName name={n} />
              </span>
            ))}
          </strong>
        </p>
      </header>

      <div className="mb-6 rounded-xl border border-border bg-surface p-5 text-center">
        <p className="text-xs font-semibold uppercase tracking-[0.18em] text-indigo">
          {categoryName}
        </p>
        <p className="font-display mt-1 text-2xl font-semibold text-ink">
          {word.en}
        </p>
        <p className="font-display text-lg text-ink-soft">{word.ne}</p>
      </div>

      <div className="mb-7">
        <p className="mb-2.5 text-sm font-semibold text-ink">This round&apos;s points</p>
        <ul className="flex flex-col gap-2">
          {sorted.map((r) => (
            <li
              key={r.playerId}
              className="flex items-center justify-between rounded-lg border border-border bg-surface px-3.5 py-2.5"
            >
              <div>
                <p className="text-sm font-medium text-ink">
                  <PlayerName name={r.name} />
                  {r.isImposter && (
                    <span className="ml-1.5 rounded-full bg-crimson/10 px-2 py-0.5 text-[10px] font-semibold uppercase text-crimson-dark">
                      Imposter
                    </span>
                  )}
                </p>
                <p className="text-xs text-ink-soft">
                  {r.isImposter
                    ? r.masterBlend
                      ? `Fooled ${r.blendBonus} crew — new best blend of the series`
                      : `Fooled ${r.blendBonus} crew member${r.blendBonus === 1 ? "" : "s"}`
                    : r.correctVote
                    ? r.newStreak > 1
                      ? `Correct — ${r.newStreak} round streak`
                      : "Correct guess"
                    : "Wrong guess"}
                </p>
              </div>
              <span
                className={`font-display text-lg font-semibold ${
                  r.pointsDelta >= 0 ? "text-indigo" : "text-crimson"
                }`}
              >
                {r.pointsDelta >= 0 ? "+" : ""}
                {r.pointsDelta}
              </span>
            </li>
          ))}
        </ul>
      </div>

      <button
        onClick={onContinue}
        className="mt-auto w-full rounded-xl bg-crimson py-3.5 text-base font-semibold text-white shadow-sm active:bg-crimson-dark"
      >
        View leaderboard
      </button>
    </div>
  );
}
