import { useState } from 'react';
import { Check, ChevronDown, ChevronUp, Copy, Home, RotateCcw, Share2 } from 'lucide-react';
import { RARITY_ORDER, RARITY_TIERS, type StartGameResponse } from '@musickrillion/shared';
import { RarityBadge } from '../../components/RarityBadge';
import { PixelDiverSprite, PixelKrillCoinSprite } from '../../components/PixelSprites';
import type { KrillionRoundRecord } from '../krillion/KrillionGameView';
import type { TriviaRoundRecord } from '../trivia/TriviaGameView';

interface ResultsViewProps {
  session: StartGameResponse;
  krillionRecords?: KrillionRoundRecord[];
  triviaRecords?: TriviaRoundRecord[];
  onPlayAgain: () => void;
  onGoHome: () => void;
}

function buildShareText(
  session: StartGameResponse,
  krillionRecords?: KrillionRoundRecord[],
  triviaRecords?: TriviaRoundRecord[]
): string {
  const poolName =
    session.filters.pool === 'papas'
      ? 'Papás'
      : session.filters.pool === 'leo'
        ? 'Leo'
        : 'Mixto';

  if (session.mode === 'krillion' && krillionRecords) {
    const totalPts = krillionRecords.reduce((s, r) => s + r.result.points, 0);
    const totalDepth = krillionRecords.reduce((s, r) => s + r.result.depthMeters, 0);
    const emojis = krillionRecords.map((r) => RARITY_TIERS[r.result.tier].emoji).join('');
    const title = session.isDaily
      ? `MusicKrillion Reto Diario (${session.dailyDate})`
      : 'MusicKrillion · Krillion Musical';
    return [
      `🌊🎵 ${title}`,
      `Catálogo: ${poolName}`,
      `Profundidad: ${totalDepth.toLocaleString('es-MX')} m (${totalPts}/${session.maxPoints} pts)`,
      emojis,
      '¿Puedes bajar más profundo?',
    ].join('\n');
  }

  if (triviaRecords) {
    const totalPts = triviaRecords.reduce((s, r) => s + r.result.points, 0);
    const correctCount = triviaRecords.filter((r) => r.result.correct).length;
    const emojis = triviaRecords
      .map((r) => {
        if (!r.result.correct) return '⬛';
        if (r.question.type === 'audio_guess') {
          return r.audioSecondsUsed === 3 ? '🔊' : r.audioSecondsUsed === 5 ? '🔉' : '🔈';
        }
        return '🟩';
      })
      .join('');
    const title = session.isDaily
      ? `MusicKrillion Trivia Diaria (${session.dailyDate})`
      : 'MusicKrillion · Trivia Musical';
    return [
      `🎧🎵 ${title}`,
      `Catálogo: ${poolName}`,
      `Puntaje: ${totalPts}/${session.maxPoints} pts (${correctCount}/${triviaRecords.length} correctas)`,
      emojis,
      '¿Adivinas las canciones en 3 segundos?',
    ].join('\n');
  }

  return 'MusicKrillion';
}

export function ResultsView({
  session,
  krillionRecords,
  triviaRecords,
  onPlayAgain,
  onGoHome,
}: ResultsViewProps) {
  const [copied, setCopied] = useState(false);
  const [showSharePreview, setShowSharePreview] = useState(false);
  const [expandedRound, setExpandedRound] = useState<number | null>(null);

  const isKrillion = session.mode === 'krillion';
  const totalPoints = isKrillion
    ? (krillionRecords ?? []).reduce((s, r) => s + r.result.points, 0)
    : (triviaRecords ?? []).reduce((s, r) => s + r.result.points, 0);

  const totalDepth = isKrillion
    ? (krillionRecords ?? []).reduce((s, r) => s + r.result.depthMeters, 0)
    : 0;

  const correctCount = isKrillion
    ? (krillionRecords ?? []).filter((r) => r.result.accepted).length
    : (triviaRecords ?? []).filter((r) => r.result.correct).length;

  const shareText = buildShareText(session, krillionRecords, triviaRecords);

  const handleCopyShare = async () => {
    try {
      await navigator.clipboard.writeText(shareText);
      setCopied(true);
      setTimeout(() => setCopied(false), 2400);
    } catch {
      setShowSharePreview(true);
    }
  };

  return (
    <main>
      <section className="panel pixel-panel results-hero">
        <div className="results-pixel-emblem">
          {isKrillion ? <PixelKrillCoinSprite size={68} /> : <PixelDiverSprite size={68} />}
        </div>

        <span className="daily-kicker pixel-font">
          {session.isDaily ? `Reto Diario · ${session.dailyDate}` : 'Partida completada'}
        </span>

        <h1 style={{ fontSize: 'clamp(1.6rem, 3.8vw, 2.2rem)' }}>
          {isKrillion ? 'El Hallazgo Final' : 'Resultado de Trivia'}
        </h1>

        <div className="results-score-big pixel-font">
          {isKrillion
            ? `${totalDepth.toLocaleString('es-MX')} m`
            : `${totalPoints} pts`}
        </div>

        <p className="results-sub">
          {isKrillion
            ? `${totalPoints} de ${session.maxPoints} puntos · ${correctCount}/${session.totalRounds} respuestas válidas`
            : `${correctCount} de ${session.totalRounds} respuestas correctas · Máximo posible: ${session.maxPoints} pts`}
        </p>

        <div className="results-actions">
          <button
            id="btn-copy-share"
            type="button"
            className="btn btn-amber"
            onClick={() => void handleCopyShare()}
          >
            {copied ? <Check size={18} /> : <Copy size={18} />}
            <span>{copied ? '¡Copiado para WhatsApp!' : 'Copiar resultado'}</span>
          </button>

          <button
            type="button"
            className="btn btn-secondary"
            onClick={() => setShowSharePreview((v) => !v)}
          >
            <Share2 size={17} />
            <span>Ver tarjeta</span>
          </button>

          <button
            id="btn-play-again"
            type="button"
            className="btn btn-primary"
            onClick={onPlayAgain}
          >
            <RotateCcw size={17} />
            <span>Jugar otra</span>
          </button>

          <button
            id="btn-results-home"
            type="button"
            className="btn btn-ghost"
            onClick={onGoHome}
          >
            <Home size={17} />
            <span>Cambiar filtros</span>
          </button>
        </div>

        {showSharePreview && (
          <pre className="share-preview" style={{ width: '100%', maxWidth: 420, marginTop: 12, textAlign: 'left' }}>
            {shareText}
          </pre>
        )}
      </section>

      <section className="panel">
        <h2 style={{ fontSize: '1.25rem', marginBottom: 14 }}>
          Desglose ronda por ronda
        </h2>

        <div className="summary-list">
          {isKrillion &&
            (krillionRecords ?? []).map((rec, idx) => {
              const isOpen = expandedRound === idx;
              return (
                <div
                  key={rec.question.id}
                  style={{
                    borderRadius: 'var(--radius-md)',
                    background: 'var(--bg-trench)',
                    border: '1px solid var(--border-subtle)',
                    overflow: 'hidden',
                  }}
                >
                  <div className="summary-row" style={{ border: 'none', borderRadius: 0 }}>
                    <div className="summary-row-left">
                      <span className="summary-prompt">
                        Ronda {idx + 1} · {rec.question.prompt}
                      </span>
                      <span className={`summary-answer ${!rec.result.accepted ? 'is-miss' : ''}`}>
                        {rec.result.accepted
                          ? rec.result.matchedAnswer
                          : rec.result.submittedAnswer
                            ? `✗ ${rec.result.submittedAnswer}`
                            : 'Sin respuesta'}
                      </span>
                      {rec.result.matchedExtra && (
                        <span className="summary-extra">{rec.result.matchedExtra}</span>
                      )}
                    </div>

                    <div className="summary-row-right">
                      <RarityBadge tier={rec.result.tier} />
                      <span className="points-delta">+{rec.result.points} pts</span>
                      <button
                        type="button"
                        className="btn btn-ghost"
                        style={{ minHeight: 32, padding: '0 10px', fontSize: '0.78rem' }}
                        onClick={() => setExpandedRound(isOpen ? null : idx)}
                      >
                        <span>{isOpen ? 'Ocultar lista' : 'Ver respuestas'}</span>
                        {isOpen ? <ChevronUp size={14} /> : <ChevronDown size={14} />}
                      </button>
                    </div>
                  </div>

                  {isOpen && rec.result.catchReveal && (
                    <div
                      style={{
                        padding: '12px 16px 16px',
                        borderTop: '1px solid var(--border-subtle)',
                        display: 'grid',
                        gridTemplateColumns: 'repeat(auto-fit, minmax(210px, 1fr))',
                        gap: 12,
                      }}
                    >
                      {RARITY_ORDER.map((tierId) => {
                        const list = rec.result.catchReveal?.allByTier[tierId];
                        if (!list || list.length === 0) return null;
                        const info = RARITY_TIERS[tierId];
                        return (
                          <div key={tierId} className="catch-col">
                            <h4>
                              {info.emoji} {info.label} ({info.points} pts)
                            </h4>
                            <ul className="catch-list">
                              {list.slice(0, 6).map((item) => (
                                <li key={item.display}>
                                  <strong>{item.display}</strong>
                                </li>
                              ))}
                            </ul>
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>
              );
            })}

          {!isKrillion &&
            (triviaRecords ?? []).map((rec, idx) => (
              <div key={rec.question.id} className="summary-row">
                <div className="summary-row-left">
                  <span className="summary-prompt">
                    Pregunta {idx + 1} · {rec.question.categoryLabel}
                    {rec.audioSecondsUsed ? ` (${rec.audioSecondsUsed}s)` : ''}
                  </span>
                  <span className={`summary-answer ${!rec.result.correct ? 'is-miss' : ''}`}>
                    {rec.result.correctAnswer}
                  </span>
                  <span className="summary-extra">{rec.result.explanation}</span>
                </div>

                <div className="summary-row-right">
                  <span
                    className="points-delta"
                    style={{
                      color: rec.result.correct ? 'var(--emerald)' : 'var(--coral)',
                    }}
                  >
                    {rec.result.correct ? `+${rec.result.points} pts` : '0 pts'}
                  </span>
                </div>
              </div>
            ))}
        </div>
      </section>
    </main>
  );
}
