import type { SVGProps } from 'react';

type SpriteProps = SVGProps<SVGSVGElement> & { size?: number };

/**
 * Hand-crafted 16-bit crisp-edge pixel art SVG sprites for MusicKrillion Option A.
 * Uses shapeRendering="crispEdges" so every pixel stays razor sharp at any scale.
 */

export function PixelDiverSprite({ size = 86, className, ...rest }: SpriteProps) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      shapeRendering="crispEdges"
      className={className}
      aria-hidden="true"
      {...rest}
    >
      {/* Oxygen tank (warm amber) behind diver */}
      <rect x="4" y="9" width="4" height="7" fill="#091624" />
      <rect x="5" y="10" width="2" height="5" fill="#f59e0b" />
      <rect x="5" y="10" width="1" height="2" fill="#fcd34d" />

      {/* Headphone headband (bioluminescent teal) */}
      <rect x="8" y="2" width="8" height="2" fill="#091624" />
      <rect x="9" y="3" width="6" height="1" fill="#2dd4bf" />
      <rect x="7" y="4" width="10" height="2" fill="#091624" />
      <rect x="8" y="4" width="8" height="1" fill="#14b8a6" />

      {/* Helmet / Head outline */}
      <rect x="7" y="5" width="10" height="8" fill="#091624" />
      <rect x="8" y="5" width="8" height="2" fill="#1d4ed8" />
      <rect x="11" y="4" width="2" height="2" fill="#f59e0b" />

      {/* Glowing Headphones Earcups (seafoam teal) */}
      <rect x="6" y="6" width="2" height="5" fill="#091624" />
      <rect x="6" y="7" width="2" height="3" fill="#2dd4bf" />
      <rect x="7" y="7" width="1" height="1" fill="#99f6e4" />
      <rect x="16" y="6" width="2" height="5" fill="#091624" />
      <rect x="16" y="7" width="2" height="3" fill="#2dd4bf" />

      {/* Mask Rim (amber gold) & Face */}
      <rect x="8" y="6" width="8" height="5" fill="#f59e0b" />
      <rect x="9" y="7" width="6" height="3" fill="#fde68a" />
      <rect x="9" y="7" width="6" height="1" fill="#fef3c7" />
      {/* Cute pixel eyes */}
      <rect x="10" y="8" width="1" height="2" fill="#0f172a" />
      <rect x="13" y="8" width="1" height="2" fill="#0f172a" />
      {/* Snorkel / Regulator */}
      <rect x="11" y="11" width="3" height="2" fill="#14b8a6" />
      <rect x="12" y="11" width="1" height="1" fill="#99f6e4" />

      {/* Wetsuit Torso */}
      <rect x="7" y="13" width="9" height="5" fill="#091624" />
      <rect x="8" y="13" width="7" height="4" fill="#1e3a5f" />
      <rect x="9" y="13" width="2" height="4" fill="#2563eb" />
      {/* Amber harness straps & belt */}
      <rect x="8" y="13" width="1" height="3" fill="#f59e0b" />
      <rect x="14" y="13" width="1" height="3" fill="#f59e0b" />
      <rect x="8" y="16" width="7" height="1" fill="#f59e0b" />

      {/* Swimming Arms */}
      <rect x="15" y="14" width="3" height="2" fill="#1e3a5f" />
      <rect x="17" y="15" width="2" height="2" fill="#fbbf24" />
      <rect x="5" y="15" width="3" height="2" fill="#1e3a5f" />

      {/* Legs & Flippers */}
      <rect x="6" y="18" width="4" height="2" fill="#1e3a5f" />
      <rect x="11" y="18" width="4" height="2" fill="#1e3a5f" />
      <rect x="4" y="20" width="4" height="2" fill="#f59e0b" />
      <rect x="3" y="21" width="2" height="1" fill="#fcd34d" />
      <rect x="12" y="20" width="4" height="2" fill="#f59e0b" />
      <rect x="15" y="21" width="2" height="1" fill="#fcd34d" />
    </svg>
  );
}

export function PixelVinylJellyfishSprite({ size = 64, className, ...rest }: SpriteProps) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 20 24"
      fill="none"
      shapeRendering="crispEdges"
      className={className}
      aria-hidden="true"
      {...rest}
    >
      {/* Glowing amber rim around vinyl bell */}
      <rect x="6" y="1" width="8" height="1" fill="#fbbf24" opacity="0.7" />
      <rect x="4" y="2" width="12" height="1" fill="#f59e0b" opacity="0.85" />
      <rect x="3" y="3" width="14" height="10" fill="#f59e0b" opacity="0.55" />
      <rect x="2" y="5" width="16" height="6" fill="#fbbf24" opacity="0.5" />

      {/* Black Pixel Vinyl Record Body */}
      <rect x="6" y="2" width="8" height="12" fill="#0d1722" />
      <rect x="4" y="4" width="12" height="8" fill="#0d1722" />
      <rect x="5" y="3" width="10" height="10" fill="#152333" />

      {/* Vinyl Grooves Highlight */}
      <rect x="6" y="4" width="2" height="1" fill="#38bdf8" opacity="0.45" />
      <rect x="5" y="5" width="1" height="2" fill="#38bdf8" opacity="0.45" />
      <rect x="12" y="11" width="2" height="1" fill="#2dd4bf" opacity="0.4" />

      {/* Warm Amber Vinyl Center Label */}
      <rect x="8" y="6" width="4" height="4" fill="#f59e0b" />
      <rect x="9" y="6" width="2" height="1" fill="#fde68a" />
      <rect x="9" y="7" width="2" height="2" fill="#0d1722" />

      {/* Waving Glowing Tentacles */}
      <rect x="5" y="14" width="1" height="4" fill="#fbbf24" />
      <rect x="4" y="18" width="1" height="4" fill="#f59e0b" />
      <rect x="8" y="14" width="1" height="5" fill="#fcd34d" />
      <rect x="9" y="19" width="1" height="4" fill="#f59e0b" />
      <rect x="11" y="14" width="1" height="4" fill="#2dd4bf" />
      <rect x="12" y="18" width="1" height="5" fill="#14b8a6" />
      <rect x="14" y="14" width="1" height="4" fill="#fbbf24" />
      <rect x="15" y="18" width="1" height="3" fill="#f59e0b" />
    </svg>
  );
}

export function PixelJellyfishSprite({
  size = 48,
  variant = 'teal',
  className,
  ...rest
}: SpriteProps & { variant?: 'teal' | 'amber' }) {
  const main = variant === 'teal' ? '#2dd4bf' : '#f59e0b';
  const bright = variant === 'teal' ? '#99f6e4' : '#fde68a';
  const dark = variant === 'teal' ? '#0f766e' : '#b45309';

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 16 20"
      fill="none"
      shapeRendering="crispEdges"
      className={className}
      aria-hidden="true"
      {...rest}
    >
      <rect x="5" y="2" width="6" height="1" fill={bright} />
      <rect x="3" y="3" width="10" height="2" fill={main} />
      <rect x="2" y="5" width="12" height="4" fill={main} />
      <rect x="4" y="4" width="3" height="2" fill={bright} />
      <rect x="3" y="8" width="10" height="1" fill={dark} />
      {/* Tentacles */}
      <rect x="3" y="9" width="1" height="5" fill={main} />
      <rect x="4" y="14" width="1" height="4" fill={dark} />
      <rect x="6" y="9" width="1" height="6" fill={bright} />
      <rect x="7" y="15" width="1" height="4" fill={main} />
      <rect x="9" y="9" width="1" height="5" fill={main} />
      <rect x="10" y="14" width="1" height="4" fill={bright} />
      <rect x="12" y="9" width="1" height="4" fill={dark} />
      <rect x="11" y="13" width="1" height="4" fill={main} />
    </svg>
  );
}

export function PixelFishSprite({
  size = 24,
  variant = 'teal',
  className,
  ...rest
}: SpriteProps & { variant?: 'teal' | 'amber' }) {
  const body = variant === 'teal' ? '#5eead4' : '#fbbf24';
  const fin = variant === 'teal' ? '#0d9488' : '#d97706';

  return (
    <svg
      width={size}
      height={Math.round(size * 0.65)}
      viewBox="0 0 12 8"
      fill="none"
      shapeRendering="crispEdges"
      className={className}
      aria-hidden="true"
      {...rest}
    >
      <rect x="1" y="2" width="2" height="4" fill={fin} />
      <rect x="0" y="1" width="1" height="2" fill={fin} />
      <rect x="0" y="5" width="1" height="2" fill={fin} />
      <rect x="3" y="2" width="6" height="4" fill={body} />
      <rect x="4" y="1" width="4" height="6" fill={body} />
      <rect x="9" y="3" width="2" height="2" fill={body} />
      <rect x="8" y="3" width="1" height="1" fill="#091624" />
    </svg>
  );
}

export function PixelKrillCoinSprite({ size = 54, className, ...rest }: SpriteProps) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 20 20"
      fill="none"
      shapeRendering="crispEdges"
      className={className}
      aria-hidden="true"
      {...rest}
    >
      {/* Sparkles around coin */}
      <rect x="1" y="3" width="1" height="1" fill="#fef08a" />
      <rect x="18" y="2" width="1" height="3" fill="#fef08a" />
      <rect x="17" y="3" width="3" height="1" fill="#fef08a" />
      <rect x="2" y="16" width="2" height="1" fill="#fde047" />

      {/* Outer Golden Ring */}
      <rect x="6" y="2" width="8" height="16" fill="#f59e0b" />
      <rect x="4" y="4" width="12" height="12" fill="#f59e0b" />
      <rect x="2" y="6" width="16" height="8" fill="#f59e0b" />

      {/* Bright Rim Highlight */}
      <rect x="6" y="3" width="8" height="1" fill="#fef08a" />
      <rect x="4" y="4" width="2" height="2" fill="#fef08a" />
      <rect x="3" y="6" width="1" height="6" fill="#fde047" />

      {/* Inner Dark Amber Medallion */}
      <rect x="6" y="5" width="8" height="10" fill="#78350f" />
      <rect x="5" y="6" width="10" height="8" fill="#78350f" />

      {/* Cute Pixel Krill / Shrimp inside */}
      <rect x="8" y="7" width="4" height="2" fill="#fb923c" />
      <rect x="11" y="7" width="2" height="2" fill="#fdba74" />
      <rect x="12" y="7" width="1" height="1" fill="#091624" />
      <rect x="7" y="9" width="3" height="3" fill="#f97316" />
      <rect x="8" y="12" width="3" height="1" fill="#fb923c" />
      <rect x="11" y="12" width="2" height="2" fill="#fde047" />
      {/* Whiskers */}
      <rect x="13" y="6" width="2" height="1" fill="#fde68a" />
      <rect x="13" y="9" width="2" height="1" fill="#fed7aa" />
    </svg>
  );
}

export function PixelOctopusDjSprite({ size = 46, className, ...rest }: SpriteProps) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 18 18"
      fill="none"
      shapeRendering="crispEdges"
      className={className}
      aria-hidden="true"
      {...rest}
    >
      {/* Headphones */}
      <rect x="5" y="2" width="8" height="1" fill="#fbbf24" />
      <rect x="3" y="5" width="2" height="4" fill="#fbbf24" />
      <rect x="13" y="5" width="2" height="4" fill="#fbbf24" />
      {/* Head */}
      <rect x="5" y="3" width="8" height="8" fill="#14b8a6" />
      <rect x="4" y="4" width="10" height="6" fill="#2dd4bf" />
      <rect x="6" y="4" width="3" height="2" fill="#99f6e4" />
      {/* Eyes */}
      <rect x="6" y="7" width="2" height="2" fill="#091624" />
      <rect x="10" y="7" width="2" height="2" fill="#091624" />
      {/* Tentacles */}
      <rect x="3" y="11" width="2" height="4" fill="#0d9488" />
      <rect x="6" y="11" width="2" height="5" fill="#14b8a6" />
      <rect x="10" y="11" width="2" height="5" fill="#14b8a6" />
      <rect x="13" y="11" width="2" height="4" fill="#0d9488" />
    </svg>
  );
}

export function PixelVinylDiscSprite({ size = 56, className, ...rest }: SpriteProps) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 16 16"
      fill="none"
      shapeRendering="crispEdges"
      className={className}
      aria-hidden="true"
      {...rest}
    >
      <rect x="5" y="1" width="6" height="14" fill="#0b131e" />
      <rect x="3" y="2" width="10" height="12" fill="#0b131e" />
      <rect x="2" y="3" width="12" height="10" fill="#111d2c" />
      <rect x="1" y="5" width="14" height="6" fill="#111d2c" />
      {/* Grooves */}
      <rect x="4" y="3" width="2" height="1" fill="#2dd4bf" opacity="0.65" />
      <rect x="3" y="4" width="1" height="2" fill="#2dd4bf" opacity="0.65" />
      <rect x="10" y="12" width="2" height="1" fill="#fbbf24" opacity="0.5" />
      <rect x="12" y="10" width="1" height="2" fill="#fbbf24" opacity="0.5" />
      {/* Amber Label */}
      <rect x="6" y="6" width="4" height="4" fill="#f59e0b" />
      <rect x="6" y="6" width="2" height="1" fill="#fde68a" />
      <rect x="7" y="7" width="2" height="2" fill="#0b131e" />
    </svg>
  );
}

export function PixelWhaleSprite({ size = 120, className, ...rest }: SpriteProps) {
  return (
    <svg
      width={size}
      height={Math.round(size * 0.5)}
      viewBox="0 0 32 16"
      fill="none"
      shapeRendering="crispEdges"
      className={className}
      aria-hidden="true"
      {...rest}
    >
      {/* Tail flukes */}
      <rect x="0" y="3" width="3" height="2" fill="#0f4c5c" />
      <rect x="2" y="5" width="3" height="2" fill="#0f4c5c" />
      <rect x="0" y="9" width="3" height="2" fill="#0f4c5c" />
      <rect x="2" y="7" width="3" height="2" fill="#155e75" />
      {/* Body */}
      <rect x="5" y="5" width="6" height="5" fill="#155e75" />
      <rect x="10" y="3" width="16" height="9" fill="#155e75" />
      <rect x="13" y="2" width="11" height="2" fill="#0e7490" />
      <rect x="26" y="4" width="4" height="7" fill="#155e75" />
      <rect x="29" y="5" width="2" height="5" fill="#155e75" />
      {/* Bioluminescent belly & stripes */}
      <rect x="12" y="10" width="15" height="2" fill="#2dd4bf" opacity="0.5" />
      <rect x="16" y="12" width="9" height="1" fill="#5eead4" opacity="0.4" />
      <rect x="16" y="5" width="2" height="1" fill="#5eead4" opacity="0.55" />
      <rect x="20" y="6" width="2" height="1" fill="#5eead4" opacity="0.55" />
      {/* Fin & eye */}
      <rect x="18" y="11" width="4" height="3" fill="#0f4c5c" />
      <rect x="27" y="7" width="1" height="1" fill="#fef08a" />
    </svg>
  );
}

export function PixelAnglerfishSprite({ size = 68, className, ...rest }: SpriteProps) {
  return (
    <svg
      width={size}
      height={Math.round(size * 0.8)}
      viewBox="0 0 22 18"
      fill="none"
      shapeRendering="crispEdges"
      className={className}
      aria-hidden="true"
      {...rest}
    >
      {/* Glowing angler rod & amber lantern */}
      <rect x="13" y="2" width="2" height="3" fill="#38bdf8" />
      <rect x="15" y="1" width="4" height="1" fill="#38bdf8" />
      <rect x="18" y="2" width="1" height="3" fill="#38bdf8" />
      <rect x="17" y="4" width="3" height="3" fill="#fbbf24" opacity="0.45" />
      <rect x="18" y="5" width="2" height="2" fill="#fef08a" />
      {/* Tail & dorsal fin */}
      <rect x="1" y="7" width="3" height="5" fill="#0c2d42" />
      <rect x="0" y="6" width="2" height="2" fill="#145369" />
      <rect x="0" y="11" width="2" height="2" fill="#145369" />
      {/* Chubby abyssal body */}
      <rect x="4" y="5" width="11" height="9" fill="#0e384e" />
      <rect x="6" y="4" width="8" height="11" fill="#134e6f" />
      <rect x="14" y="6" width="3" height="7" fill="#134e6f" />
      {/* Glowing eye & cute pixel teeth */}
      <rect x="13" y="7" width="2" height="2" fill="#2dd4bf" />
      <rect x="14" y="7" width="1" height="1" fill="#091624" />
      <rect x="12" y="12" width="5" height="2" fill="#081b2a" />
      <rect x="13" y="11" width="1" height="2" fill="#fef3c7" />
      <rect x="15" y="11" width="1" height="2" fill="#fef3c7" />
    </svg>
  );
}

export function PixelMusicNoteSprite({
  size = 20,
  variant = 'teal',
  className,
  ...rest
}: SpriteProps & { variant?: 'teal' | 'amber' }) {
  const color = variant === 'teal' ? '#2dd4bf' : '#fbbf24';
  const hi = variant === 'teal' ? '#99f6e4' : '#fef08a';
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 12 12"
      fill="none"
      shapeRendering="crispEdges"
      className={className}
      aria-hidden="true"
      {...rest}
    >
      <rect x="5" y="1" width="6" height="2" fill={color} />
      <rect x="5" y="1" width="2" height="1" fill={hi} />
      <rect x="5" y="3" width="1" height="6" fill={color} />
      <rect x="10" y="3" width="1" height="5" fill={color} />
      <rect x="2" y="8" width="4" height="3" fill={color} />
      <rect x="3" y="8" width="1" height="1" fill={hi} />
      <rect x="7" y="7" width="4" height="3" fill={color} />
      <rect x="8" y="7" width="1" height="1" fill={hi} />
    </svg>
  );
}

export function PixelSeaTurtleSprite({ size = 56, className, ...rest }: SpriteProps) {
  return (
    <svg
      width={size}
      height={Math.round(size * 0.65)}
      viewBox="0 0 20 13"
      fill="none"
      shapeRendering="crispEdges"
      className={className}
      aria-hidden="true"
      {...rest}
    >
      {/* Head */}
      <rect x="15" y="4" width="4" height="3" fill="#2dd4bf" />
      <rect x="17" y="5" width="1" height="1" fill="#091624" />
      {/* Shell */}
      <rect x="5" y="2" width="9" height="6" fill="#0f766e" />
      <rect x="6" y="1" width="7" height="1" fill="#14b8a6" />
      <rect x="7" y="3" width="3" height="2" fill="#2dd4bf" />
      <rect x="11" y="3" width="2" height="2" fill="#5eead4" opacity="0.7" />
      <rect x="6" y="6" width="8" height="2" fill="#fbbf24" opacity="0.65" />
      {/* Flippers */}
      <rect x="11" y="8" width="3" height="3" fill="#14b8a6" />
      <rect x="13" y="10" width="2" height="2" fill="#2dd4bf" />
      <rect x="4" y="7" width="3" height="2" fill="#14b8a6" />
      <rect x="2" y="6" width="2" height="2" fill="#0d9488" />
    </svg>
  );
}

export function PixelSunkenShipSprite({ size = 180, className, ...rest }: SpriteProps) {
  return (
    <svg
      width={size}
      height={Math.round(size * 0.72)}
      viewBox="0 0 44 32"
      fill="none"
      shapeRendering="crispEdges"
      className={className}
      aria-hidden="true"
      {...rest}
    >
      {/* Broken Main Mast & Tattered Sail */}
      <rect x="18" y="3" width="2" height="15" fill="#1b3a4b" />
      <rect x="11" y="6" width="16" height="2" fill="#1b3a4b" />
      <rect x="12" y="8" width="6" height="6" fill="#1e4d5c" opacity="0.75" />
      <rect x="20" y="8" width="5" height="5" fill="#1e4d5c" opacity="0.65" />
      <rect x="13" y="14" width="3" height="2" fill="#1e4d5c" opacity="0.5" />
      {/* Broken Rear Mast */}
      <rect x="31" y="8" width="2" height="10" fill="#153243" />
      <rect x="27" y="10" width="8" height="1" fill="#153243" />
      {/* Tilted Wooden Galleon Hull */}
      <rect x="5" y="17" width="34" height="3" fill="#163042" />
      <rect x="7" y="20" width="30" height="5" fill="#0f2434" />
      <rect x="10" y="25" width="24" height="3" fill="#091824" />
      {/* Stern Castle */}
      <rect x="30" y="13" width="9" height="5" fill="#1b3a4b" />
      <rect x="32" y="15" width="2" height="2" fill="#fbbf24" opacity="0.55" />
      <rect x="35" y="15" width="2" height="2" fill="#fbbf24" opacity="0.45" />
      {/* Hull Portholes (faint eerie teal/amber glow) */}
      <rect x="11" y="21" width="2" height="2" fill="#2dd4bf" opacity="0.55" />
      <rect x="17" y="21" width="2" height="2" fill="#fbbf24" opacity="0.45" />
      <rect x="23" y="21" width="2" height="2" fill="#2dd4bf" opacity="0.45" />
      {/* Bowsprit */}
      <rect x="1" y="15" width="5" height="2" fill="#1b3a4b" />
      {/* Seaweed & Sand Mound */}
      <rect x="3" y="28" width="38" height="4" fill="#07131e" />
      <rect x="8" y="26" width="2" height="3" fill="#0d9488" opacity="0.65" />
      <rect x="28" y="25" width="2" height="4" fill="#14b8a6" opacity="0.55" />
    </svg>
  );
}

export function PixelGiantSquidSprite({ size = 104, className, ...rest }: SpriteProps) {
  return (
    <svg
      width={size}
      height={Math.round(size * 0.85)}
      viewBox="0 0 28 24"
      fill="none"
      shapeRendering="crispEdges"
      className={className}
      aria-hidden="true"
      {...rest}
    >
      {/* Mantle & Fins */}
      <rect x="11" y="1" width="6" height="2" fill="#0f5a6e" />
      <rect x="9" y="3" width="10" height="3" fill="#147387" />
      <rect x="11" y="4" width="3" height="2" fill="#2dd4bf" opacity="0.6" />
      <rect x="10" y="6" width="8" height="6" fill="#0f5a6e" />
      {/* Glowing Eyes */}
      <rect x="10" y="10" width="2" height="2" fill="#fef08a" />
      <rect x="16" y="10" width="2" height="2" fill="#fef08a" />
      <rect x="11" y="11" width="1" height="1" fill="#081622" />
      <rect x="16" y="11" width="1" height="1" fill="#081622" />
      {/* Trailing Tentacles */}
      <rect x="8" y="12" width="2" height="6" fill="#14b8a6" opacity="0.85" />
      <rect x="6" y="18" width="2" height="4" fill="#2dd4bf" opacity="0.65" />
      <rect x="11" y="12" width="2" height="8" fill="#0d9488" />
      <rect x="12" y="20" width="2" height="3" fill="#5eead4" opacity="0.7" />
      <rect x="15" y="12" width="2" height="7" fill="#0d9488" />
      <rect x="16" y="19" width="2" height="4" fill="#2dd4bf" opacity="0.7" />
      <rect x="18" y="12" width="2" height="6" fill="#14b8a6" opacity="0.85" />
      <rect x="20" y="18" width="2" height="4" fill="#fbbf24" opacity="0.5" />
    </svg>
  );
}

export function PixelSunkenRuinsSprite({ size = 210, className, ...rest }: SpriteProps) {
  return (
    <svg
      width={size}
      height={Math.round(size * 0.56)}
      viewBox="0 0 48 27"
      fill="none"
      shapeRendering="crispEdges"
      className={className}
      aria-hidden="true"
      {...rest}
    >
      {/* Left Ancient Column */}
      <rect x="4" y="6" width="6" height="2" fill="#1c3b4d" />
      <rect x="5" y="8" width="4" height="14" fill="#132c3d" />
      <rect x="6" y="9" width="1" height="12" fill="#2dd4bf" opacity="0.3" />
      <rect x="3" y="22" width="8" height="2" fill="#1c3b4d" />

      {/* Center Broken Arch & Pediment */}
      <rect x="13" y="4" width="22" height="3" fill="#1c3b4d" />
      <rect x="16" y="2" width="16" height="2" fill="#153042" />
      <rect x="15" y="7" width="4" height="15" fill="#112737" />
      <rect x="29" y="7" width="4" height="10" fill="#112737" />
      {/* Glowing Runes on Stone */}
      <rect x="16" y="10" width="2" height="1" fill="#2dd4bf" opacity="0.75" />
      <rect x="16" y="13" width="2" height="1" fill="#fbbf24" opacity="0.65" />
      <rect x="30" y="10" width="2" height="1" fill="#2dd4bf" opacity="0.75" />

      {/* Glowing Golden Krillion Chest / Altar in Center */}
      <rect x="20" y="17" width="8" height="5" fill="#b45309" />
      <rect x="20" y="16" width="8" height="2" fill="#f59e0b" />
      <rect x="23" y="17" width="2" height="2" fill="#fef08a" />
      <rect x="21" y="14" width="6" height="2" fill="#fde047" opacity="0.45" />

      {/* Right Fallen Column */}
      <rect x="37" y="13" width="5" height="9" fill="#132c3d" />
      <rect x="36" y="22" width="7" height="2" fill="#1c3b4d" />
      <rect x="42" y="19" width="4" height="3" fill="#0d9488" opacity="0.5" />

      {/* Abyssal Trench Stone Floor */}
      <rect x="0" y="24" width="48" height="3" fill="#07121c" />
      <rect x="18" y="23" width="12" height="1" fill="#fbbf24" opacity="0.4" />
    </svg>
  );
}
