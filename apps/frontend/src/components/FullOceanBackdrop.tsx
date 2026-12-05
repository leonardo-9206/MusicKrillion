import { motion } from 'framer-motion';
import type { RarityTierId } from '@musickrillion/shared';
import type { DivingBuddyId } from '../services/storage';
import {
  PixelAnglerfishSprite,
  PixelDiverSprite,
  PixelFishSprite,
  PixelGiantSquidSprite,
  PixelJellyfishSprite,
  PixelKrillCoinSprite,
  PixelMusicNoteSprite,
  PixelOctopusDjSprite,
  PixelSeaTurtleSprite,
  PixelSunkenRuinsSprite,
  PixelSunkenShipSprite,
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

const DEPTH_TICKS = [
  { meters: 0, full: '0m', short: '0' },
  { meters: 1000, full: '1000m', short: '1k' },
  { meters: 2000, full: '2000m', short: '2k' },
  { meters: 3000, full: '3000m', short: '3k' },
  { meters: 4000, full: '4000m', short: '4k' },
  { meters: 5000, full: '5000m', short: '5k' },
  { meters: 6000, full: '6000m', short: '6k' },
  { meters: 7000, full: '7000m', short: '7k' },
];

export function getOceanZoneLabel(depth: number): string {
  if (depth >= 5500) return 'RUINAS KRILLION';
  if (depth >= 3800) return 'ZONA ABISAL';
  if (depth >= 2200) return 'ZONA CREPUSCULAR';
  if (depth >= 1000) return 'NAUFRAGIO SONORO';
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
 * - Dynamically shifts lighting from sunlit surface -> reef & shipwreck -> twilight whale ->
 *   dark abyssal squid & anglerfish (with diver headlamp!) -> ancient glowing underwater ruins.
 * - Displays the descending Pixel Diver + depth rail on BOTH desktop and mobile phones!
 */
export function FullOceanBackdrop({
  mode,
  depthMeters,
  maxDepthMeters = 7000,
  selectedBuddy,
  lastTier = null,
  celebrateKey = 0,
}: FullOceanBackdropProps) {
  // Trivia cruises gracefully in the vibrant sunlit reef/shipwreck zone
  const effectiveDepth =
    mode === 'trivia' ? 950 : mode === 'home' ? 0 : depthMeters;
  const ratio = Math.max(
    0,
    Math.min(1, maxDepthMeters > 0 ? effectiveDepth / maxDepthMeters : 0)
  );

  // World is 420vh tall; shifting y from 0% to -76% smoothly scrolls through all 5 zones!
  const worldShiftPct = -(ratio * 76);

  // Ambient darkness increases smoothly as you descend deeper (0 at surface -> 0.56 in abyss)
  const abyssDarkness = mode === 'krillion' || mode === 'results' ? Math.min(0.56, ratio * 0.62) : 0.08;
  // Diver headlamp turns on gently once below ~1,800m
  const headlampOpacity =
    mode === 'krillion' || mode === 'results'
      ? Math.max(0, Math.min(0.85, (ratio - 0.22) * 1.4))
      : 0;

  // Diver rides smoothly down the left ocean lane in Krillion (16% -> 82%), or floats at 44% in Trivia
  const diverTopPct =
    mode === 'krillion' || (mode === 'results' && depthMeters > 0)
      ? 17 + ratio * 65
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
      {/* Multi-Zone Parallax 16-bit Pixel Ocean World */}
      <motion.div
        className="ocean-world-canvas"
        animate={{ y: `${worldShiftPct}%` }}
        transition={{ type: 'spring', stiffness: 38, damping: 16 }}
      >
        {/* ZONE 1 (0m - 1000m): Warm Sunset Sky, Pixel Waves, Bright Sunbeams & Sea Turtle */}
        <div className="world-surface-sky" />
        <div className="world-surface-waves" />
        <div className="world-sunbeams" />

        {/* Stepped Pixel Trench Cliffs framing left & right */}
        <div className="world-reef-left" />
        <div className="world-reef-right" />

        <div className="world-sprite bob-slow" style={{ left: '11%', top: '4.5%' }}>
          <PixelJellyfishSprite size={44} variant="amber" />
        </div>
        <div className="world-sprite fish-swim" style={{ right: '14%', top: '6%' }}>
          <PixelFishSprite size={24} variant="teal" />
          <PixelFishSprite size={18} variant="amber" style={{ marginLeft: 8, marginTop: 10 }} />
          <PixelFishSprite size={20} variant="teal" style={{ marginLeft: 6, marginTop: -4 }} />
        </div>
        <div className="world-sprite turtle-glide" style={{ right: '10%', top: '12%' }}>
          <PixelSeaTurtleSprite size={66} />
        </div>
        <div className="world-sprite bob-med" style={{ left: '20%', top: '14%' }}>
          <PixelVinylJellyfishSprite size={66} />
        </div>

        {/* ZONE 2 (1000m - 2400m): Arrecife & Sunken Shipwreck */}
        <div className="world-sprite bob-slow" style={{ left: '8%', top: '24%' }}>
          <PixelJellyfishSprite size={48} variant="teal" />
        </div>
        <div className="world-sprite ship-sway" style={{ right: '5%', top: '27%' }}>
          <PixelSunkenShipSprite size={210} />
        </div>
        <div className="world-sprite fish-swim-rev" style={{ left: '15%', top: '33%' }}>
          <PixelFishSprite size={22} variant="amber" />
          <PixelFishSprite size={17} variant="teal" style={{ marginLeft: 6, marginTop: 8 }} />
        </div>
        <div className="world-sprite bob-med" style={{ left: '22%', top: '36%' }}>
          <PixelVinylJellyfishSprite size={64} />
        </div>

        {/* ZONE 3 (2400m - 4000m): Zona Crepuscular — Gliding Pixel Whale */}
        <div className="world-sprite whale-glide" style={{ right: '7%', top: '46%' }}>
          <PixelWhaleSprite size={175} />
        </div>
        <div className="world-sprite bob-slow" style={{ left: '9%', top: '50%' }}>
          <PixelJellyfishSprite size={52} variant="teal" />
        </div>
        <div className="world-sprite bob-med" style={{ right: '16%', top: '55%' }}>
          <PixelVinylJellyfishSprite size={68} />
        </div>

        {/* ZONE 4 (4000m - 5800m): Zona Abisal — Giant Squid & Glowing Anglerfish */}
        <div className="world-sprite bob-med" style={{ left: '10%', top: '63%' }}>
          <PixelGiantSquidSprite size={116} />
        </div>
        <div className="world-sprite bob-slow" style={{ right: '8%', top: '68%' }}>
          <PixelAnglerfishSprite size={78} />
        </div>
        <div className="world-sprite bob-slow" style={{ left: '20%', top: '74%' }}>
          <PixelJellyfishSprite size={46} variant="amber" />
        </div>
        <div className="world-sprite bob-med" style={{ right: '14%', top: '77%' }}>
          <PixelVinylJellyfishSprite size={70} />
        </div>

        {/* ZONE 5 (5800m - 7000m): Fosa One in a Krillion — Ancient Sunken Ruins & Golden Altar */}
        <div className="world-sprite bob-slow" style={{ left: '9%', top: '84%' }}>
          <PixelAnglerfishSprite size={72} />
        </div>
        <div className="world-sprite" style={{ right: '6%', top: '88%' }}>
          <PixelSunkenRuinsSprite size={240} />
        </div>
        <div className="world-sprite" style={{ left: '6%', top: '90%', opacity: 0.72 }}>
          <PixelSunkenRuinsSprite size={170} />
        </div>
        <div className="world-krillion-floor" />

        {/* Bioluminescent Pixel Plankton Sparkles intensifying in deep zones */}
        <div className="world-plankton-layer">
          <span className="px-sparkle is-teal" style={{ left: '16%', top: '38%' }} />
          <span className="px-sparkle is-amber" style={{ left: '84%', top: '43%' }} />
          <span className="px-sparkle is-teal" style={{ left: '10%', top: '54%' }} />
          <span className="px-sparkle is-amber" style={{ left: '88%', top: '61%' }} />
          <span className="px-sparkle is-teal" style={{ left: '24%', top: '69%' }} />
          <span className="px-sparkle is-amber" style={{ left: '78%', top: '74%' }} />
          <span className="px-sparkle is-amber" style={{ left: '15%', top: '85%' }} />
          <span className="px-sparkle is-teal" style={{ left: '82%', top: '89%' }} />
          <span className="px-sparkle is-amber" style={{ left: '48%', top: '93%' }} />
          <span className="px-sparkle is-amber" style={{ left: '66%', top: '95%' }} />
        </div>
      </motion.div>

      {/* Dynamic Deep-Sea Darkness Vignette (grows dramatically darker as depth increases!) */}
      <motion.div
        className="abyss-darkness-overlay"
        animate={{ opacity: abyssDarkness }}
        transition={{ duration: 0.85, ease: 'easeOut' }}
      />

      {/* Ambient Rising Pixel Bubbles */}
      <div className="screen-bubbles-layer">
        <span className="px-bubble" style={{ left: '8%', animationDelay: '0s', animationDuration: '4.2s' }} />
        <span className="px-bubble" style={{ left: '18%', animationDelay: '1.4s', animationDuration: '3.6s' }} />
        <span className="px-bubble" style={{ left: '86%', animationDelay: '0.7s', animationDuration: '4.6s' }} />
        <span className="px-bubble" style={{ left: '93%', animationDelay: '2.1s', animationDuration: '3.9s' }} />
      </div>

      {/* Left-Edge Full-Height Depth Ruler (Desktop + Slim Mobile Rail!) */}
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
            const isReached = depthMeters >= tick.meters && tick.meters > 0;
            return (
              <div key={tick.meters} className={`ruler-tick ${isReached ? 'is-reached' : ''}`}>
                <span className="ruler-dash" />
                <span className="ruler-label ruler-label-full">{tick.full}</span>
                <span className="ruler-label ruler-label-short">{tick.short}</span>
              </div>
            );
          })}
        </div>
      )}

      {/* Live Descending Pixel Diver (+ Buddy & Abyssal Headlamp) on BOTH Desktop AND Mobile! */}
      {showSideDiver && (
        <motion.div
          className="viewport-diver-anchor"
          animate={{ top: `${diverTopPct}%` }}
          transition={{ type: 'spring', stiffness: 52, damping: 15 }}
        >
          {/* Soft underwater headlamp glow activates in deep zones */}
          <motion.div
            className="diver-headlamp-glow"
            animate={{ opacity: headlampOpacity }}
            transition={{ duration: 0.7 }}
          />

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
            <PixelDiverSprite size={92} className="diver-main-svg" />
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
