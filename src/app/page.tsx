"use client";

import { useState } from "react";
import {
  Player,
  GameRound,
  VoteMap,
  PlayerRoundResult,
  createRound,
  generateId,
  scoreRound,
  applyScores,
} from "@/lib/game";
import SetupScreen from "@/components/SetupScreen";
import RevealScreen from "@/components/RevealScreen";
import DiscussScreen from "@/components/DiscussScreen";
import VoteScreen from "@/components/VoteScreen";
import ResultScreen from "@/components/ResultScreen";
import LeaderboardScreen from "@/components/LeaderboardScreen";
import FinalResultsScreen from "@/components/FinalResultsScreen";

type Phase =
  | "setup"
  | "reveal"
  | "discuss"
  | "vote"
  | "result"
  | "leaderboard"
  | "final";

export default function Home() {
  const [phase, setPhase] = useState<Phase>("setup");
  const [players, setPlayers] = useState<Player[]>(() => [
    { id: generateId(), name: "Player 1" },
    { id: generateId(), name: "Player 2" },
    { id: generateId(), name: "Player 3" },
  ]);
  const [imposterCount, setImposterCount] = useState(1);
  const [selectedCategoryId, setSelectedCategoryId] = useState<string | null>(null);
  const [totalRounds, setTotalRounds] = useState(5);
  const [error, setError] = useState<string | null>(null);

  const [round, setRound] = useState<GameRound | null>(null);
  const [revealIndex, setRevealIndex] = useState(0);
  const [roundNumber, setRoundNumber] = useState(1);

  // Series-wide scoring state.
  const [scores, setScores] = useState<Record<string, number>>({});
  const [streaks, setStreaks] = useState<Record<string, number>>({});
  const [bestBlendRatio, setBestBlendRatio] = useState(0);
  const [lastResults, setLastResults] = useState<PlayerRoundResult[]>([]);
  const [imposterStats, setImposterStats] = useState<
    Record<string, { name: string; totalBlendPoints: number; bestRatio: number; timesImposter: number }>
  >({});

  function handleAddPlayer(name: string) {
    setError(null);
    setPlayers((prev) => [...prev, { id: generateId(), name }]);
  }

  function handleRemovePlayer(id: string) {
    setPlayers((prev) => prev.filter((p) => p.id !== id));
  }

  function handleRenamePlayer(id: string, name: string) {
    setPlayers((prev) => prev.map((p) => (p.id === id ? { ...p, name } : p)));
  }

  function startRound(existingPlayers: Player[]) {
    const safeImposterCount = Math.min(
      imposterCount,
      Math.max(1, existingPlayers.length - 2)
    );
    const newRound = createRound(existingPlayers, {
      imposterCount: safeImposterCount,
      categoryId: selectedCategoryId,
    });
    setRound(newRound);
    setRevealIndex(0);
    setPhase("reveal");
  }

  function handleStartSeries() {
    if (players.length < 3) {
      setError("Add at least 3 players to start.");
      return;
    }
    setScores({});
    setStreaks({});
    setBestBlendRatio(0);
    setImposterStats({});
    setRoundNumber(1);
    startRound(players);
  }

  function handleRevealNext() {
    if (!round) return;
    if (revealIndex < round.assignments.length - 1) {
      setRevealIndex((i) => i + 1);
    } else {
      setPhase("discuss");
    }
  }

  function handleVotesCast(votes: VoteMap) {
    if (!round) return;
    const { results, updatedStreaks, updatedBestBlendRatio } = scoreRound({
      assignments: round.assignments,
      votes,
      streaks,
      bestBlendRatio,
    });
    setLastResults(results);
    setStreaks(updatedStreaks);
    setBestBlendRatio(updatedBestBlendRatio);
    setScores((prev) => applyScores(prev, results));

    setImposterStats((prev) => {
      const next = { ...prev };
      for (const r of results) {
        if (!r.isImposter) continue;
        const existing = next[r.playerId] ?? {
          name: r.name,
          totalBlendPoints: 0,
          bestRatio: 0,
          timesImposter: 0,
        };
        next[r.playerId] = {
          name: r.name,
          totalBlendPoints: existing.totalBlendPoints + (r.blendBonus ?? 0),
          bestRatio: Math.max(existing.bestRatio, r.blendRatio ?? 0),
          timesImposter: existing.timesImposter + 1,
        };
      }
      return next;
    });

    setPhase("result");
  }

  function handleContinueFromResult() {
    setPhase("leaderboard");
  }

  function handleNextFromLeaderboard() {
    if (roundNumber >= totalRounds) {
      setPhase("final");
    } else {
      setRoundNumber((n) => n + 1);
      startRound(players);
    }
  }

  function handleNewSeries() {
    setPhase("setup");
    setRound(null);
    setError(null);
    setScores({});
    setStreaks({});
    setBestBlendRatio(0);
    setImposterStats({});
    setRoundNumber(1);
  }

  if (phase === "setup") {
    return (
      <SetupScreen
        players={players}
        onAddPlayer={handleAddPlayer}
        onRemovePlayer={handleRemovePlayer}
        onRenamePlayer={handleRenamePlayer}
        imposterCount={imposterCount}
        onImposterCountChange={setImposterCount}
        selectedCategoryId={selectedCategoryId}
        onSelectCategory={setSelectedCategoryId}
        totalRounds={totalRounds}
        onTotalRoundsChange={setTotalRounds}
        onStart={handleStartSeries}
        error={error}
      />
    );
  }

  if (phase === "reveal" && round) {
    return (
      <RevealScreen
        assignments={round.assignments}
        currentIndex={revealIndex}
        word={round.word}
        categoryName={round.categoryName}
        onNext={handleRevealNext}
      />
    );
  }

  if (phase === "discuss" && round) {
    return (
      <DiscussScreen
        players={players}
        onProceedToVote={() => setPhase("vote")}
      />
    );
  }

  if (phase === "vote" && round) {
    return <VoteScreen assignments={round.assignments} onAllVotesCast={handleVotesCast} />;
  }

  if (phase === "result" && round) {
    const imposterNames = round.assignments
      .filter((a) => a.isImposter)
      .map((a) => a.player.name);
    return (
      <ResultScreen
        imposterNames={imposterNames}
        results={lastResults}
        word={round.word}
        categoryName={round.categoryName}
        roundNumber={roundNumber}
        totalRounds={totalRounds}
        onContinue={handleContinueFromResult}
      />
    );
  }

  if (phase === "leaderboard") {
    return (
      <LeaderboardScreen
        players={players}
        scores={scores}
        roundNumber={roundNumber}
        totalRounds={totalRounds}
        onNext={handleNextFromLeaderboard}
      />
    );
  }

  if (phase === "final") {
    return (
      <FinalResultsScreen
        players={players}
        scores={scores}
        imposterStats={imposterStats}
        totalRounds={totalRounds}
        onNewSeries={handleNewSeries}
      />
    );
  }

  return null;
}
