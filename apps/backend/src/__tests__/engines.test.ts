import { describe, expect, it } from 'vitest';
import {
  evaluateKrillionAnswer,
  generateKrillionRoundSet,
} from '../engine/krillionEngine.js';
import {
  evaluateTriviaAnswer,
  generateTriviaRoundSet,
} from '../engine/triviaEngine.js';
import type { CatalogArtist } from '../services/catalogService.js';

const MOCK_ARTISTS: CatalogArtist[] = Array.from({ length: 12 }, (_, i) => ({
  id: `artist-${i}`,
  deezerId: 1000 + i,
  name: i === 0 ? 'Luis Miguel' : i === 1 ? 'Kendrick Lamar' : `Artista ${i}`,
  aliases: i === 0 ? ['El Sol'] : [],
  pool: i < 4 ? 'papas' : i < 8 ? 'leo' : 'ambos',
  genres: i % 2 === 0 ? ['pop_balada_es'] : ['hiphop_rap'],
  decades: i % 2 === 0 ? ['80s', '90s'] : ['2010s', '2020s'],
  fans: (12 - i) * 100000,
  tracks: Array.from({ length: 12 }, (__, t) => ({
    deezerId: 50000 + i * 100 + t,
    title: `Canción ${t + 1} de ${i}`,
    rawTitle: `Canción ${t + 1} de ${i}`,
    rank: 900000 - t * 65000,
    albumTitle: `Álbum ${(t % 4) + 1} de ${i}`,
    albumCover: `https://example.com/cover-${i}-${t}.jpg`,
    releaseYear: 1990 + (t % 10),
    hasPreview: true,
    featuredArtists: t < 5 ? [`Invitado ${t + 1}`] : [],
  })),
  albums: Array.from({ length: 5 }, (__, a) => ({
    deezerId: 9000 + i * 10 + a,
    title: `Álbum ${a + 1} de ${i}`,
    releaseYear: 1990 + a * 2,
    cover: `https://example.com/alb-${i}-${a}.jpg`,
  })),
  collaborators: ['Invitado 1', 'Invitado 2', 'Invitado 3', 'Invitado 4', 'Invitado 5'],
}));

describe('KrillionEngine', () => {
  it('generates deterministic rounds for the same seed and scores rarer answers higher', () => {
    const filters = { pool: 'ambos' as const, decade: 'all' as const, genre: 'all' as const };
    const setA = generateKrillionRoundSet(MOCK_ARTISTS, MOCK_ARTISTS, filters, 'daily-2026-12-05', 7);
    const setB = generateKrillionRoundSet(MOCK_ARTISTS, MOCK_ARTISTS, filters, 'daily-2026-12-05', 7);

    expect(setA).toHaveLength(7);
    expect(setA.map((q) => q.id)).toEqual(setB.map((q) => q.id));

    const tracksQ = setA.find((q) => q.category === 'artist_tracks');
    expect(tracksQ).toBeDefined();

    const mostObvious = tracksQ!.answers[0];
    const rarest = tracksQ!.answers[tracksQ!.answers.length - 1];

    const resObvious = evaluateKrillionAnswer(tracksQ!, mostObvious.display);
    const resRare = evaluateKrillionAnswer(tracksQ!, rarest.display);

    expect(resObvious.accepted).toBe(true);
    expect(resRare.accepted).toBe(true);
    expect(resRare.points).toBeGreaterThan(resObvious.points);
    expect(resRare.tier).toBe('one_in_a_krillion');

    const intermediateMiss = evaluateKrillionAnswer(tracksQ!, 'cancion inventada xyz', false, false);
    expect(intermediateMiss.accepted).toBe(false);
    expect(intermediateMiss.catchReveal).toBeUndefined();

    const finalMiss = evaluateKrillionAnswer(tracksQ!, 'cancion inventada xyz', true, true);
    expect(finalMiss.accepted).toBe(false);
    expect(finalMiss.catchReveal).toBeDefined();
  });

  it('never generates album questions for papas or ambos pools, but includes them for leo', () => {
    const papasSet = generateKrillionRoundSet(
      MOCK_ARTISTS,
      MOCK_ARTISTS,
      { pool: 'papas', decade: 'all', genre: 'all' },
      'seed-papas',
      7
    );
    const ambosSet = generateKrillionRoundSet(
      MOCK_ARTISTS,
      MOCK_ARTISTS,
      { pool: 'ambos', decade: 'all', genre: 'all' },
      'seed-ambos',
      7
    );
    const leoSet = generateKrillionRoundSet(
      MOCK_ARTISTS,
      MOCK_ARTISTS,
      { pool: 'leo', decade: 'all', genre: 'all' },
      'seed-leo',
      7
    );

    expect(papasSet.some((q) => q.category === 'artist_albums')).toBe(false);
    expect(ambosSet.some((q) => q.category === 'artist_albums')).toBe(false);
    expect(leoSet.some((q) => q.category === 'artist_albums')).toBe(true);
  });
});

describe('TriviaEngine', () => {
  it('scores audio rounds progressively across 3s (100), 5s (70), and 10s (40)', () => {
    const filters = { pool: 'ambos' as const, decade: 'all' as const, genre: 'all' as const };
    const set = generateTriviaRoundSet(MOCK_ARTISTS, filters, 'seed-123', 7, true);
    expect(set).toHaveLength(7);
    expect(set.every((q) => q.type === 'audio_guess' && Boolean(q.clipToken))).toBe(true);

    const q = set[0];
    expect(evaluateTriviaAnswer(q, q.correctAnswer, 3).points).toBe(100);
    expect(evaluateTriviaAnswer(q, q.correctAnswer, 5).points).toBe(70);
    expect(evaluateTriviaAnswer(q, q.correctAnswer, 10).points).toBe(40);
    expect(evaluateTriviaAnswer(q, 'respuesta equivocada', 3).points).toBe(0);
  });

  it('never generates album-based trivia questions for papas or ambos pools', () => {
    const albumTypes = new Set(['track_album', 'album_year', 'blurred_cover']);
    const papasTrivia = generateTriviaRoundSet(
      MOCK_ARTISTS,
      { pool: 'papas', decade: 'all', genre: 'all' },
      'tr-papas',
      7,
      false
    );
    const ambosTrivia = generateTriviaRoundSet(
      MOCK_ARTISTS,
      { pool: 'ambos', decade: 'all', genre: 'all' },
      'tr-ambos',
      7,
      false
    );
    const leoTrivia = generateTriviaRoundSet(
      MOCK_ARTISTS,
      { pool: 'leo', decade: 'all', genre: 'all' },
      'tr-leo',
      7,
      false
    );

    expect(papasTrivia.some((q) => albumTypes.has(q.type))).toBe(false);
    expect(ambosTrivia.some((q) => albumTypes.has(q.type))).toBe(false);
    expect(leoTrivia.some((q) => albumTypes.has(q.type))).toBe(true);
  });
});
