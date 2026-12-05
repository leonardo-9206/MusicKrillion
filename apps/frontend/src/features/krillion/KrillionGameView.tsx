import { useCallback, useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { AlertCircle, ArrowRight, Loader2, Send, Waves } from 'lucide-react';
import {
  RARITY_TIERS,
  type PublicKrillionQuestion,
  type RarityTierId,
  type StartGameResponse,
  type SubmitKrillionAnswerResponse,
} from '@musickrillion/shared';
import {
  BuddyMiniSprite,
  getOceanZoneLabel,
} from '../../components/FullOceanBackdrop';
import {
  PixelDiverSprite,
  PixelKrillCoinSprite,
} from '../../components/PixelSprites';
import { RarityBadge } from '../../components/RarityBadge';
import { VerticalTimerBar } from '../../components/VerticalTimerBar';
import { useCountdown } from '../../hooks/useCountdown';
import { apiSubmitKrillionAnswer } from '../../services/apiClient';
import {
  playRarityFanfare,
  playSonarTick,
  playWrongBuzz,
} from '../../services/soundEffects';
import type { DivingBuddyId } from '../../services/storage';

export interface KrillionRoundRecord {
  question: PublicKrillionQuestion;
  result: SubmitKrillionAnswerResponse;
}

interface KrillionGameViewProps {
  session: StartGameResponse;
  selectedBuddy: DivingBuddyId;
  onDiveProgress: (depthMeters: number, tier: RarityTierId | null, celebrate: boolean) => void;
  onFinish: (records: KrillionRoundRecord[]) => void;
}

export function KrillionGameView({
  session,
  selectedBuddy,
  onDiveProgress,
  onFinish,
}: KrillionGameViewProps) {
  const questions = session.krillionQuestions ?? [];
  const [roundIdx, setRoundIdx] = useState(0);
  const [inputValue, setInputValue] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [currentResult, setCurrentResult] = useState<SubmitKrillionAnswerResponse | null>(null);
  const [failedAttempts, setFailedAttempts] = useState<string[]>([]);
  const [missNotice, setMissNotice] = useState<string | null>(null);
  const [shakeTick, setShakeTick] = useState(0);
  const [records, setRecords] = useState<KrillionRoundRecord[]>([]);
  const [error, setError] = useState<string | null>(null);

  const inputRef = useRef<HTMLInputElement | null>(null);
  const lastTickSecRef = useRef<number | null>(null);
  const question = questions[roundIdx];

  const totalPoints = records.reduce((s, r) => s + r.result.points, 0);
  const totalDepth = records.reduce((s, r) => s + r.result.depthMeters, 0);
  const maxDepth = session.maxPoints * 10;
  const depthPct = maxDepth > 0 ? Math.min(100, (totalDepth / maxDepth) * 100) : 0;

  const roundOutcomes: Array<'pending' | RarityTierId> = questions.map((_, idx) => {
    const rec = records[idx];
    return rec ? rec.result.tier : 'pending';
  });

  useEffect(() => {
    if (!currentResult && inputRef.current) {
      inputRef.current.focus();
    }
  }, [roundIdx, currentResult]);

  const submitAnswer = useCallback(
    async (answerText: string, options?: { timedOut?: boolean; giveUp?: boolean }) => {
      if (submitting || currentResult || !question) return;
      const timedOut = Boolean(options?.timedOut);
      const giveUp = Boolean(options?.giveUp);
      const trimmed = answerText.trim();

      if (!timedOut && !giveUp && trimmed.length === 0) return;

      if (
        !timedOut &&
        !giveUp &&
        failedAttempts.some((a) => a.toLowerCase() === trimmed.toLowerCase())
      ) {
        playWrongBuzz();
        setMissNotice(`Ya intentaste "${trimmed}" — prueba con otra respuesta.`);
        setShakeTick((t) => t + 1);
        setInputValue('');
        inputRef.current?.focus();
        return;
      }

      const revealOnMiss = timedOut || giveUp;
      setSubmitting(true);
      setError(null);

      try {
        const res = await apiSubmitKrillionAnswer({
          sessionToken: session.sessionToken,
          questionIndex: question.index,
          answer: trimmed,
          timedOut: timedOut && trimmed.length === 0,
          revealOnMiss,
        });

        if (res.accepted || revealOnMiss) {
          setMissNotice(null);
          setCurrentResult(res);
          const nextRecords = [...records, { question, result: res }];
          setRecords(nextRecords);
          playRarityFanfare(res.tier);

          // Drive the full-screen ocean camera & diver smoothly deeper!
          const nextDepth = nextRecords.reduce((s, r) => s + r.result.depthMeters, 0);
          onDiveProgress(
            nextDepth,
            res.tier,
            res.tier === 'one_in_a_krillion' || res.tier === 'deep_cut'
          );
        } else {
          playWrongBuzz();
          setFailedAttempts((prev) => [...prev, trimmed]);
          setMissNotice(`"${trimmed}" no está en el listado — ¡intenta con otra!`);
          setShakeTick((t) => t + 1);
          setInputValue('');
          window.setTimeout(() => inputRef.current?.focus(), 0);
        }
      } catch (err: any) {
        setError(err?.message || 'Error al validar la respuesta.');
      } finally {
        setSubmitting(false);
      }
    },
    [submitting, currentResult, question, session.sessionToken, failedAttempts, records, onDiveProgress]
  );

  const handleTimerExpire = useCallback(() => {
    void submitAnswer(inputValue, { timedOut: true });
  }, [submitAnswer, inputValue]);

  const { remainingSeconds, ratio, isUnlimited } = useCountdown({
    totalSeconds: session.timerSeconds,
    active: !currentResult,
    resetKey: roundIdx,
    onExpire: handleTimerExpire,
  });

  useEffect(() => {
    if (isUnlimited || currentResult) {
      lastTickSecRef.current = null;
      return;
    }
    if (remainingSeconds <= 5 && remainingSeconds > 0 && remainingSeconds !== lastTickSecRef.current) {
      lastTickSecRef.current = remainingSeconds;
      playSonarTick();
    }
  }, [remainingSeconds, isUnlimited, currentResult]);

  const handleNext = useCallback(() => {
    if (roundIdx + 1 >= questions.length) {
      onFinish(records);
      return;
    }
    setRoundIdx((i) => i + 1);
    setInputValue('');
    setCurrentResult(null);
    setFailedAttempts([]);
    setMissNotice(null);
    setError(null);
  }, [roundIdx, questions.length, onFinish, records]);

  useEffect(() => {
    if (!currentResult) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Enter') {
        e.preventDefault();
        handleNext();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [currentResult, handleNext]);

  if (!question) return null;

  const isLastRound = roundIdx + 1 >= questions.length;
  const tierInfo = currentResult ? RARITY_TIERS[currentResult.tier] : null;

  return (
    <main className="ocean-play-stage">
      {/* Compact floating diver + depth readout visible on mobile/tablet where left lane collapses */}
      <div className="mobile-diver-strip" aria-label={`Profundidad ${totalDepth} metros`}>
        <div className="mobile-diver-sprite bob-diver">
          <PixelDiverSprite size={52} />
          <BuddyMiniSprite buddy={selectedBuddy} size={26} />
        </div>
        <div className="mobile-diver-meta">
          <div className="mobile-diver-top">
            <span className="ocean-depth-meters">{totalDepth.toLocaleString('es-MX')} m</span>
            <span className="ocean-depth-zone">{getOceanZoneLabel(totalDepth)}</span>
          </div>
          <div className="depth-bar-track">
            <div className="depth-bar-fill" style={{ width: `${Math.max(3, depthPct)}%` }} />
          </div>
        </div>
      </div>

      <div className="game-hud">
        <div className="hud-pills">
          <span className="hud-badge is-teal pixel-font">
            <Waves size={14} />
            {session.isDaily ? 'DIARIO KRILLION' : 'KRILLION'}
          </span>
          <span className="hud-badge pixel-font">
            RONDA {roundIdx + 1}/{questions.length}
          </span>
          <span className="hud-badge is-amber pixel-font">{totalPoints} PTS</span>
        </div>
        <span className="hud-badge is-teal pixel-font desktop-only-badge">
          {totalDepth.toLocaleString('es-MX')} M · {getOceanZoneLabel(totalDepth)}
        </span>
      </div>

      <div
        className="round-dots"
        style={{ marginBottom: 14 }}
        aria-label={`Ronda ${roundIdx + 1} de ${questions.length}`}
      >
        {Array.from({ length: questions.length }, (_, idx) => {
          const outcome = roundOutcomes[idx] ?? 'pending';
          let cls = '';
          if (idx === roundIdx && outcome === 'pending') cls = 'is-current';
          else if (outcome === 'miss') cls = 'is-miss';
          else if (outcome === 'one_in_a_krillion' || outcome === 'deep_cut') cls = 'is-rare';
          else if (outcome !== 'pending') cls = 'is-good';
          return <span key={idx} className={`round-dot ${cls}`} />;
        })}
      </div>

      <AnimatePresence mode="wait">
        <motion.section
          key={question.id}
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -10 }}
          transition={{ duration: 0.22 }}
          className="panel pixel-panel ocean-floating-card krillion-card-with-timer"
        >
          <div className="krillion-card-main">
            <div className="question-meta">
              <span className="category-label pixel-font">{question.categoryLabel}</span>
              <span className="valid-count-tag">{question.totalValidAnswers} válidas</span>
            </div>

            <div className="question-header-row">
              {question.artistImage && (
                <img
                  src={question.artistImage}
                  alt=""
                  className="artist-avatar"
                  loading="eager"
                />
              )}
              <div>
                <h2 className="question-prompt">{question.prompt}</h2>
                {question.hint && <p className="question-hint">{question.hint}</p>}
              </div>
            </div>

            {!currentResult ? (
              <div className="krillion-input-stack">
                <motion.form
                  key={shakeTick}
                  animate={shakeTick > 0 ? { x: [0, -8, 8, -6, 6, -3, 0] } : undefined}
                  transition={{ duration: 0.34 }}
                  className="answer-form"
                  onSubmit={(e) => {
                    e.preventDefault();
                    void submitAnswer(inputValue);
                  }}
                >
                  <input
                    ref={inputRef}
                    id="input-krillion-answer"
                    type="text"
                    className={`text-input pixel-input ${missNotice ? 'is-miss-input' : ''}`}
                    placeholder="Escribe tu respuesta..."
                    value={inputValue}
                    onChange={(e) => {
                      setInputValue(e.target.value);
                      if (missNotice) setMissNotice(null);
                    }}
                    disabled={submitting}
                    autoComplete="off"
                  />
                  <button
                    id="btn-krillion-submit"
                    type="submit"
                    className="btn btn-primary"
                    disabled={submitting || inputValue.trim().length === 0}
                  >
                    {submitting ? <Loader2 size={18} className="spin" /> : <Send size={18} />}
                    <span>Enviar</span>
                  </button>
                  <button
                    id="btn-krillion-skip"
                    type="button"
                    className="btn btn-ghost"
                    disabled={submitting}
                    onClick={() => void submitAnswer('', { giveUp: true })}
                  >
                    Pasar
                  </button>
                </motion.form>

                {missNotice && (
                  <p className="miss-inline-banner" role="status">
                    <AlertCircle size={16} />
                    <span>{missNotice}</span>
                  </p>
                )}

                {failedAttempts.length > 0 && (
                  <div className="failed-attempts-row" aria-label="Intentos anteriores">
                    <span className="failed-attempts-label">Fuera de lista:</span>
                    {failedAttempts.map((attempt, i) => (
                      <span key={`${attempt}-${i}`} className="failed-attempt-chip">
                        ✕ {attempt}
                      </span>
                    ))}
                  </div>
                )}
              </div>
            ) : (
              <motion.div
                initial={{ opacity: 0, scale: 0.96 }}
                animate={{ opacity: 1, scale: 1 }}
                className={`reveal-box ${
                  currentResult.tier === 'one_in_a_krillion'
                    ? 'is-krillion'
                    : currentResult.accepted
                      ? 'is-win'
                      : 'is-miss'
                }`}
              >
                <div className="krillion-medal-hero">
                  {currentResult.accepted && (
                    <motion.div
                      initial={{ scale: 0.5, rotate: -15 }}
                      animate={{ scale: 1, rotate: 0 }}
                      transition={{ type: 'spring', stiffness: 260, damping: 16 }}
                      className="medal-coin-slot"
                    >
                      <PixelKrillCoinSprite size={58} />
                    </motion.div>
                  )}

                  <div className="medal-hero-copy">
                    <div className="reveal-top">
                      <RarityBadge tier={currentResult.tier} />
                      <span className="points-delta pixel-font">
                        +{currentResult.points} PTS
                      </span>
                    </div>

                    {currentResult.accepted ? (
                      <p className="medal-matched-text">
                        ¡&ldquo;{currentResult.matchedAnswer}&rdquo; te bajó{' '}
                        <strong>+{currentResult.depthMeters.toLocaleString('es-MX')} m</strong>!
                        {currentResult.matchedExtra && (
                          <span className="medal-matched-extra">
                            {currentResult.matchedExtra}
                          </span>
                        )}
                      </p>
                    ) : (
                      <p className="medal-matched-extra" style={{ marginTop: 4 }}>
                        {currentResult.submittedAnswer
                          ? `Se acabó el tiempo y "${currentResult.submittedAnswer}" no estaba en el listado.`
                          : tierInfo?.subtitle}
                      </p>
                    )}
                  </div>
                </div>

                {currentResult.catchReveal && (
                  <div className="catch-columns">
                    <div className="catch-col">
                      <h4>Joyas más raras</h4>
                      <ul className="catch-list">
                        {currentResult.catchReveal.topRare.map((item) => (
                          <li key={item.display}>
                            <strong>{item.display}</strong>
                            <span className="catch-pts">{item.points} pts</span>
                          </li>
                        ))}
                      </ul>
                    </div>

                    <div className="catch-col">
                      <h4>Más comunes</h4>
                      <ul className="catch-list">
                        {currentResult.catchReveal.mostCommon.map((item) => (
                          <li key={item.display}>
                            <strong>{item.display}</strong>
                            <span className="catch-pts">{item.points} pts</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  </div>
                )}

                <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
                  <button
                    id="btn-krillion-next"
                    type="button"
                    className="btn btn-primary"
                    onClick={handleNext}
                  >
                    <span>{isLastRound ? 'Ver El Hallazgo Final' : 'Siguiente ronda'}</span>
                    <ArrowRight size={18} />
                  </button>
                </div>
              </motion.div>
            )}

            {error && <p className="audio-error-msg">{error}</p>}
          </div>

          <VerticalTimerBar
            remainingSeconds={remainingSeconds}
            ratio={ratio}
            isUnlimited={isUnlimited}
          />
        </motion.section>
      </AnimatePresence>
    </main>
  );
}
