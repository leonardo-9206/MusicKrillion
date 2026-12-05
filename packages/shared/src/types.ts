export type ArtistPool = 'papas' | 'leo' | 'ambos';

export type GameMode = 'krillion' | 'trivia';

export type TriviaInputStyle = 'multiple_choice' | 'expert';

export type TimerPreset = 'normal' | 'relaxed' | 'unlimited';

export type DecadeFilter =
  | 'all'
  | '50s-60s'
  | '70s'
  | '80s'
  | '90s'
  | '2000s'
  | '2010s'
  | '2020s';

export type GenreId =
  | 'all'
  | 'regional_mexicano'
  | 'salsa_tropical'
  | 'pop_balada_es'
  | 'rock_es'
  | 'rock_metal_clasico'
  | 'pop_disco_clasico'
  | 'hiphop_rap'
  | 'reggaeton_urbano'
  | 'rnb_indie_electronica';

export type RarityTierId =
  | 'miss'
  | 'superficie'
  | 'hit_radio'
  | 'clasico'
  | 'lado_b'
  | 'deep_cut'
  | 'one_in_a_krillion';

export interface RarityTierInfo {
  id: RarityTierId;
  label: string;
  subtitle: string;
  points: number;
  depthMeters: number;
  emoji: string;
}

export interface GameFilters {
  pool: ArtistPool;
  decade: DecadeFilter;
  genre: GenreId;
}

export interface StartGameRequest {
  mode: GameMode;
  filters: GameFilters;
  isDaily?: boolean;
  timerPreset?: TimerPreset;
  triviaInputStyle?: TriviaInputStyle;
  roundsCount?: number;
  /** Optional audio-only toggle for Trivia mode */
  audioOnly?: boolean;
}

export type KrillionCategory =
  | 'artist_tracks'
  | 'artist_albums'
  | 'genre_artists'
  | 'decade_artists'
  | 'artist_collabs'
  | 'crossover_artists';

export type TriviaQuestionType =
  | 'audio_guess'
  | 'track_album'
  | 'album_year'
  | 'track_artist'
  | 'blurred_cover';

export interface PublicKrillionQuestion {
  index: number;
  id: string;
  category: KrillionCategory;
  categoryLabel: string;
  prompt: string;
  hint?: string;
  totalValidAnswers: number;
  artistImage?: string;
}

export interface PublicTriviaQuestion {
  index: number;
  id: string;
  type: TriviaQuestionType;
  categoryLabel: string;
  prompt: string;
  subtitle?: string;
  /** Multiple choice options (always provided; used in multiple_choice mode) */
  choices: string[];
  /** Opaque token to stream audio via /api/v1/audio/stream/:clipToken */
  clipToken?: string;
  /** Cover image URL (blurred on frontend until answered when type === 'blurred_cover') */
  coverUrl?: string;
  isCoverBlurred?: boolean;
  /** Autocomplete suggestions for expert mode (never leaks exact single answer) */
  expertSuggestions?: string[];
}

export interface StartGameResponse {
  sessionToken: string;
  mode: GameMode;
  isDaily: boolean;
  dailyDate?: string;
  seed: string;
  filters: GameFilters;
  timerSeconds: number | null;
  triviaInputStyle: TriviaInputStyle;
  totalRounds: number;
  maxPoints: number;
  krillionQuestions?: PublicKrillionQuestion[];
  triviaQuestions?: PublicTriviaQuestion[];
  matchedArtistsCount: number;
}

export interface KrillionAnswerEntry {
  display: string;
  tier: RarityTierId;
  points: number;
  extra?: string;
}

export interface SubmitKrillionAnswerRequest {
  sessionToken: string;
  questionIndex: number;
  answer: string;
  timedOut?: boolean;
  /** When false (default), an invalid guess does not reveal answers so the player can keep trying */
  revealOnMiss?: boolean;
}

export interface SubmitKrillionAnswerResponse {
  questionIndex: number;
  accepted: boolean;
  submittedAnswer: string;
  matchedAnswer?: string;
  matchedExtra?: string;
  tier: RarityTierId;
  points: number;
  depthMeters: number;
  /** Sample of answers grouped by rarity ("El Hallazgo"); omitted on non-final wrong attempts */
  catchReveal?: {
    topRare: KrillionAnswerEntry[];
    mostCommon: KrillionAnswerEntry[];
    allByTier: Record<Exclude<RarityTierId, 'miss'>, KrillionAnswerEntry[]>;
  };
}

export type AudioUnlockStage = 3 | 5 | 10;

export interface SubmitTriviaAnswerRequest {
  sessionToken: string;
  questionIndex: number;
  answer: string;
  /** For audio_guess questions: how many seconds were unlocked (3, 5, or 10) */
  audioSecondsUsed?: AudioUnlockStage;
  timedOut?: boolean;
}

export interface SubmitTriviaAnswerResponse {
  questionIndex: number;
  correct: boolean;
  submittedAnswer: string;
  correctAnswer: string;
  points: number;
  explanation: string;
  coverUrl?: string;
  artistName: string;
  trackTitle?: string;
  albumTitle?: string;
  releaseYear?: number;
}

export interface CatalogStatsResponse {
  totalArtists: number;
  byPool: Record<ArtistPool, number>;
  crossoverCount: number;
  totalTracks: number;
  totalAlbums: number;
  totalAudioReadyTracks: number;
  genres: Array<{ id: GenreId; label: string; count: number }>;
  decades: Array<{ id: DecadeFilter; label: string; count: number }>;
}
