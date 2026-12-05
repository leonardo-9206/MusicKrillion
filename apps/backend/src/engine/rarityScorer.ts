import { RARITY_TIERS, type RarityTierId } from '@musickrillion/shared';

export interface ScoredEntry {
  display: string;
  aliases: string[];
  popularity: number;
  extra?: string;
  tier: Exclude<RarityTierId, 'miss'>;
  points: number;
}

/**
 * Assigns realistic Krillion rarity tiers across a sorted list of valid answers
 * (sorted from MOST popular / obvious at index 0 to LEAST popular / rarest at the end).
 */
export function assignRarityTiers<
  T extends { display: string; aliases: string[]; popularity: number; extra?: string },
>(itemsSortedMostPopularFirst: T[]): ScoredEntry[] {
  const n = itemsSortedMostPopularFirst.length;
  if (n === 0) return [];

  return itemsSortedMostPopularFirst.map((item, idx) => {
    // Percentile from 0 (most obvious) to 1 (rarest)
    const ratio = n === 1 ? 0.5 : idx / (n - 1);
    let tier: Exclude<RarityTierId, 'miss'>;

    if (n <= 4) {
      // Compact answer sets (e.g., an artist with 4 albums)
      if (idx === 0) tier = 'superficie';
      else if (idx === 1) tier = 'clasico';
      else if (idx === 2) tier = 'deep_cut';
      else tier = 'one_in_a_krillion';
    } else if (ratio < 0.14) {
      tier = 'superficie';
    } else if (ratio < 0.3) {
      tier = 'hit_radio';
    } else if (ratio < 0.52) {
      tier = 'clasico';
    } else if (ratio < 0.72) {
      tier = 'lado_b';
    } else if (ratio < 0.88) {
      tier = 'deep_cut';
    } else {
      tier = 'one_in_a_krillion';
    }

    return {
      ...item,
      tier,
      points: RARITY_TIERS[tier].points,
    };
  });
}
