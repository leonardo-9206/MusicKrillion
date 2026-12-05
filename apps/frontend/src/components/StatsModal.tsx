import { Flame, Trophy, X } from 'lucide-react';
import type { PlayerStats } from '../services/storage';

interface StatsModalProps {
  stats: PlayerStats;
  onClose: () => void;
}

export function StatsModal({ stats, onClose }: StatsModalProps) {
  return (
    <div className="modal-backdrop" role="dialog" aria-modal="true" aria-label="Tus récords">
      <div className="modal-card">
        <div className="modal-head">
          <h2>Tus Récords</h2>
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

        {stats.history.length > 0 ? (
          <div className="field-group">
            <span className="field-label">Partidas recientes</span>
            <div className="summary-list">
              {stats.history.slice(0, 6).map((h) => (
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
            Juega tu primera partida para empezar a guardar tu historial y racha diaria.
          </p>
        )}
      </div>
    </div>
  );
}
