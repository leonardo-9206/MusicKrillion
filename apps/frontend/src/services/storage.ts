import type { ArtistPool, GameMode } from '@musickrillion/shared';

export type DivingBuddyId = 'diver' | 'shrimp' | 'octopus' | 'golden_jelly';

export interface DivingBuddyInfo {
  id: DivingBuddyId;
  name: string;
  description: string;
  unlockRequirement: string;
  isUnlocked: (stats: PlayerStats) => boolean;
}

export interface HistoryEntry {
  id: string;
  date: string;
  mode: GameMode;
  isDaily: boolean;
  pool: ArtistPool;
  score: number;
  maxScore: number;
  depthMeters?: number;
}

export interface PlayerStats {
  gamesPlayed: number;
  bestKrillionDepth: number;
  bestTriviaScore: number;
  dailyStreak: number;
  krillionHits: number;
  selectedBuddy: DivingBuddyId;
  lastDailyDate?: string;
  history: HistoryEntry[];
}

export const DIVING_BUDDIES: DivingBuddyInfo[] = [
  {
    id: 'diver',
    name: 'Buzo Melómano',
    description: 'Buzo clásico con audífonos bioluminiscentes.',
    unlockRequirement: 'Disponible desde el inicio',
    isUnlocked: () => true,
  },
  {
    id: 'shrimp',
    name: 'Camarón Salsero',
    description: 'Un krill dorado con ritmo de pista de baile.',
    unlockRequirement: 'Completa 1 partida o alcanza 1,500 m',
    isUnlocked: (s) => s.gamesPlayed >= 1 || s.bestKrillionDepth >= 1500,
  },
  {
    id: 'octopus',
    name: 'Pulpo DJ',
    description: 'Ocho tentáculos mezclando vinilos abisales.',
    unlockRequirement: 'Alcanza 3,500 m de profundidad en Krillion',
    isUnlocked: (s) => s.bestKrillionDepth >= 3500,
  },
  {
    id: 'golden_jelly',
    name: 'Medusa Vinilo de Oro',
    description: 'La joya más rara del océano musical.',
    unlockRequirement: 'Logra un "One in a Krillion!" o 5,000 m',
    isUnlocked: (s) => s.krillionHits >= 1 || s.bestKrillionDepth >= 5000,
  },
];

const STORAGE_KEY = 'musickrillion_stats_v1';

const DEFAULT_STATS: PlayerStats = {
  gamesPlayed: 0,
  bestKrillionDepth: 0,
  bestTriviaScore: 0,
  dailyStreak: 0,
  krillionHits: 0,
  selectedBuddy: 'diver',
  history: [],
};

export function loadPlayerStats(): PlayerStats {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return DEFAULT_STATS;
    return { ...DEFAULT_STATS, ...JSON.parse(raw) };
  } catch {
    return DEFAULT_STATS;
  }
}

export function selectDivingBuddy(buddy: DivingBuddyId): PlayerStats {
  const prev = loadPlayerStats();
  const next: PlayerStats = { ...prev, selectedBuddy: buddy };
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
  } catch {
    // ignore quota errors
  }
  return next;
}

export function recordGameResult(
  entry: Omit<HistoryEntry, 'id'> & { krillionTierHits?: number }
): PlayerStats {
  const prev = loadPlayerStats();
  const { krillionTierHits = 0, ...historyItem } = entry;

  const next: PlayerStats = {
    ...prev,
    gamesPlayed: prev.gamesPlayed + 1,
    krillionHits: prev.krillionHits + krillionTierHits,
    bestKrillionDepth:
      entry.mode === 'krillion'
        ? Math.max(prev.bestKrillionDepth, entry.depthMeters ?? 0)
        : prev.bestKrillionDepth,
    bestTriviaScore:
      entry.mode === 'trivia'
        ? Math.max(prev.bestTriviaScore, entry.score)
        : prev.bestTriviaScore,
    history: [
      { ...historyItem, id: `${Date.now()}-${Math.random().toString(36).slice(2, 6)}` },
      ...prev.history,
    ].slice(0, 20),
  };

  if (entry.isDaily && entry.date !== prev.lastDailyDate) {
    if (prev.lastDailyDate) {
      const prevDate = new Date(`${prev.lastDailyDate}T12:00:00Z`);
      const currDate = new Date(`${entry.date}T12:00:00Z`);
      const diffDays = Math.round((currDate.getTime() - prevDate.getTime()) / (1000 * 60 * 60 * 24));
      next.dailyStreak = diffDays === 1 ? prev.dailyStreak + 1 : 1;
    } else {
      next.dailyStreak = 1;
    }
    next.lastDailyDate = entry.date;
  }

  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
  } catch {
    // ignore quota errors
  }

  return next;
}
