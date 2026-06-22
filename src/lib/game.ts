import { categories, Word } from "./words";

export type Player = {
  id: string;
  name: string;
};

export type GameSettings = {
  imposterCount: number;
  categoryId: string | null; // null = random mix across all categories
};

export type RoleAssignment = {
  player: Player;
  isImposter: boolean;
};

export type GameRound = {
  word: Word;
  categoryName: string;
  assignments: RoleAssignment[];
};

export function pickRandomWord(categoryId: string | null): { word: Word; categoryName: string } {
  const pool = categoryId ? categories.filter((c) => c.id === categoryId) : categories;

  const cat = pool[Math.floor(Math.random() * pool.length)];
  const word = cat.words[Math.floor(Math.random() * cat.words.length)];
  return { word, categoryName: cat.name };
}

export function assignRoles(players: Player[], imposterCount: number): RoleAssignment[] {
  const shuffled = [...players].sort(() => Math.random() - 0.5);
  const imposterIds = new Set(shuffled.slice(0, imposterCount).map((p) => p.id));

  return players.map((p) => ({
    player: p,
    isImposter: imposterIds.has(p.id),
  }));
}

export function createRound(players: Player[], settings: GameSettings): GameRound {
  const { word, categoryName } = pickRandomWord(settings.categoryId);
  const assignments = assignRoles(players, settings.imposterCount);
  return { word, categoryName, assignments };
}

export function generateId(): string {
  return Math.random().toString(36).slice(2, 10);
}

// ---------------------------------------------------------------------------
// Voting & scoring
// ---------------------------------------------------------------------------

export type VoteMap = Record<string, string>; // voterId -> accusedId

export type PlayerRoundResult = {
  playerId: string;
  name: string;
  isImposter: boolean;
  votedFor?: string; // who they accused (if they voted, i.e. not relevant for imposters' own accuracy)
  correctVote: boolean | null; // null if this player is an imposter (their vote isn't scored for accuracy)
  pointsDelta: number;
  newStreak: number;
  blendBonus?: number; // only set for imposters
  blendRatio?: number; // only set for imposters: fraction of crew fooled
  masterBlend?: boolean; // only set for imposters who beat the series best
};

export type RoundScoringInput = {
  assignments: RoleAssignment[];
  votes: VoteMap;
  streaks: Record<string, number>;
  bestBlendRatio: number;
};

export type RoundScoringOutput = {
  results: PlayerRoundResult[];
  updatedStreaks: Record<string, number>;
  updatedBestBlendRatio: number;
};

const CORRECT_VOTE_POINTS = 2;
const WRONG_VOTE_PENALTY = -1;
const STREAK_BONUS_CAP = 3;
const MASTER_BLEND_BONUS = 2;

export function scoreRound({
  assignments,
  votes,
  streaks,
  bestBlendRatio,
}: RoundScoringInput): RoundScoringOutput {
  const imposterIds = new Set(
    assignments.filter((a) => a.isImposter).map((a) => a.player.id)
  );
  const crew = assignments.filter((a) => !a.isImposter);
  const updatedStreaks: Record<string, number> = { ...streaks };
  let updatedBestBlendRatio = bestBlendRatio;

  const results: PlayerRoundResult[] = [];

  // Score crew members (detectives) based on their votes.
  for (const a of crew) {
    const votedFor = votes[a.player.id];
    const correct = votedFor ? imposterIds.has(votedFor) : false;
    const prevStreak = streaks[a.player.id] ?? 0;

    let pointsDelta: number;
    let newStreak: number;

    if (correct) {
      const streakBonus = Math.min(prevStreak, STREAK_BONUS_CAP);
      pointsDelta = CORRECT_VOTE_POINTS + streakBonus;
      newStreak = prevStreak + 1;
    } else {
      pointsDelta = WRONG_VOTE_PENALTY;
      newStreak = 0;
    }

    updatedStreaks[a.player.id] = newStreak;

    results.push({
      playerId: a.player.id,
      name: a.player.name,
      isImposter: false,
      votedFor,
      correctVote: correct,
      pointsDelta,
      newStreak,
    });
  }

  // Score each imposter based on how well they blended.
  for (const imposterId of imposterIds) {
    const wrongVotes = crew.filter((a) => votes[a.player.id] !== imposterId).length;
    const totalCrewVoters = crew.length;
    const blendRatio = totalCrewVoters > 0 ? wrongVotes / totalCrewVoters : 0;
    const blendBonus = wrongVotes; // +1 per crew member fooled

    const isMasterBlend = totalCrewVoters > 0 && blendRatio > updatedBestBlendRatio;
    if (isMasterBlend) {
      updatedBestBlendRatio = blendRatio;
    }

    const pointsDelta = blendBonus + (isMasterBlend ? MASTER_BLEND_BONUS : 0);
    const imposterPlayer = assignments.find((a) => a.player.id === imposterId)!.player;

    results.push({
      playerId: imposterId,
      name: imposterPlayer.name,
      isImposter: true,
      correctVote: null,
      pointsDelta,
      newStreak: updatedStreaks[imposterId] ?? 0,
      blendBonus,
      blendRatio,
      masterBlend: isMasterBlend,
    });
  }

  return { results, updatedStreaks, updatedBestBlendRatio };
}

export function applyScores(
  scores: Record<string, number>,
  results: PlayerRoundResult[]
): Record<string, number> {
  const next = { ...scores };
  for (const r of results) {
    next[r.playerId] = (next[r.playerId] ?? 0) + r.pointsDelta;
  }
  return next;
}

