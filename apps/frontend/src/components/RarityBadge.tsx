import { RARITY_TIERS, type RarityTierId } from '@musickrillion/shared';

interface RarityBadgeProps {
  tier: RarityTierId;
}

export function RarityBadge({ tier }: RarityBadgeProps) {
  const info = RARITY_TIERS[tier];
  return (
    <span className={`rarity-badge tier-${tier}`}>
      <span aria-hidden="true">{info.emoji}</span>
      <span>{info.label}</span>
    </span>
  );
}
