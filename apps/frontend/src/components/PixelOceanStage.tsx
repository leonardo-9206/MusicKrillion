import { motion } from 'framer-motion';
import type { RarityTierId } from '@musickrillion/shared';
import type { DivingBuddyId } from '../services/storage';
import {
  PixelDiverSprite,
  PixelFishSprite,
  PixelJellyfishSprite,
  PixelKrillCoinSprite,
  PixelOctopusDjSprite,
  PixelVinylJellyfishSprite,
} from './PixelSprites';

interface PixelOceanStageProps {
  depthMeters: number;
  maxDepthMeters?: number;
  selectedBuddy?: DivingBuddyId;
  lastTier?: RarityTierId | null;
  celebrateKey?: number;
  variant?: 'dive' | 'banner';
}

const DEPTH_TICKS = [0, 1000, 2000, 3000, 4000, 5000, 6000, 7000];

function getZoneName(depth: number): string {
  if (depth >= 5500) return 'FOSA KRILLION';
  if (depth >= 3500) return 'ZONA ABISAL';
  if (depth >= 1800) return 'ZONA CREPUSCULAR';
  if (depth >= 600) return 'ARRECIFE SONORO';
  return 'SUPERFICIE';
}

function BuddyCompanion({ buddy }: { buddy: DivingBuddyId }) {
  if (buddy === 'diver') return null;
  if (buddy === 'shrimp') {
    return <PixelKrillCoinSprite size={34} className="pixel-buddy-float" />;
  }
  if (buddy === 'octopus') {
    return <PixelOctopusDjSprite size={38} className="pixel-buddy-float" />;
  }
  return <PixelVinylJellyfishSprite size={38} className="pixel-buddy-float" />;
}

export function PixelOceanStage({
  depthMeters,
  maxDepthMeters = 7000,
  selectedBuddy = 'diver',
  lastTier = null,
  celebrateKey = 0,
  variant = 'dive',
}: PixelOceanStageProps) {
  const ratio = Math.max(0, Math.min(1, maxDepthMeters > 0 ? depthMeters / maxDepthMeters : 0));

  if (variant === 'banner') {
    return (
      <div className="pixel-home-banner" aria-hidden="true">
        <div className="pixel-surface-sky" />
        <div className="pixel-surface-line" />

        <div className="pixel-banner-creatures">
          <div className="banner-sprite bob-slow" style={{ left: '5%', top: '26%' }}>
            <PixelJellyfishSprite size={42} variant="amber" />
          </div>
          <div className="banner-sprite bob-med" style={{ left: '16%', top: '16%' }}>
            <PixelVinylJellyfishSprite size={58} />
          </div>
          <div className="banner-sprite bob-diver" style={{ left: '34%', top: '22%' }}>
            <PixelDiverSprite size={74} />
          </div>
          <div className="banner-sprite fish-swim" style={{ left: '52%', top: '24%' }}>
            <PixelFishSprite size={22} variant="teal" />
            <PixelFishSprite size={18} variant="amber" style={{ marginLeft: 8, marginTop: 10 }} />
          </div>
          <div className="banner-sprite bob-slow" style={{ right: '19%', top: '18%' }}>
            <PixelVinylJellyfishSprite size={52} />
          </div>
          <div className="banner-sprite bob-med" style={{ right: '6%', top: '28%' }}>
            <PixelJellyfishSprite size={40} variant="teal" />
          </div>
        </div>

        <div className="pixel-banner-bubbles">
          <span className="px-bubble" style={{ left: '37%', animationDelay: '0s' }} />
          <span className="px-bubble" style={{ left: '40%', animationDelay: '1.1s' }} />
          <span className="px-bubble" style={{ left: '19%', animationDelay: '0.6s' }} />
          <span className="px-bubble" style={{ left: '78%', animationDelay: '1.7s' }} />
        </div>
      </div>
    );
  }

  // Diver vertical position from 9% (surface) to 82% (deepest trench)
  const diverTopPct = 9 + ratio * 73;
  const isRareCelebration = lastTier === 'one_in_a_krillion' || lastTier === 'deep_cut';

  return (
    <aside
      className="pixel-ocean-stage"
      aria-label={`Profundidad actual: ${depthMeters} metros`}
      style={{
        ['--depth-progress' as string]: `${(ratio * 100).toFixed(1)}%`,
      }}
    >
      {/* Warm sunset sky peek + teal ocean surface line (faithful to Option A) */}
      <div className="pixel-surface-sky" />
      <div className="pixel-surface-line" />

      {/* Subtle pixel rock trench silhouettes on right & left */}
      <div className="pixel-trench-silhouettes" aria-hidden="true" />

      {/* Left vertical 0m - 7000m ruler */}
      <div className="pixel-depth-ruler">
        <div className="ruler-rail">
          <motion.div
            className="ruler-rail-fill"
            animate={{ height: `${Math.max(4, ratio * 100)}%` }}
            transition={{ type: 'spring', stiffness: 70, damping: 16 }}
          />
        </div>
        {DEPTH_TICKS.map((tick) => {
          const isReached = depthMeters >= tick && tick > 0;
          return (
            <div key={tick} className={`ruler-tick ${isReached ? 'is-reached' : ''}`}>
              <span className="ruler-dash" />
              <span className="ruler-label">{tick}m</span>
            </div>
          );
        })}
      </div>

      {/* Ambient floating sea & musical pixel sprites */}
      <div className="ocean-ambient-layer" aria-hidden="true">
        <div className="ocean-sprite bob-slow" style={{ left: '26%', top: '12%' }}>
          <PixelJellyfishSprite size={44} variant="amber" />
        </div>
        <div className="ocean-sprite bob-med" style={{ right: '10%', top: '10%' }}>
          <PixelVinylJellyfishSprite size={64} />
        </div>
        <div className="ocean-sprite fish-swim" style={{ right: '14%', top: '29%' }}>
          <PixelFishSprite size={22} variant="teal" />
          <PixelFishSprite size={17} variant="amber" style={{ marginLeft: 5, marginTop: 8 }} />
        </div>
        <div className="ocean-sprite bob-slow" style={{ left: '24%', top: '46%' }}>
          <PixelJellyfishSprite size={46} variant="teal" />
        </div>
        <div className="ocean-sprite fish-swim-rev" style={{ right: '18%', top: '57%' }}>
          <PixelFishSprite size={20} variant="teal" />
          <PixelFishSprite size={16} variant="teal" style={{ marginLeft: 4, marginTop: 6 }} />
        </div>
        <div className="ocean-sprite bob-med" style={{ left: '27%', top: '74%' }}>
          <PixelVinylJellyfishSprite size={62} />
        </div>
        <div className="ocean-sprite bob-slow" style={{ right: '12%', top: '79%' }}>
          <PixelJellyfishSprite size={44} variant="teal" />
        </div>
      </div>

      {/* Animated Pixel Diver descending smoothly with depth */}
      <motion.div
        className="pixel-diver-anchor"
        animate={{ top: `${diverTopPct}%` }}
        transition={{ type: 'spring', stiffness: 55, damping: 14 }}
      >
        <div className="diver-bubbles" aria-hidden="true">
          <span className="px-bubble" style={{ left: '42%', animationDelay: '0s' }} />
          <span className="px-bubble" style={{ left: '54%', animationDelay: '0.85s' }} />
          <span className="px-bubble" style={{ left: '34%', animationDelay: '1.65s' }} />
        </div>

        <div className="diver-group bob-diver">
          <PixelDiverSprite size={88} />
          <BuddyCompanion buddy={selectedBuddy} />
        </div>

        {/* Golden burst particles on Deep Cut / One in a Krillion! */}
        {isRareCelebration && celebrateKey > 0 && (
          <motion.div
            key={celebrateKey}
            className="pixel-burst-ring"
            initial={{ opacity: 1, scale: 0.5 }}
            animate={{ opacity: 0, scale: 1.8 }}
            transition={{ duration: 0.9, ease: 'easeOut' }}
            aria-hidden="true"
          />
        )}
      </motion.div>

      {/* Bottom floating depth readout */}
      <div className="ocean-depth-footer">
        <span className="ocean-depth-meters">{depthMeters.toLocaleString('es-MX')} m</span>
        <span className="ocean-depth-zone">{getZoneName(depthMeters)}</span>
      </div>
    </aside>
  );
}
