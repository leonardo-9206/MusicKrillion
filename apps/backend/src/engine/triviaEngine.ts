import {
  AUDIO_STAGE_POINTS,
  type AudioUnlockStage,
  type GameFilters,
  type PublicTriviaQuestion,
  type SubmitTriviaAnswerResponse,
  type TriviaQuestionType,
} from '@musickrillion/shared';
import { encodeClipToken } from '../services/audioService.js';
import type { CatalogArtist, CatalogTrack } from '../services/catalogService.js';
import { isFuzzyMatch } from './normalizer.js';
import { SeededRng } from './rng.js';

export interface InternalTriviaQuestion {
  index: number;
  id: string;
  type: TriviaQuestionType;
  categoryLabel: string;
  prompt: string;
  subtitle?: string;
  choices: string[];
  correctAnswer: string;
  acceptedAliases: string[];
  clipToken?: string;
  coverUrl?: string;
  isCoverBlurred?: boolean;
  expertSuggestions?: string[];
  explanation: string;
  artistName: string;
  trackTitle?: string;
  albumTitle?: string;
  releaseYear?: number;
}

function uniqueStrings(arr: string[]): string[] {
  const seen = new Set<string>();
  const out: string[] = [];
  for (const s of arr) {
    const k = s.toLowerCase().trim();
    if (!k || seen.has(k)) continue;
    seen.add(k);
    out.push(s);
  }
  return out;
}

function pickTrackDistractors(
  targetArtist: CatalogArtist,
  targetTrack: CatalogTrack,
  poolArtists: CatalogArtist[],
  rng: SeededRng,
  count: number
): string[] {
  // Mix 1-2 tracks from the same artist (makes it genuinely fun!) + tracks from same genre
  const sameArtistTracks = rng.shuffle(
    targetArtist.tracks
      .filter((t) => t.title.toLowerCase() !== targetTrack.title.toLowerCase())
      .map((t) => `${t.title} — ${targetArtist.name}`)
  );

  const peerArtists = rng.shuffle(
    poolArtists.filter(
      (a) =>
        a.id !== targetArtist.id &&
        a.tracks.length > 0 &&
        a.genres.some((g) => targetArtist.genres.includes(g))
    )
  );
  const fallbackArtists = rng.shuffle(
    poolArtists.filter((a) => a.id !== targetArtist.id && a.tracks.length > 0)
  );

  const otherTracks: string[] = [];
  for (const a of [...peerArtists, ...fallbackArtists]) {
    if (otherTracks.length >= 10) break;
    const t = a.tracks[0];
    if (t && t.title.toLowerCase() !== targetTrack.title.toLowerCase()) {
      otherTracks.push(`${t.title} — ${a.name}`);
    }
  }

  const chosen = uniqueStrings([
    ...sameArtistTracks.slice(0, 1),
    ...otherTracks,
    ...sameArtistTracks.slice(1),
  ]).slice(0, count);

  return chosen;
}

function buildAudioGuessQuestion(
  artist: CatalogArtist,
  poolArtists: CatalogArtist[],
  rng: SeededRng,
  index: number
): InternalTriviaQuestion | null {
  const previewTracks = artist.tracks.filter((t) => t.hasPreview).slice(0, 10);
  if (previewTracks.length === 0) return null;

  const track = rng.pick(previewTracks);
  const correctLabel = `${track.title} — ${artist.name}`;
  const distractors = pickTrackDistractors(artist, track, poolArtists, rng, 3);
  if (distractors.length < 3) return null;

  const choices = rng.shuffle([correctLabel, ...distractors]);

  // Build rich autocomplete pool for Expert mode (does NOT spoil the single answer)
  const suggestionPool = uniqueStrings([
    track.title,
    ...artist.tracks.slice(0, 12).map((t) => t.title),
    ...rng
      .shuffle(poolArtists.filter((a) => a.id !== artist.id && a.tracks.length > 0))
      .slice(0, 20)
      .flatMap((a) => a.tracks.slice(0, 2).map((t) => t.title)),
  ]).sort((a, b) => a.localeCompare(b, 'es'));

  return {
    index,
    id: `tr-audio-${artist.id}-${track.deezerId}`,
    type: 'audio_guess',
    categoryLabel: 'Clip de Audio',
    prompt: 'Escucha el fragmento y adivina qué canción es',
    subtitle: 'Empieza con 3s (100 pts). Puedes desbloquear 5s (70 pts) o 10s (40 pts).',
    choices,
    correctAnswer: correctLabel,
    acceptedAliases: [track.title, track.rawTitle, `${track.title} - ${artist.name}`],
    clipToken: encodeClipToken({
      deezerId: track.deezerId,
      artistName: artist.name,
      trackTitle: track.title,
    }),
    coverUrl: track.albumCover || artist.image,
    isCoverBlurred: true,
    expertSuggestions: suggestionPool,
    explanation: `"${track.title}" de ${artist.name}${track.albumTitle ? ` (álbum ${track.albumTitle})` : ''}.`,
    artistName: artist.name,
    trackTitle: track.title,
    albumTitle: track.albumTitle,
    releaseYear: track.releaseYear,
  };
}

function buildTrackAlbumQuestion(
  artist: CatalogArtist,
  poolArtists: CatalogArtist[],
  rng: SeededRng,
  index: number
): InternalTriviaQuestion | null {
  const validTracks = artist.tracks
    .slice(0, 10)
    .filter((t) => t.albumTitle && t.albumTitle.toLowerCase() !== t.title.toLowerCase());
  if (validTracks.length === 0 || artist.albums.length < 2) return null;

  const track = rng.pick(validTracks);
  const sameArtistAlbums = artist.albums
    .map((a) => a.title)
    .filter((title) => title.toLowerCase() !== track.albumTitle.toLowerCase());

  const peerAlbums = rng
    .shuffle(poolArtists.filter((a) => a.id !== artist.id && a.albums.length > 0))
    .flatMap((a) => a.albums.slice(0, 2).map((al) => al.title))
    .filter((title) => title.toLowerCase() !== track.albumTitle.toLowerCase());

  const distractors = uniqueStrings([...rng.shuffle(sameArtistAlbums), ...peerAlbums]).slice(0, 3);
  if (distractors.length < 3) return null;

  return {
    index,
    id: `tr-album-${artist.id}-${track.deezerId}`,
    type: 'track_album',
    categoryLabel: '¿De qué álbum es?',
    prompt: `¿En qué álbum aparece "${track.title}" de ${artist.name}?`,
    choices: rng.shuffle([track.albumTitle, ...distractors]),
    correctAnswer: track.albumTitle,
    acceptedAliases: [track.albumTitle],
    coverUrl: track.albumCover,
    isCoverBlurred: true,
    expertSuggestions: uniqueStrings([track.albumTitle, ...artist.albums.map((a) => a.title)]).sort(),
    explanation: `"${track.title}" forma parte del álbum "${track.albumTitle}" de ${artist.name}.`,
    artistName: artist.name,
    trackTitle: track.title,
    albumTitle: track.albumTitle,
    releaseYear: track.releaseYear,
  };
}

function buildAlbumYearQuestion(
  artist: CatalogArtist,
  rng: SeededRng,
  index: number
): InternalTriviaQuestion | null {
  const datedAlbums = artist.albums.filter(
    (a) => a.releaseYear && a.releaseYear >= 1955 && a.releaseYear <= 2025
  );
  if (datedAlbums.length === 0) return null;

  const album = rng.pick(datedAlbums);
  const year = album.releaseYear!;

  // Generate 3 plausible nearby years
  const offsets = rng.shuffle([-4, -3, -2, -1, 1, 2, 3, 4, 5, -5]);
  const wrongYears: string[] = [];
  for (const off of offsets) {
    const candidate = year + off;
    if (candidate >= 1950 && candidate <= 2026 && candidate !== year) {
      wrongYears.push(String(candidate));
    }
    if (wrongYears.length >= 3) break;
  }

  return {
    index,
    id: `tr-year-${artist.id}-${album.deezerId}`,
    type: 'album_year',
    categoryLabel: 'Año de Lanzamiento',
    prompt: `¿En qué año salió el álbum "${album.title}" de ${artist.name}?`,
    choices: rng.shuffle([String(year), ...wrongYears]),
    correctAnswer: String(year),
    acceptedAliases: [String(year)],
    coverUrl: album.cover,
    isCoverBlurred: false,
    explanation: `"${album.title}" de ${artist.name} fue lanzado en ${year}.`,
    artistName: artist.name,
    albumTitle: album.title,
    releaseYear: year,
  };
}

function buildTrackArtistQuestion(
  artist: CatalogArtist,
  poolArtists: CatalogArtist[],
  rng: SeededRng,
  index: number
): InternalTriviaQuestion | null {
  const topTracks = artist.tracks.slice(0, 12);
  if (topTracks.length === 0) return null;
  const track = rng.pick(topTracks);

  const peerArtists = rng.shuffle(
    poolArtists
      .filter(
        (a) =>
          a.id !== artist.id && a.genres.some((g) => artist.genres.includes(g))
      )
      .map((a) => a.name)
  );
  const fallbackArtists = rng.shuffle(
    poolArtists.filter((a) => a.id !== artist.id).map((a) => a.name)
  );
  const distractors = uniqueStrings([...peerArtists, ...fallbackArtists]).slice(0, 3);
  if (distractors.length < 3) return null;

  return {
    index,
    id: `tr-artist-${artist.id}-${track.deezerId}`,
    type: 'track_artist',
    categoryLabel: '¿Quién la canta?',
    prompt: `¿Qué artista interpreta "${track.title}"?`,
    subtitle:
      track.featuredArtists.length > 0
        ? `Incluye colaboración con ${track.featuredArtists[0]}`
        : undefined,
    choices: rng.shuffle([artist.name, ...distractors]),
    correctAnswer: artist.name,
    acceptedAliases: [artist.name, ...artist.aliases],
    coverUrl: track.albumCover || artist.image,
    isCoverBlurred: true,
    expertSuggestions: uniqueStrings(poolArtists.map((a) => a.name)).sort(),
    explanation: `"${track.title}" es interpretada por ${artist.name}.`,
    artistName: artist.name,
    trackTitle: track.title,
    albumTitle: track.albumTitle,
  };
}

function buildBlurredCoverQuestion(
  artist: CatalogArtist,
  poolArtists: CatalogArtist[],
  rng: SeededRng,
  index: number
): InternalTriviaQuestion | null {
  const albumsWithCover = artist.albums.filter((a) => Boolean(a.cover));
  if (albumsWithCover.length === 0) return null;

  const album = rng.pick(albumsWithCover);
  const correctLabel = `${album.title} — ${artist.name}`;

  const peerOptions = rng
    .shuffle(poolArtists.filter((a) => a.id !== artist.id && a.albums.length > 0))
    .slice(0, 10)
    .map((a) => `${a.albums[0].title} — ${a.name}`);

  const distractors = uniqueStrings(peerOptions).slice(0, 3);
  if (distractors.length < 3) return null;

  return {
    index,
    id: `tr-cover-${artist.id}-${album.deezerId}`,
    type: 'blurred_cover',
    categoryLabel: 'Portada Borrosa',
    prompt: '¿Qué álbum se esconde detrás de esta portada?',
    choices: rng.shuffle([correctLabel, ...distractors]),
    correctAnswer: correctLabel,
    acceptedAliases: [album.title, artist.name, `${album.title} - ${artist.name}`],
    coverUrl: album.cover,
    isCoverBlurred: true,
    expertSuggestions: uniqueStrings([
      album.title,
      ...poolArtists.slice(0, 30).flatMap((a) => a.albums.slice(0, 1).map((al) => al.title)),
    ]).sort(),
    explanation: `La portada pertenece a "${album.title}" de ${artist.name}${album.releaseYear ? ` (${album.releaseYear})` : ''}.`,
    artistName: artist.name,
    albumTitle: album.title,
    releaseYear: album.releaseYear,
  };
}

export function generateTriviaRoundSet(
  filteredArtists: CatalogArtist[],
  filters: GameFilters,
  seed: string,
  roundsCount: number,
  audioOnly = false
): InternalTriviaQuestion[] {
  const rng = new SeededRng(
    `trivia:${seed}:${filters.pool}:${filters.genre}:${filters.decade}:${audioOnly}`
  );

  // Bias toward more recognizable artists within the filtered pool
  const sortedByFans = [...filteredArtists]
    .filter((a) => a.tracks.length > 0)
    .sort((a, b) => b.fans - a.fans);
  const topSlice = sortedByFans.slice(0, Math.max(45, Math.ceil(sortedByFans.length * 0.75)));
  const shuffledArtists = rng.shuffle(topSlice);

  const allowAlbums = filters.pool === 'leo';

  const plan: TriviaQuestionType[] = audioOnly
    ? Array.from({ length: roundsCount }, () => 'audio_guess')
    : allowAlbums
      ? [
          'audio_guess',
          'track_artist',
          'audio_guess',
          'track_album',
          'blurred_cover',
          'album_year',
          'audio_guess',
        ]
      : [
          'audio_guess',
          'track_artist',
          'audio_guess',
          'track_artist',
          'audio_guess',
          'track_artist',
          'audio_guess',
        ];

  const usedArtistIds = new Set<string>();
  const questions: InternalTriviaQuestion[] = [];

  for (let i = 0; i < roundsCount; i++) {
    const desired = plan[i % plan.length];
    let q: InternalTriviaQuestion | null = null;

    const candidates = shuffledArtists.filter((a) => !usedArtistIds.has(a.id));
    const searchPool = candidates.length > 0 ? candidates : shuffledArtists;

    for (const artist of searchPool) {
      if (desired === 'audio_guess') {
        q = buildAudioGuessQuestion(artist, filteredArtists, rng, questions.length);
      } else if (desired === 'track_album') {
        q = buildTrackAlbumQuestion(artist, filteredArtists, rng, questions.length);
      } else if (desired === 'album_year') {
        q = buildAlbumYearQuestion(artist, rng, questions.length);
      } else if (desired === 'track_artist') {
        q = buildTrackArtistQuestion(artist, filteredArtists, rng, questions.length);
      } else if (desired === 'blurred_cover') {
        q = buildBlurredCoverQuestion(artist, filteredArtists, rng, questions.length);
      }
      if (q) {
        usedArtistIds.add(artist.id);
        break;
      }
    }

    // Fallback to track_artist or audio_guess if desired type had no eligible artists in narrow filter
    if (!q && !audioOnly) {
      for (const artist of searchPool) {
        q =
          buildAudioGuessQuestion(artist, filteredArtists, rng, questions.length) ??
          buildTrackArtistQuestion(artist, filteredArtists, rng, questions.length);
        if (q) {
          usedArtistIds.add(artist.id);
          break;
        }
      }
    }

    if (q) questions.push(q);
  }

  return questions.map((q, idx) => ({ ...q, index: idx }));
}

export function toPublicTriviaQuestion(q: InternalTriviaQuestion): PublicTriviaQuestion {
  return {
    index: q.index,
    id: q.id,
    type: q.type,
    categoryLabel: q.categoryLabel,
    prompt: q.prompt,
    subtitle: q.subtitle,
    choices: q.choices,
    clipToken: q.clipToken,
    coverUrl: q.coverUrl,
    isCoverBlurred: q.isCoverBlurred,
    expertSuggestions: q.expertSuggestions,
  };
}

export function evaluateTriviaAnswer(
  question: InternalTriviaQuestion,
  userAnswer: string,
  audioSecondsUsed: AudioUnlockStage = 3,
  timedOut = false
): SubmitTriviaAnswerResponse {
  const trimmed = userAnswer.trim();

  let correct = false;
  if (!timedOut && trimmed.length > 0) {
    if (trimmed.toLowerCase() === question.correctAnswer.toLowerCase()) {
      correct = true;
    } else if (question.type === 'album_year') {
      correct = trimmed === question.correctAnswer;
    } else {
      const accepted = [question.correctAnswer, ...question.acceptedAliases];
      correct = accepted.some((acc) => isFuzzyMatch(trimmed, acc));
    }
  }

  let points = 0;
  if (correct) {
    if (question.type === 'audio_guess') {
      points = AUDIO_STAGE_POINTS[audioSecondsUsed] ?? 100;
    } else {
      points = 100;
    }
  }

  return {
    questionIndex: question.index,
    correct,
    submittedAnswer: trimmed,
    correctAnswer: question.correctAnswer,
    points,
    explanation: question.explanation,
    coverUrl: question.coverUrl,
    artistName: question.artistName,
    trackTitle: question.trackTitle,
    albumTitle: question.albumTitle,
    releaseYear: question.releaseYear,
  };
}
