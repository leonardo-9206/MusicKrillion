import type { ArtistPool, GameMode } from '@musickrillion/shared';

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
  lastDailyDate?: string;
  history: HistoryEntry[];
}

const STORAGE_KEY = 'musickrillion_stats_v1';

const DEFAULT_STATS: PlayerStats = {
  gamesPlayed: 0,
  bestKrillionDepth: 0,
  bestTriviaScore: 0,
  dailyStreak: 0,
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

export function recordGameResult(entry: Omit<HistoryEntry, 'id'>): PlayerStats {
  const prev = loadPlayerStats();
  const next: PlayerStats = {
    ...prev,
    gamesPlayed: prev.gamesPlayed + 1,
    bestKrillionDepth:
      entry.mode === 'krillion'
        ? Math.max(prev.bestKrillionDepth, entry.depthMeters ?? 0)
        : prev.bestKrillionDepth,
    bestTriviaScore:
      entry.mode === 'trivia'
        ? Math.max(prev.bestTriviaScore, entry.score)
        : prev.bestTriviaScore,
    history: [
      { ...entry, id: `${Date.now()}-${Math.random().toString(36).slice(2, 6)}` },
      ...prev.history,
    ].slice(0, 20),
  };

  if (entry.isDaily && entry.date !== prev.lastDailyDate) {
    // Check if yesterday was played for consecutive streak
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
