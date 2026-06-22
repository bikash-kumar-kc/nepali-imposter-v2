"use client";

import { useState } from "react";
import { RoleAssignment } from "@/lib/game";
import PlayerName from "@/components/PlayerName";

type Props = {
  assignments: RoleAssignment[];
  currentIndex: number;
  word: { en: string; ne: string };
  categoryName: string;
  onNext: () => void;
};

export default function RevealScreen({
  assignments,
  currentIndex,
  word,
  categoryName,
  onNext,
}: Props) {
  const [revealed, setRevealed] = useState(false);
  const [hasPeeked, setHasPeeked] = useState(false);
  const current = assignments[currentIndex];
  const isLast = currentIndex === assignments.length - 1;

  function startReveal() {
    setRevealed(true);
    setHasPeeked(true);
  }

  function endReveal() {
    setRevealed(false);
  }

  function handleNext() {
    setHasPeeked(false);
    setRevealed(false);
    onNext();
  }

  return (
    <div className="flex min-h-dvh flex-col items-center justify-between bg-paper px-5 py-8">
      <div className="w-full text-center">
        <p className="text-xs font-semibold uppercase tracking-[0.18em] text-crimson">
          Pass the device to
        </p>
        <h1 className="font-display mt-1 text-2xl font-semibold text-ink">
          <PlayerName name={current.player.name} />
        </h1>
        <p className="mt-1 text-xs text-ink-soft">
          Player {currentIndex + 1} of {assignments.length}
        </p>
      </div>

      <div className="flex w-full flex-1 items-center justify-center py-8">
        <div
          role="button"
          tabIndex={0}
          aria-pressed={revealed}
          onPointerDown={startReveal}
          onPointerUp={endReveal}
          onPointerLeave={endReveal}
          onKeyDown={(e) => {
            if (e.key === "Enter" || e.key === " ") startReveal();
          }}
          onKeyUp={endReveal}
          className="h-64 w-56 select-none [perspective:1000px]"
          style={{ touchAction: "none" }}
        >
          <div
            className="relative h-full w-full transition-transform duration-300 [transform-style:preserve-3d]"
            style={{
              transform: revealed ? "rotateY(180deg)" : "rotateY(0deg)",
            }}
          >
            {/* Front face — face down */}
            <div
              className="absolute inset-0 flex flex-col items-center justify-center gap-3 rounded-2xl border border-border bg-surface shadow-sm [backface-visibility:hidden]"
              style={{
                clipPath:
                  "polygon(0% 4%, 4% 0%, 12% 3%, 20% 0%, 28% 3%, 36% 0%, 44% 3%, 52% 0%, 60% 3%, 68% 0%, 76% 3%, 84% 0%, 92% 3%, 100% 0%, 100% 100%, 0% 100%)",
              }}
            >
              <div className="h-3 w-3 rounded-full bg-crimson" />
              <span className="font-display text-lg text-ink">
                {hasPeeked ? "Hold to view again" : "Hold to reveal"}
              </span>
              <span className="px-6 text-center text-xs text-ink-soft">
                Only {current.player.name} should look
              </span>
            </div>

            {/* Back face — the secret */}
            <div
              className="absolute inset-0 flex flex-col items-center justify-center gap-3 rounded-2xl border border-crimson bg-surface px-5 text-center shadow-sm [backface-visibility:hidden]"
              style={{ transform: "rotateY(180deg)" }}
            >
              {current.isImposter ? (
                <>
                  <span className="text-xs font-semibold uppercase tracking-[0.18em] text-crimson">
                    You are the
                  </span>
                  <span className="font-display text-3xl font-semibold text-crimson">
                    Imposter
                  </span>
                  <span className="mt-1 text-xs text-ink-soft">
                    Category: {categoryName}
                  </span>
                  <span className="text-xs text-ink-soft">
                    Blend in. Don&apos;t get caught.
                  </span>
                </>
              ) : (
                <>
                  <span className="text-xs font-semibold uppercase tracking-[0.18em] text-indigo">
                    {categoryName}
                  </span>
                  <span className="font-display text-3xl font-semibold text-ink">
                    {word.en}
                  </span>
                  <span className="font-display text-xl text-ink-soft">
                    {word.ne}
                  </span>
                </>
              )}
            </div>
          </div>
        </div>
      </div>

      <button
        onClick={handleNext}
        disabled={!hasPeeked}
        className="w-full rounded-xl bg-indigo py-3.5 text-base font-semibold text-white shadow-sm disabled:opacity-30"
      >
        {isLast ? "Everyone has seen it — start discussion" : "Next player"}
      </button>
    </div>
  );
}
