import { Headphones, Waves, X } from 'lucide-react';
import { RARITY_ORDER, RARITY_TIERS } from '@musickrillion/shared';

interface HowToPlayModalProps {
  onClose: () => void;
}

export function HowToPlayModal({ onClose }: HowToPlayModalProps) {
  return (
    <div className="modal-backdrop" role="dialog" aria-modal="true" aria-label="Cómo jugar">
      <div className="modal-card">
        <div className="modal-head">
          <h2>Cómo jugar MusicKrillion</h2>
          <button type="button" className="modal-close" onClick={onClose} aria-label="Cerrar">
            <X size={18} />
          </button>
        </div>

        <div className="field-group">
          <h3 style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <Waves size={20} color="var(--teal-bright)" />
            Modo 1: Krillion Musical (Respuesta Rara)
          </h3>
          <p style={{ color: 'var(--ink-secondary)', fontSize: '0.94rem' }}>
            Son <strong>7 rondas abiertas</strong> sin opciones múltiples. Acertar es solo el comienzo:
            si escribes el éxito más obvio sumas pocos puntos; entre más rara y menos común sea tu
            respuesta correcta, más profundo bajas en el océano. No te preocupes por acentos o pequeños
            errores de dedo, el juego los perdona.
          </p>

          <ul className="catch-list" style={{ marginTop: 6 }}>
            {RARITY_ORDER.map((tierId) => {
              const info = RARITY_TIERS[tierId];
              return (
                <li key={tierId}>
                  <span>
                    {info.emoji} <strong>{info.label}</strong> — {info.subtitle}
                  </span>
                  <span className="catch-pts">
                    {info.points} pts ({info.depthMeters} m)
                  </span>
                </li>
              );
            })}
          </ul>
        </div>

        <div className="field-group">
          <h3 style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <Headphones size={20} color="var(--amber-bright)" />
            Modo 2: Trivia Musical + Clips de Audio
          </h3>
          <p style={{ color: 'var(--ink-secondary)', fontSize: '0.94rem' }}>
            Preguntas de <strong>una sola respuesta correcta</strong>: fragmentos reales de canciones,
            álbumes, años de lanzamiento y portadas borrosas. En las rondas de audio escuchas primero{' '}
            <strong>3 segundos (100 pts)</strong> y puedes desbloquear{' '}
            <strong>5 segundos (70 pts)</strong> o <strong>10 segundos (40 pts)</strong> si necesitas más
            pista.
          </p>
        </div>

        <button type="button" className="btn btn-primary" onClick={onClose}>
          ¡Entendido, a jugar!
        </button>
      </div>
    </div>
  );
}
