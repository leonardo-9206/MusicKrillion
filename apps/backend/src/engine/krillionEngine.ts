import {
  DECADE_LABELS,
  GENRE_LABELS,
  RARITY_ORDER,
  RARITY_TIERS,
  type DecadeFilter,
  type GameFilters,
  type GenreId,
  type KrillionAnswerEntry,
  type KrillionCategory,
  type PublicKrillionQuestion,
  type RarityTierId,
  type SubmitKrillionAnswerResponse,
} from '@musickrillion/shared';
import type { CatalogArtist } from '../services/catalogService.js';
import { findBestMatch } from './normalizer.js';
import { assignRarityTiers, type ScoredEntry } from './rarityScorer.js';
import { SeededRng } from './rng.js';

export interface InternalKrillionQuestion {
  index: number;
  id: string;
  category: KrillionCategory;
  categoryLabel: string;
  prompt: string;
  hint?: string;
  artistImage?: string;
  answers: ScoredEntry[];
}

function poolLabel(pool: GameFilters['pool']): string {
  if (pool === 'papas') return 'del repertorio de tus papás';
  if (pool === 'leo') return 'del repertorio de Leo';
  return 'de nuestro catálogo musical';
}

function buildArtistTracksQuestion(
  artist: CatalogArtist,
  index: number
): InternalKrillionQuestion | null {
  if (artist.tracks.length < 6) return null;
  const sorted = [...artist.tracks].sort((a, b) => b.rank - a.rank);
  const answers = assignRarityTiers(
    sorted.map((t) => ({
      display: t.title,
      aliases: t.rawTitle !== t.title ? [t.rawTitle] : [],
      popularity: t.rank,
      extra: t.albumTitle ? `Álbum: ${t.albumTitle}` : undefined,
    }))
  );

  return {
    index,
    id: `kr-tracks-${artist.id}`,
    category: 'artist_tracks',
    categoryLabel: 'Canciones',
    prompt: `Nombra una canción de ${artist.name}`,
    hint: 'Evita su hit #1 y piensa en un Lado B o Deep Cut',
    artistImage: artist.image,
    answers,
  };
}

function buildArtistAlbumsQuestion(
  artist: CatalogArtist,
  index: number
): InternalKrillionQuestion | null {
  if (artist.albums.length < 4) return null;
  // Estimate album popularity by matching tracks' rank or recency/order
  const albumRank = new Map<string, number>();
  for (const t of artist.tracks) {
    const key = t.albumTitle.toLowerCase();
    albumRank.set(key, Math.max(albumRank.get(key) ?? 0, t.rank));
  }

  const sorted = [...artist.albums].sort((a, b) => {
    const ra = albumRank.get(a.title.toLowerCase()) ?? 0;
    const rb = albumRank.get(b.title.toLowerCase()) ?? 0;
    if (rb !== ra) return rb - ra;
    return (a.releaseYear ?? 2025) - (b.releaseYear ?? 2025);
  });

  const answers = assignRarityTiers(
    sorted.map((alb, i) => ({
      display: alb.title,
      aliases: [],
      popularity: albumRank.get(alb.title.toLowerCase()) ?? Math.max(1, 100 - i * 5),
      extra: alb.releaseYear ? `Año: ${alb.releaseYear}` : undefined,
    }))
  );

  return {
    index,
    id: `kr-albums-${artist.id}`,
    category: 'artist_albums',
    categoryLabel: 'Álbumes',
    prompt: `Nombra un álbum de ${artist.name}`,
    hint: 'Los discos menos mainstream te sumergen más profundo',
    artistImage: artist.image,
    answers,
  };
}

function buildArtistCollabsQuestion(
  artist: CatalogArtist,
  index: number
): InternalKrillionQuestion | null {
  if (artist.collaborators.length < 4) return null;
  // Rank collaborators by highest track rank they appear on
  const collabRank = new Map<string, { rank: number; track: string }>();
  for (const t of artist.tracks) {
    for (const c of t.featuredArtists) {
      const prev = collabRank.get(c);
      if (!prev || t.rank > prev.rank) {
        collabRank.set(c, { rank: t.rank, track: t.title });
      }
    }
  }

  const sorted = [...artist.collaborators].sort(
    (a, b) => (collabRank.get(b)?.rank ?? 0) - (collabRank.get(a)?.rank ?? 0)
  );

  const answers = assignRarityTiers(
    sorted.map((name) => ({
      display: name,
      aliases: [],
      popularity: collabRank.get(name)?.rank ?? 1,
      extra: collabRank.get(name)?.track ? `En: "${collabRank.get(name)!.track}"` : undefined,
    }))
  );

  return {
    index,
    id: `kr-collabs-${artist.id}`,
    category: 'artist_collabs',
    categoryLabel: 'Colaboraciones',
    prompt: `Nombra un artista que haya colaborado con ${artist.name}`,
    hint: 'Piensa en un featuring menos obvio',
    artistImage: artist.image,
    answers,
  };
}

function buildGenreArtistsQuestion(
  genre: Exclude<GenreId, 'all'>,
  artists: CatalogArtist[],
  filters: GameFilters,
  index: number
): InternalKrillionQuestion | null {
  const matching = artists.filter((a) => a.genres.includes(genre));
  if (matching.length < 6) return null;

  const sorted = [...matching].sort((a, b) => b.fans - a.fans);
  const answers = assignRarityTiers(
    sorted.map((a) => ({
      display: a.name,
      aliases: a.aliases,
      popularity: a.fans,
      extra: a.decades.length > 0 ? `Época: ${a.decades.join(', ')}` : undefined,
    }))
  );

  return {
    index,
    id: `kr-genre-${genre}`,
    category: 'genre_artists',
    categoryLabel: 'Por Género',
    prompt: `Nombra un artista de ${GENRE_LABELS[genre]}`,
    hint: `Acepta artistas ${poolLabel(filters.pool)}`,
    answers,
  };
}

function buildDecadeArtistsQuestion(
  decade: Exclude<DecadeFilter, 'all'>,
  artists: CatalogArtist[],
  filters: GameFilters,
  index: number
): InternalKrillionQuestion | null {
  const matching = artists.filter((a) => a.decades.includes(decade));
  if (matching.length < 6) return null;

  const sorted = [...matching].sort((a, b) => b.fans - a.fans);
  const answers = assignRarityTiers(
    sorted.map((a) => ({
      display: a.name,
      aliases: a.aliases,
      popularity: a.fans,
      extra: a.genres[0] ? GENRE_LABELS[a.genres[0]] : undefined,
    }))
  );

  return {
    index,
    id: `kr-decade-${decade}`,
    category: 'decade_artists',
    categoryLabel: 'Por Década',
    prompt: `Nombra un artista icónico de los ${DECADE_LABELS[decade]}`,
    hint: `Artistas con huella en esa época ${poolLabel(filters.pool)}`,
    answers,
  };
}

function buildCrossoverQuestion(
  allArtists: CatalogArtist[],
  index: number
): InternalKrillionQuestion | null {
  const shared = allArtists.filter((a) => a.pool === 'ambos');
  if (shared.length < 5) return null;

  const sorted = [...shared].sort((a, b) => b.fans - a.fans);
  const answers = assignRarityTiers(
    sorted.map((a) => ({
      display: a.name,
      aliases: a.aliases,
      popularity: a.fans,
      extra: a.genres[0] ? GENRE_LABELS[a.genres[0]] : undefined,
    }))
  );

  return {
    index,
    id: 'kr-crossover-shared',
    category: 'crossover_artists',
    categoryLabel: 'Crossover Familiar',
    prompt: 'Nombra un artista que compartan las listas de Leo y sus papás',
    hint: '¡Hay 11 artistas en común entre las dos generaciones!',
    answers,
  };
}

export function generateKrillionRoundSet(
  filteredArtists: CatalogArtist[],
  allCatalog: CatalogArtist[],
  filters: GameFilters,
  seed: string,
  roundsCount: number
): InternalKrillionQuestion[] {
  const rng = new SeededRng(`krillion:${seed}:${filters.pool}:${filters.genre}:${filters.decade}`);

  // Prefer well-known / rich artists for artist-specific prompts so questions feel fair & fun
  const poolWithTracks = filteredArtists.filter((a) => a.tracks.length >= 8);
  const richTrackArtists = rng.shuffle(
    poolWithTracks.length >= roundsCount
      ? poolWithTracks.sort((a, b) => b.fans - a.fans).slice(0, Math.max(40, Math.ceil(poolWithTracks.length * 0.7)))
      : filteredArtists.filter((a) => a.tracks.length >= 6)
  );

  const richAlbumArtists = rng.shuffle(
    filteredArtists
      .filter((a) => a.albums.length >= 4 && a.tracks.length >= 5)
      .sort((a, b) => b.fans - a.fans)
      .slice(0, Math.max(35, Math.ceil(filteredArtists.length * 0.6)))
  );

  const richCollabArtists = rng.shuffle(
    filteredArtists
      .filter((a) => a.collaborators.length >= 4)
      .sort((a, b) => b.fans - a.fans)
      .slice(0, 40)
  );

  const availableGenres = rng.shuffle(
    (Object.keys(GENRE_LABELS) as GenreId[]).filter(
      (g): g is Exclude<GenreId, 'all'> =>
        g !== 'all' &&
        (filters.genre === 'all' || filters.genre === g) &&
        filteredArtists.filter((a) => a.genres.includes(g)).length >= 6
    )
  );

  const availableDecades = rng.shuffle(
    (Object.keys(DECADE_LABELS) as DecadeFilter[]).filter(
      (d): d is Exclude<DecadeFilter, 'all'> =>
        d !== 'all' &&
        (filters.decade === 'all' || filters.decade === d) &&
        filteredArtists.filter((a) => a.decades.includes(d)).length >= 6
    )
  );

  const usedArtistIds = new Set<string>();
  const usedIds = new Set<string>();
  const questions: InternalKrillionQuestion[] = [];

  const allowAlbums = filters.pool === 'leo';

  // Target a fun, varied 7-round mix (no album questions for 'papas' or 'ambos')
  const plan: KrillionCategory[] =
    filters.pool === 'ambos' && filters.genre === 'all' && filters.decade === 'all'
      ? [
          'artist_tracks',
          'genre_artists',
          'artist_tracks',
          'decade_artists',
          'artist_collabs',
          'artist_tracks',
          'crossover_artists',
        ]
      : allowAlbums
        ? [
            'artist_tracks',
            'artist_albums',
            'genre_artists',
            'artist_tracks',
            'decade_artists',
            'artist_collabs',
            'artist_tracks',
          ]
        : [
            'artist_tracks',
            'genre_artists',
            'artist_tracks',
            'decade_artists',
            'artist_collabs',
            'artist_tracks',
            'genre_artists',
          ];

  const tryBuildByCategory = (cat: KrillionCategory, idx: number): InternalKrillionQuestion | null => {
    if (cat === 'artist_albums' && !allowAlbums) return null;
    if (cat === 'artist_tracks') {
      const artist = richTrackArtists.find((a) => !usedArtistIds.has(a.id));
      if (!artist) return null;
      const q = buildArtistTracksQuestion(artist, idx);
      if (q) usedArtistIds.add(artist.id);
      return q;
    }
    if (cat === 'artist_albums') {
      const artist = richAlbumArtists.find((a) => !usedArtistIds.has(a.id));
      if (!artist) return null;
      const q = buildArtistAlbumsQuestion(artist, idx);
      if (q) usedArtistIds.add(artist.id);
      return q;
    }
    if (cat === 'artist_collabs') {
      const artist = richCollabArtists.find((a) => !usedArtistIds.has(a.id));
      if (!artist) return null;
      const q = buildArtistCollabsQuestion(artist, idx);
      if (q) usedArtistIds.add(artist.id);
      return q;
    }
    if (cat === 'genre_artists') {
      const g = availableGenres.find((x) => !usedIds.has(`kr-genre-${x}`));
      if (!g) return null;
      return buildGenreArtistsQuestion(g, filteredArtists, filters, idx);
    }
    if (cat === 'decade_artists') {
      const d = availableDecades.find((x) => !usedIds.has(`kr-decade-${x}`));
      if (!d) return null;
      return buildDecadeArtistsQuestion(d, filteredArtists, filters, idx);
    }
    if (cat === 'crossover_artists') {
      if (usedIds.has('kr-crossover-shared')) return null;
      return buildCrossoverQuestion(allCatalog, idx);
    }
    return null;
  };

  // Fill planned slots
  for (let i = 0; i < roundsCount; i++) {
    const desired = plan[i % plan.length];
    let q = tryBuildByCategory(desired, questions.length);

    if (!q) {
      // Fallback order
      const fallbacks: KrillionCategory[] = allowAlbums
        ? ['artist_tracks', 'artist_albums', 'genre_artists', 'decade_artists', 'artist_collabs']
        : ['artist_tracks', 'genre_artists', 'decade_artists', 'artist_collabs'];
      for (const fb of fallbacks) {
        q = tryBuildByCategory(fb, questions.length);
        if (q) break;
      }
    }

    if (q && !usedIds.has(q.id)) {
      usedIds.add(q.id);
      questions.push(q);
    }
  }

  return questions.map((q, idx) => ({ ...q, index: idx }));
}

export function toPublicKrillionQuestion(q: InternalKrillionQuestion): PublicKrillionQuestion {
  return {
    index: q.index,
    id: q.id,
    category: q.category,
    categoryLabel: q.categoryLabel,
    prompt: q.prompt,
    hint: q.hint,
    totalValidAnswers: q.answers.length,
    artistImage: q.artistImage,
  };
}

export function evaluateKrillionAnswer(
  question: InternalKrillionQuestion,
  userAnswer: string,
  timedOut = false,
  revealOnMiss = true
): SubmitKrillionAnswerResponse {
  const trimmed = userAnswer.trim();

  const match =
    !timedOut && trimmed.length > 0
      ? findBestMatch(
          trimmed,
          question.answers.map((a) => ({
            item: a,
            acceptedStrings: [a.display, ...a.aliases],
          }))
        )
      : null;

  if (!match && !revealOnMiss) {
    return {
      questionIndex: question.index,
      accepted: false,
      submittedAnswer: trimmed,
      tier: 'miss',
      points: 0,
      depthMeters: 0,
    };
  }

  const allByTier: Record<Exclude<RarityTierId, 'miss'>, KrillionAnswerEntry[]> = {
    one_in_a_krillion: [],
    deep_cut: [],
    lado_b: [],
    clasico: [],
    hit_radio: [],
    superficie: [],
  };

  for (const a of question.answers) {
    allByTier[a.tier].push({
      display: a.display,
      tier: a.tier,
      points: a.points,
      extra: a.extra,
    });
  }

  const topRare: KrillionAnswerEntry[] = [];
  for (const tier of RARITY_ORDER) {
    for (const entry of allByTier[tier]) {
      if (topRare.length < 5) topRare.push(entry);
    }
  }

  const mostCommon: KrillionAnswerEntry[] = [
    ...allByTier.superficie,
    ...allByTier.hit_radio,
    ...allByTier.clasico,
  ].slice(0, 5);

  if (!match) {
    return {
      questionIndex: question.index,
      accepted: false,
      submittedAnswer: trimmed,
      tier: 'miss',
      points: 0,
      depthMeters: 0,
      catchReveal: { topRare, mostCommon, allByTier },
    };
  }

  const tierInfo = RARITY_TIERS[match.tier];
  return {
    questionIndex: question.index,
    accepted: true,
    submittedAnswer: trimmed,
    matchedAnswer: match.display,
    matchedExtra: match.extra,
    tier: match.tier,
    points: tierInfo.points,
    depthMeters: tierInfo.depthMeters,
    catchReveal: { topRare, mostCommon, allByTier },
  };
}
