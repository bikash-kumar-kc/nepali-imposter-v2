"use client";

import { useState } from "react";
import { categories } from "@/lib/words";
import { Player } from "@/lib/game";
import CategorySheet from "@/components/CategorySheet";
import PlayerName from "@/components/PlayerName";

type Props = {
  players: Player[];
  onAddPlayer: (name: string) => void;
  onRemovePlayer: (id: string) => void;
  onRenamePlayer: (id: string, name: string) => void;
  imposterCount: number;
  onImposterCountChange: (n: number) => void;
  selectedCategoryId: string | null;
  onSelectCategory: (id: string | null) => void;
  totalRounds: number;
  onTotalRoundsChange: (n: number) => void;
  onStart: () => void;
  error: string | null;
};

const ROUND_OPTIONS = [3, 5, 7];

function EditableChip({
  player,
  onRename,
  onRemove,
}: {
  player: Player;
  onRename: (name: string) => void;
  onRemove: () => void;
}) {
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState(player.name);

  function startEditing() {
    setDraft(player.name);
    setEditing(true);
  }

  function commit() {
    const trimmed = draft.trim();
    if (trimmed) onRename(trimmed);
    setEditing(false);
  }

  function cancel() {
    setDraft(player.name);
    setEditing(false);
  }

  return (
    <li className="flex items-center gap-1.5 rounded-full border border-border bg-paper px-3 py-1.5 text-sm text-ink">
      {editing ? (
        <input
        name="text"
  autoFocus
  value={draft}
  onChange={(e) => setDraft(e.target.value)}
  onFocus={(e) => e.currentTarget.select()}
  onBlur={commit}
  onKeyDown={(e) => {
    if (e.key === "Enter") commit();
    if (e.key === "Escape") cancel();
  }}
  maxLength={20}
  className="w-24 text-sm  outline-none border-none focus:outline-none focus:border-none  focus:ring-0"
/>
      ) : (
        <span>
          <PlayerName name={player.name} />
        </span>
      )}

      {!editing && (
        <button
          onClick={startEditing}
          aria-label={`Rename ${player.name}`}
          className="text-ink-soft hover:text-indigo"
        >
          ✎
        </button>
      )}

      <button
        onClick={onRemove}
        aria-label={`Remove ${player.name}`}
        className="text-ink-soft hover:text-crimson"
      >
        ×
      </button>
    </li>
  );
}

function Card({
  title,
  subtitle,
  children,
}: {
  title: string;
  subtitle?: string;
  children: React.ReactNode;
}) {
  return (
    <section className="mb-4 rounded-2xl border border-border bg-surface p-4">
      <h2 className="text-sm font-semibold text-ink">{title}</h2>
      {subtitle && <p className="mt-0.5 text-xs text-ink-soft">{subtitle}</p>}
      <div className="mt-3">{children}</div>
    </section>
  );
}

export default function SetupScreen({
  players,
  onAddPlayer,
  onRemovePlayer,
  onRenamePlayer,
  imposterCount,
  onImposterCountChange,
  selectedCategoryId,
  onSelectCategory,
  totalRounds,
  onTotalRoundsChange,
  onStart,
  error,
}: Props) {
  const [name, setName] = useState("");
  const [sheetOpen, setSheetOpen] = useState(false);

  function handleAdd() {
    const trimmed = name.trim();
    if (!trimmed) return;
    onAddPlayer(trimmed);
    setName("");
  }

  const maxImposters = Math.max(1, players.length - 2);
  const selectedCategory = categories.find((c) => c.id === selectedCategoryId);

  return (
    <div className="flex min-h-dvh flex-col bg-paper px-4 pb-10 pt-7 sm:px-5">
      <header className="mb-6">
        <p className="text-xs font-semibold uppercase tracking-[0.18em] text-crimson">
          Nepali Party Game
        </p>
        <h1 className="font-display mt-1 text-3xl font-semibold text-ink">
          Kohi Ho?
        </h1>
        <p className="mt-1 text-sm text-ink-soft">
          Everyone gets the same word. One of you doesn&apos;t.
        </p>
      </header>

      {/* Players */}
      <Card title={`Players (${players.length})`} subtitle="Tap ✎ to rename a player">
        <div className="flex gap-2">
          <input
            value={name}
            onChange={(e) => setName(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && handleAdd()}
            placeholder="Add a player name"
            maxLength={20}
            className="min-w-0 flex-1 rounded-lg border border-border bg-paper px-3.5 py-2.5 text-sm text-ink placeholder:text-ink-soft/70 focus:border-indigo"
          />
          <button
            onClick={handleAdd}
            className="shrink-0 rounded-lg bg-indigo px-4 text-sm font-semibold text-white active:opacity-80"
          >
            Add
          </button>
        </div>

        {players.length > 0 && (
          <ul className="mt-3 flex flex-wrap gap-2">
            {players.map((p) => (
              <EditableChip
                key={p.id}
                player={p}
                onRename={(name) => onRenamePlayer(p.id, name)}
                onRemove={() => onRemovePlayer(p.id)}
              />
            ))}
          </ul>
        )}
      </Card>

      {/* Imposter count */}
      <Card title="Imposters" subtitle="How many players don't get the word">
        <div className="flex flex-wrap items-center gap-3">
          <button
            onClick={() => onImposterCountChange(Math.max(1, imposterCount - 1))}
            className="h-10 w-10 rounded-lg border border-border bg-paper text-lg text-ink active:bg-border/40"
            aria-label="Decrease imposters"
          >
            −
          </button>
          <span className="font-display w-6 text-center text-lg font-semibold text-ink">
            {imposterCount}
          </span>
          <button
            onClick={() =>
              onImposterCountChange(Math.min(maxImposters, imposterCount + 1))
            }
            className="h-10 w-10 rounded-lg border border-border bg-paper text-lg text-ink active:bg-border/40"
            aria-label="Increase imposters"
          >
            +
          </button>
          <span className="text-xs text-ink-soft">
            up to {Math.max(1, maxImposters)} with {players.length || "—"} players
          </span>
        </div>
      </Card>

      {/* Rounds in series */}
      <Card title="Rounds in this series" subtitle="Points carry across rounds">
        <div className="flex gap-2">
          {ROUND_OPTIONS.map((n) => (
            <button
              key={n}
              onClick={() => onTotalRoundsChange(n)}
              className={`flex-1 rounded-lg border py-2.5 text-sm font-medium transition-colors ${
                totalRounds === n
                  ? "border-indigo bg-indigo text-white"
                  : "border-border bg-paper text-ink-soft"
              }`}
            >
              {n}
            </button>
          ))}
        </div>
      </Card>

      {/* Category */}
      <Card title="Category" subtitle="Pick one category for the whole series">
        <button
          onClick={() => setSheetOpen(true)}
          className="flex w-full items-center justify-between rounded-lg border border-border bg-paper px-4 py-3"
        >
          <span className="text-sm font-medium text-ink">
            {selectedCategory ? (
              <>
                {selectedCategory.name}{" "}
                <span className="text-ink-soft">{selectedCategory.nameNe}</span>
              </>
            ) : (
              <span className="text-ink-soft">Random mix (all categories)</span>
            )}
          </span>
          <span className="text-xs font-semibold text-indigo">
            {selectedCategory ? "Change" : "Choose"}
          </span>
        </button>
      </Card>

      <CategorySheet
        open={sheetOpen}
        selectedId={selectedCategoryId}
        onSelect={onSelectCategory}
        onClose={() => setSheetOpen(false)}
      />

      <div className="mt-2">
        {error && (
          <p className="mb-3 rounded-lg bg-crimson/10 px-3 py-2 text-sm text-crimson-dark">
            {error}
          </p>
        )}
        <button
          onClick={onStart}
          className="w-full rounded-xl bg-crimson py-3.5 text-base font-semibold text-white shadow-sm active:bg-crimson-dark"
        >
          Start series
        </button>
      </div>
    </div>
  );
}
