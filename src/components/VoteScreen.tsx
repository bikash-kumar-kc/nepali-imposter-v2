"use client";

import { useState } from "react";
import { RoleAssignment, VoteMap } from "@/lib/game";
import PlayerName from "@/components/PlayerName";

type Props = {
  assignments: RoleAssignment[];
  onAllVotesCast: (votes: VoteMap) => void;
};

export default function VoteScreen({ assignments, onAllVotesCast }: Props) {
  const [voterIndex, setVoterIndex] = useState(0);
  const [votes, setVotes] = useState<VoteMap>({});
  const [selected, setSelected] = useState<string | null>(null);
  const [locked, setLocked] = useState(false);

  const voterAssignment = assignments[voterIndex];
  const voter = voterAssignment.player;
  const isLast = voterIndex === assignments.length - 1;
  const nextVoter = isLast ? null : assignments[voterIndex + 1].player;

  // Only the imposter is allowed to vote for themselves (a bluffing option).
  // Crew members must accuse someone else.
  const options = assignments.filter(
    (a) => a.player.id !== voter.id || voterAssignment.isImposter
  );

  function handleConfirm() {
    if (!selected) return;
    setLocked(true);
  }

  function handleNext() {
    const updatedVotes = { ...votes, [voter.id]: selected! };
    setVotes(updatedVotes);
    setSelected(null);
    setLocked(false);

    if (isLast) {
      onAllVotesCast(updatedVotes);
    } else {
      setVoterIndex((i) => i + 1);
    }
  }

  return (
    <div className="flex min-h-dvh flex-col bg-paper px-5 py-8">
      <header className="mb-6 text-center">
        <p className="text-xs font-semibold uppercase tracking-[0.18em] text-crimson">
          Private vote
        </p>
        <h1 className="font-display mt-1 text-2xl font-semibold text-ink">
          Pass to <PlayerName name={voter.name} />
        </h1>
        <p className="mt-1 text-xs text-ink-soft">
          Voter {voterIndex + 1} of {assignments.length}
        </p>
      </header>

      {!locked ? (
        <>
          <p className="mb-3 text-center text-sm text-ink-soft">
            {voter.name}, who do you think is the imposter?
          </p>
          <div className="mb-7 flex flex-col gap-2">
            {options.map((a) => (
              <button
                key={a.player.id}
                onClick={() => setSelected(a.player.id)}
                className={`flex items-center justify-between rounded-lg border px-4 py-3.5 text-left transition-colors ${
                  selected === a.player.id
                    ? "border-crimson bg-crimson text-white"
                    : "border-border bg-surface text-ink"
                }`}
              >
                <span className="text-sm font-medium">
                  <PlayerName name={a.player.name} />
                  {a.player.id === voter.id ? " (yourself)" : ""}
                </span>
                {selected === a.player.id && <span className="text-xs">Selected</span>}
              </button>
            ))}
          </div>
          <button
            onClick={handleConfirm}
            disabled={!selected}
            className="mt-auto w-full rounded-xl bg-indigo py-3.5 text-base font-semibold text-white shadow-sm disabled:opacity-30"
          >
            Lock in vote
          </button>
        </>
      ) : (
        <div className="flex flex-1 flex-col items-center justify-center gap-4 text-center">
          <div className="flex h-20 w-20 items-center justify-center rounded-full border border-crimson bg-crimson/10">
            <span className="text-2xl">✓</span>
          </div>
          <p className="text-sm text-ink-soft">
            Vote locked in. {voter.name} should look away now.
          </p>
          {nextVoter ? (
            <p className="text-sm font-medium text-ink">
              Pass the device to <PlayerName name={nextVoter.name} />
            </p>
          ) : (
            <p className="text-sm font-medium text-ink">
              That was the last vote.
            </p>
          )}
          <button
            onClick={handleNext}
            className="w-full rounded-xl bg-crimson py-3.5 text-base font-semibold text-white shadow-sm active:bg-crimson-dark"
          >
            {isLast ? "Reveal the truth" : `Continue to ${nextVoter?.name}`}
          </button>
        </div>
      )}
    </div>
  );
}
