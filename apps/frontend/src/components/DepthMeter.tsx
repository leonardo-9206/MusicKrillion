import type { RarityTierId } from '@musickrillion/shared';

interface DepthMeterProps {
  depthMeters: number;
  maxDepthMeters: number;
  totalRounds: number;
  currentRound: number;
  roundOutcomes: Array<'pending' | RarityTierId>;
}

function getOceanZone(depthMeters: number): string {
  if (depthMeters >= 5500) return 'Fosa One in a Krillion';
  if (depthMeters >= 3800) return 'Zona Abisal (Deep Cuts)';
  if (depthMeters >= 2200) return 'Zona Crepuscular';
  if (depthMeters >= 800) return 'Arrecife Sonoro';
  return 'Superficie';
}

export function DepthMeter({
  depthMeters,
  maxDepthMeters,
  totalRounds,
  currentRound,
  roundOutcomes,
}: DepthMeterProps) {
  const pct = maxDepthMeters > 0 ? Math.min(100, (depthMeters / maxDepthMeters) * 100) : 0;

  return (
    <div className="depth-meter">
      <div className="depth-meter-top">
        <span className="depth-value">{depthMeters.toLocaleString('es-MX')} m</span>
        <span className="depth-zone">
          {getOceanZone(depthMeters)} · meta {maxDepthMeters.toLocaleString('es-MX')} m
        </span>
      </div>

      <div className="depth-bar-track">
        <div className="depth-bar-fill" style={{ width: `${pct}%` }} />
      </div>

      <div className="round-dots" aria-label={`Ronda ${currentRound + 1} de ${totalRounds}`}>
        {Array.from({ length: totalRounds }, (_, idx) => {
          const outcome = roundOutcomes[idx] ?? 'pending';
          let cls = '';
          if (idx === currentRound && outcome === 'pending') cls = 'is-current';
          else if (outcome === 'miss') cls = 'is-miss';
          else if (outcome === 'one_in_a_krillion' || outcome === 'deep_cut') cls = 'is-rare';
          else if (outcome !== 'pending') cls = 'is-good';

          return <span key={idx} className={`round-dot ${cls}`} />;
        })}
      </div>
    </div>
  );
}
