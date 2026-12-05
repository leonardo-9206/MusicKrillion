import { describe, expect, it } from 'vitest';
import { findBestMatch, isFuzzyMatch, normalizeAnswer } from '../engine/normalizer.js';

describe('normalizer & fuzzy matcher', () => {
  it('strips accents, punctuation, and normalizes ampersands', () => {
    expect(normalizeAnswer('Rocío Dúrcal')).toBe('rocio durcal');
    expect(normalizeAnswer('Guns N\' Roses')).toBe('guns n roses');
    expect(normalizeAnswer('Wisin & Yandel')).toBe('wisin y yandel');
  });

  it('tolerates minor spelling typos and missing leading articles', () => {
    expect(isFuzzyMatch('luis migel', 'Luis Miguel')).toBe(true);
    expect(isFuzzyMatch('la incondisional', 'La Incondicional')).toBe(true);
    expect(isFuzzyMatch('Beatles', 'The Beatles')).toBe(true);
    expect(isFuzzyMatch('theweekend', 'The Weeknd')).toBe(true);
    expect(isFuzzyMatch('acdc', 'AC/DC')).toBe(true);
  });

  it('rejects completely unrelated answers', () => {
    expect(isFuzzyMatch('Metallica', 'Luis Miguel')).toBe(false);
    expect(isFuzzyMatch('hola', 'Queen')).toBe(false);
  });

  it('prefers exact alias matches over fuzzy distance matches', () => {
    const match = findBestMatch('Chente', [
      { item: 'Luis Miguel', acceptedStrings: ['Luis Miguel', 'El Sol'] },
      { item: 'Vicente Fernández', acceptedStrings: ['Vicente Fernández', 'Chente'] },
    ]);
    expect(match).toBe('Vicente Fernández');
  });
});
