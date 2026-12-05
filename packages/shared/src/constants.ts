import type {
  AudioUnlockStage,
  DecadeFilter,
  GenreId,
  RarityTierId,
  RarityTierInfo,
  TimerPreset,
} from './types.js';

export const RARITY_TIERS: Record<RarityTierId, RarityTierInfo> = {
  miss: {
    id: 'miss',
    label: 'Sin captura',
    subtitle: 'Respuesta inválida o fuera de tiempo',
    points: 0,
    depthMeters: 0,
    emoji: '⬛',
  },
  superficie: {
    id: 'superficie',
    label: 'Superficie',
    subtitle: 'El hit más obvio',
    points: 10,
    depthMeters: 100,
    emoji: '🫧',
  },
  hit_radio: {
    id: 'hit_radio',
    label: 'Hit de Radio',
    subtitle: 'Muy sonada',
    points: 15,
    depthMeters: 150,
    emoji: '📻',
  },
  clasico: {
    id: 'clasico',
    label: 'Clásico de Álbum',
    subtitle: 'Buen oído',
    points: 30,
    depthMeters: 300,
    emoji: '💿',
  },
  lado_b: {
    id: 'lado_b',
    label: 'Lado B',
    subtitle: 'Respuesta poco común',
    points: 60,
    depthMeters: 600,
    emoji: '🎶',
  },
  deep_cut: {
    id: 'deep_cut',
    label: 'Deep Cut',
    subtitle: 'Joya escondida',
    points: 85,
    depthMeters: 850,
    emoji: '🐙',
  },
  one_in_a_krillion: {
    id: 'one_in_a_krillion',
    label: 'One in a Krillion!',
    subtitle: 'Una entre un millón',
    points: 100,
    depthMeters: 1000,
    emoji: '👑',
  },
};

export const RARITY_ORDER: Exclude<RarityTierId, 'miss'>[] = [
  'one_in_a_krillion',
  'deep_cut',
  'lado_b',
  'clasico',
  'hit_radio',
  'superficie',
];

export const AUDIO_STAGE_POINTS: Record<AudioUnlockStage, number> = {
  3: 100,
  5: 70,
  10: 40,
};

export const TIMER_SECONDS_MAP: Record<TimerPreset, number | null> = {
  normal: 25,
  relaxed: 45,
  unlimited: null,
};

export const GENRE_LABELS: Record<GenreId, string> = {
  all: 'Todos los géneros',
  regional_mexicano: 'Regional Mexicano',
  salsa_tropical: 'Salsa, Cumbia y Tropical',
  pop_balada_es: 'Pop y Balada en Español',
  rock_es: 'Rock en Español',
  rock_metal_clasico: 'Rock y Metal Clásico',
  pop_disco_clasico: 'Pop y Disco Clásico',
  hiphop_rap: 'Hip-Hop y Rap',
  reggaeton_urbano: 'Reggaetón y Urbano',
  rnb_indie_electronica: 'R&B, Indie y Electrónica',
};

export const DECADE_LABELS: Record<DecadeFilter, string> = {
  all: 'Todas las décadas',
  '50s-60s': '50s – 60s',
  '70s': '70s',
  '80s': '80s',
  '90s': '90s',
  '2000s': '2000s',
  '2010s': '2010s',
  '2020s': '2020s',
};

export const DEFAULT_ROUNDS = 7;
