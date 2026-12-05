import { motion } from 'framer-motion';
import type { RarityTierId } from '@musickrillion/shared';
import type { DivingBuddyId } from '../services/storage';
import {
  PixelAnglerfishSprite,
  PixelDiverSprite,
  PixelFishSprite,
  PixelJellyfishSprite,
  PixelKrillCoinSprite,
  PixelMusicNoteSprite,
  PixelOctopusDjSprite,
  PixelVinylJellyfishSprite,
  PixelWhaleSprite,
} from './PixelSprites';

export type OceanBackdropMode = 'home' | 'krillion' | 'trivia' | 'results';

interface FullOceanBackdropProps {
  mode: OceanBackdropMode;
  depthMeters: number;
  maxDepthMeters?: number;
  selectedBuddy: DivingBuddyId;
  lastTier?: RarityTierId | null;
  celebrateKey?: number;
}

const DEPTH_TICKS = [0, 1000, 2000, 3000, 4000, 5000, 6000, 7000];

export function getOceanZoneLabel(depth: number): string {
  if (depth >= 5500) return 'FOSA ONE IN A KRILLION';
  if (depth >= 3800) return 'ZONA ABISAL';
  if (depth >= 2000) return 'ZONA CREPUSCULAR';
  if (depth >= 700) return 'ARRECIFE SONORO';
  return 'SUPERFICIE';
}

export function BuddyMiniSprite({
  buddy,
  size = 38,
}: {
  buddy: DivingBuddyId;
  size?: number;
}) {
  if (buddy === 'diver') return null;
  if (buddy === 'shrimp') {
    return <PixelKrillCoinSprite size={size} className="pixel-buddy-float" />;
  }
  if (buddy === 'octopus') {
    return <PixelOctopusDjSprite size={size} className="pixel-buddy-float" />;
  }
  return <PixelVinylJellyfishSprite size={size} className="pixel-buddy-float" />;
}

/**
 * Full-viewport live 16-bit Pixel-Art Ocean World.
 * - In Krillion (and Results): smoothly scrolls the entire ocean camera deeper
 *   from sunlit surface (0m) through Arrecife Sonoro, Twilight (whale), Abyss (anglerfish),
 *   all the way to the golden Krillion trench (7000m), with the Pixel Diver & ruler descending live!
 * - In Trivia: cruises gracefully in the vibrant pixel-art ocean with our Pixel Diver wearing
 *   headphones + floating 8-bit musical notes, vinyl jellyfish, and sea life!
 */
export function FullOceanBackdrop({
  mode,
  depthMeters,
  maxDepthMeters = 7000,
  selectedBuddy,
  lastTier = null,
  celebrateKey = 0,
}: FullOceanBackdropProps) {
  // Trivia cruises nicely around the sunlit reef depth (no descending depth bar)
  const effectiveDepth =
    mode === 'trivia' ? 1150 : mode === 'home' ? 0 : depthMeters;
  const ratio = Math.max(
    0,
    Math.min(1, maxDepthMeters > 0 ? effectiveDepth / maxDepthMeters : 0)
  );

  // World is 340vh tall; shifting y from 0% to -70% smoothly pans through all 5 pixel ocean zones!
  const worldShiftPct = -(ratio * 70);

  // Diver rides smoothly down the left lane in Krillion (16% -> 80%), or floats comfortably at 44% in Trivia
  const diverTopPct =
    mode === 'krillion' || (mode === 'results' && depthMeters > 0)
      ? 18 + ratio * 60
      : mode === 'trivia'
        ? 44
        : 22;

  const showRuler = mode === 'krillion';
  const showSideDiver = mode === 'krillion' || mode === 'trivia';
  const isRareCelebration =
    lastTier === 'one_in_a_krillion' || lastTier === 'deep_cut' || mode === 'trivia';

  return (
    <div
      className={`full-ocean-backdrop mode-${mode}`}
      aria-hidden="true"
      data-depth-zone={getOceanZoneLabel(effectiveDepth)}
    >
      {/* Multi-Zone Parallax Pixel Ocean World (smooth spring camera descent!) */}
      <motion.div
        className="ocean-world-canvas"
        animate={{ y: `${worldShiftPct}%` }}
        transition={{ type: 'spring', stiffness: 42, damping: 16 }}
      >
        {/* ZONE 1: 0m Sunset Sky + Pixel Waves + Sunlit Rays */}
        <div className="world-surface-sky" />
        <div className="world-surface-waves" />
        <div className="world-sunbeams" />

        {/* Stepped Pixel Trench Rock Silhouettes along left & right edges */}
        <div className="world-reef-left" />
        <div className="world-reef-right" />

        {/* LAYER 1 (0m - 1400m): Surface & Arrecife Sonoro */}
        <div className="world-sprite bob-slow" style={{ left: '12%', top: '7%' }}>
          <PixelJellyfishSprite size={46} variant="amber" />
        </div>
        <div className="world-sprite bob-med" style={{ left: '24%', top: '12%' }}>
          <PixelVinylJellyfishSprite size={68} />
        </div>
        <div className="world-sprite fish-swim" style={{ right: '14%', top: '9%' }}>
          <PixelFishSprite size={24} variant="teal" />
          <PixelFishSprite size={18} variant="amber" style={{ marginLeft: 8, marginTop: 10 }} />
          <PixelFishSprite size={20} variant="teal" style={{ marginLeft: 6, marginTop: -4 }} />
        </div>
        <div className="world-sprite bob-med" style={{ right: '6%', top: '18%' }}>
          <PixelVinylJellyfishSprite size={62} />
        </div>
        <div className="world-sprite bob-slow" style={{ left: '6%', top: '24%' }}>
          <PixelJellyfishSprite size={52} variant="teal" />
        </div>

        {/* LAYER 2 (1400m - 3500m): Zona Crepuscular — Whale & Vinyl Jellyfish */}
        <div className="world-sprite fish-swim-rev" style={{ left: '14%', top: '34%' }}>
          <PixelFishSprite size={22} variant="teal" />
          <PixelFishSprite size={16} variant="teal" style={{ marginLeft: 5, marginTop: 8 }} />
        </div>
        <div className="world-sprite whale-glide" style={{ right: '8%', top: '40%' }}>
          <PixelWhaleSprite size={156} />
        </div>
        <div className="world-sprite bob-med" style={{ left: '18%', top: '46%' }}>
          <PixelVinylJellyfishSprite size={70} />
        </div>
        <div className="world-sprite bob-slow" style={{ right: '18%', top: '52%' }}>
          <PixelJellyfishSprite size={54} variant="teal" />
        </div>

        {/* LAYER 3 (3500m - 5500m): Zona Abisal — Anglerfish & Bioluminescent Glow */}
        <div className="world-sprite bob-slow" style={{ left: '8%', top: '61%' }}>
          <PixelAnglerfishSprite size={74} />
        </div>
        <div className="world-sprite bob-med" style={{ right: '9%', top: '67%' }}>
          <PixelVinylJellyfishSprite size={72} />
        </div>
        <div className="world-sprite bob-slow" style={{ left: '22%', top: '74%' }}>
          <PixelJellyfishSprite size={48} variant="amber" />
        </div>

        {/* LAYER 4 (5500m - 7000m): Fosa One in a Krillion — Golden Abyssal Shimmer */}
        <div className="world-sprite bob-med" style={{ left: '11%', top: '84%' }}>
          <PixelVinylJellyfishSprite size={76} />
        </div>
        <div className="world-sprite bob-slow" style={{ right: '10%', top: '86%' }}>
          <PixelAnglerfishSprite size={70} />
        </div>
        <div className="world-krillion-floor" />

        {/* Bioluminescent Pixel Plankton Sparkles scattered across deeper layers */}
        <div className="world-plankton-layer">
          <span className="px-sparkle is-teal" style={{ left: '16%', top: '38%' }} />
          <span className="px-sparkle is-amber" style={{ left: '84%', top: '44%' }} />
          <span className="px-sparkle is-teal" style={{ left: '10%', top: '55%' }} />
          <span className="px-sparkle is-amber" style={{ left: '88%', top: '62%' }} />
          <span className="px-sparkle is-teal" style={{ left: '26%', top: '70%' }} />
          <span className="px-sparkle is-amber" style={{ left: '78%', top: '76%' }} />
          <span className="px-sparkle is-amber" style={{ left: '15%', top: '88%' }} />
          <span className="px-sparkle is-teal" style={{ left: '82%', top: '91%' }} />
          <span className="px-sparkle is-amber" style={{ left: '48%', top: '93%' }} />
        </div>
      </motion.div>

      {/* Ambient Rising Pixel Bubbles (screen-space) */}
      <div className="screen-bubbles-layer">
        <span className="px-bubble" style={{ left: '9%', animationDelay: '0s', animationDuration: '4.2s' }} />
        <span className="px-bubble" style={{ left: '18%', animationDelay: '1.4s', animationDuration: '3.6s' }} />
        <span className="px-bubble" style={{ left: '86%', animationDelay: '0.7s', animationDuration: '4.6s' }} />
        <span className="px-bubble" style={{ left: '93%', animationDelay: '2.1s', animationDuration: '3.9s' }} />
      </div>

      {/* Left-Edge Fixed 0m - 7000m Pixel Depth Ruler (Desktop Krillion Mode) */}
      {showRuler && (
        <div className="viewport-depth-ruler">
          <div className="ruler-rail">
            <motion.div
              className="ruler-rail-fill"
              animate={{ height: `${Math.max(4, ratio * 100)}%` }}
              transition={{ type: 'spring', stiffness: 65, damping: 16 }}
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
      )}

      {/* Live Swimming Pixel Diver (+ Unlocked Buddy) in Left Ocean Lane on Desktop */}
      {showSideDiver && (
        <motion.div
          className="viewport-diver-anchor"
          animate={{ top: `${diverTopPct}%` }}
          transition={{ type: 'spring', stiffness: 52, damping: 15 }}
        >
          <div className="diver-bubbles">
            <span className="px-bubble" style={{ left: '38%', animationDelay: '0s' }} />
            <span className="px-bubble" style={{ left: '54%', animationDelay: '0.9s' }} />
            {mode === 'trivia' && (
              <>
                <span className="floating-music-note" style={{ left: '22%', animationDelay: '0.2s' }}>
                  <PixelMusicNoteSprite size={16} variant="teal" />
                </span>
                <span className="floating-music-note" style={{ left: '66%', animationDelay: '1.2s' }}>
                  <PixelMusicNoteSprite size={15} variant="amber" />
                </span>
              </>
            )}
          </div>

          <div className="diver-group bob-diver">
            <PixelDiverSprite size={92} />
            <BuddyMiniSprite buddy={selectedBuddy} size={40} />
          </div>

          {showRuler && (
            <div className="diver-depth-tag pixel-font">
              {depthMeters.toLocaleString('es-MX')}m
            </div>
          )}

          {celebrateKey > 0 && isRareCelebration && (
            <motion.div
              key={celebrateKey}
              className="pixel-burst-ring"
              initial={{ opacity: 1, scale: 0.45 }}
              animate={{ opacity: 0, scale: 1.9 }}
              transition={{ duration: 0.9, ease: 'easeOut' }}
            />
          )}
        </motion.div>
      )}
    </div>
  );
}
