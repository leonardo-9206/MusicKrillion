import { Flame, Lock, Trophy, X } from 'lucide-react';
import {
  DIVING_BUDDIES,
  type DivingBuddyId,
  type PlayerStats,
} from '../services/storage';
import {
  PixelDiverSprite,
  PixelKrillCoinSprite,
  PixelOctopusDjSprite,
  PixelVinylJellyfishSprite,
} from './PixelSprites';

interface StatsModalProps {
  stats: PlayerStats;
  onSelectBuddy: (buddy: DivingBuddyId) => void;
  onClose: () => void;
}

function BuddyPreview({ id }: { id: DivingBuddyId }) {
  if (id === 'diver') return <PixelDiverSprite size={44} />;
  if (id === 'shrimp') return <PixelKrillCoinSprite size={42} />;
  if (id === 'octopus') return <PixelOctopusDjSprite size={42} />;
  return <PixelVinylJellyfishSprite size={44} />;
}

export function StatsModal({ stats, onSelectBuddy, onClose }: StatsModalProps) {
  return (
    <div className="modal-backdrop" role="dialog" aria-modal="true" aria-label="Tus récords y compañeros">
      <div className="modal-card">
        <div className="modal-head">
          <h2>Tus Récords &amp; Buzos</h2>
          <button type="button" className="modal-close" onClick={onClose} aria-label="Cerrar">
            <X size={18} />
          </button>
        </div>

        <div className="stats-grid">
          <div className="stat-tile">
            <strong>{stats.gamesPlayed}</strong>
            <span>Partidas jugadas</span>
          </div>
          <div className="stat-tile">
            <strong style={{ color: 'var(--amber-bright)' }}>
              <Flame size={18} style={{ display: 'inline', verticalAlign: '-2px', marginRight: 4 }} />
              {stats.dailyStreak}
            </strong>
            <span>Racha Reto Diario</span>
          </div>
          <div className="stat-tile">
            <strong>{stats.bestKrillionDepth.toLocaleString('es-MX')} m</strong>
            <span>Mejor profundidad Krillion</span>
          </div>
          <div className="stat-tile">
            <strong>
              <Trophy size={16} style={{ display: 'inline', verticalAlign: '-2px', marginRight: 5 }} />
              {stats.bestTriviaScore} pts
            </strong>
            <span>Mejor puntaje Trivia</span>
          </div>
        </div>

        <div className="field-group">
          <span className="field-label">Compañeros de buceo desbloqueables</span>
          <div className="buddy-grid">
            {DIVING_BUDDIES.map((buddy) => {
              const unlocked = buddy.isUnlocked(stats);
              const selected = stats.selectedBuddy === buddy.id;
              return (
                <button
                  key={buddy.id}
                  type="button"
                  disabled={!unlocked}
                  className={`buddy-card ${selected ? 'is-selected' : ''} ${!unlocked ? 'is-locked' : ''}`}
                  onClick={() => unlocked && onSelectBuddy(buddy.id)}
                >
                  <div className="buddy-sprite-wrap">
                    <BuddyPreview id={buddy.id} />
                    {!unlocked && (
                      <span className="buddy-lock-badge">
                        <Lock size={12} />
                      </span>
                    )}
                  </div>
                  <strong>{buddy.name}</strong>
                  <small>{unlocked ? buddy.description : buddy.unlockRequirement}</small>
                </button>
              );
            })}
          </div>
        </div>

        {stats.history.length > 0 ? (
          <div className="field-group">
            <span className="field-label">Partidas recientes</span>
            <div className="summary-list">
              {stats.history.slice(0, 5).map((h) => (
                <div key={h.id} className="summary-row">
                  <div className="summary-row-left">
                    <span className="summary-answer">
                      {h.isDaily ? 'Reto Diario · ' : ''}
                      {h.mode === 'krillion' ? 'Krillion Musical' : 'Trivia Musical'}
                    </span>
                    <span className="summary-prompt">
                      {h.date} · Catálogo: {h.pool}
                    </span>
                  </div>
                  <div className="summary-row-right">
                    <span className="points-delta">
                      {h.mode === 'krillion'
                        ? `${(h.depthMeters ?? 0).toLocaleString('es-MX')} m`
                        : `${h.score} / ${h.maxScore}`}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        ) : (
          <p className="results-sub">
            Juega tu primera partida para empezar a desbloquear compañeros y guardar tu racha diaria.
          </p>
        )}
      </div>
    </div>
  );
}
