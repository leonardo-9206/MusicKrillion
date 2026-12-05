import { useCallback, useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { ArrowRight, Clock, Loader2, Send, Waves } from 'lucide-react';
import type {
  PublicKrillionQuestion,
  RarityTierId,
  StartGameResponse,
  SubmitKrillionAnswerResponse,
} from '@musickrillion/shared';
import { DepthMeter } from '../../components/DepthMeter';
import { RarityBadge } from '../../components/RarityBadge';
import { TimerBar } from '../../components/TimerBar';
import { useCountdown } from '../../hooks/useCountdown';
import { apiSubmitKrillionAnswer } from '../../services/apiClient';

export interface KrillionRoundRecord {
  question: PublicKrillionQuestion;
  result: SubmitKrillionAnswerResponse;
}

interface KrillionGameViewProps {
  session: StartGameResponse;
  onFinish: (records: KrillionRoundRecord[]) => void;
}

export function KrillionGameView({ session, onFinish }: KrillionGameViewProps) {
  const questions = session.krillionQuestions ?? [];
  const [roundIdx, setRoundIdx] = useState(0);
  const [inputValue, setInputValue] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [currentResult, setCurrentResult] = useState<SubmitKrillionAnswerResponse | null>(null);
  const [records, setRecords] = useState<KrillionRoundRecord[]>([]);
  const [error, setError] = useState<string | null>(null);

  const inputRef = useRef<HTMLInputElement | null>(null);
  const question = questions[roundIdx];

  const totalPoints = records.reduce((s, r) => s + r.result.points, 0);
  const totalDepth = records.reduce((s, r) => s + r.result.depthMeters, 0);
  const maxDepth = session.maxPoints * 10;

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
    async (answerText: string, timedOut = false) => {
      if (submitting || currentResult || !question) return;
      setSubmitting(true);
      setError(null);
      try {
        const res = await apiSubmitKrillionAnswer({
          sessionToken: session.sessionToken,
          questionIndex: question.index,
          answer: answerText,
          timedOut,
        });
        setCurrentResult(res);
        setRecords((prev) => [...prev, { question, result: res }]);
      } catch (err: any) {
        setError(err?.message || 'Error al validar la respuesta.');
      } finally {
        setSubmitting(false);
      }
    },
    [submitting, currentResult, question, session.sessionToken]
  );

  const handleTimerExpire = useCallback(() => {
    void submitAnswer(inputValue, inputValue.trim().length === 0);
  }, [submitAnswer, inputValue]);

  const { remainingSeconds, ratio, isUnlimited } = useCountdown({
    totalSeconds: session.timerSeconds,
    active: !currentResult && !submitting,
    resetKey: roundIdx,
    onExpire: handleTimerExpire,
  });

  const handleNext = useCallback(() => {
    if (roundIdx + 1 >= questions.length) {
      onFinish(records);
      return;
    }
    setRoundIdx((i) => i + 1);
    setInputValue('');
    setCurrentResult(null);
    setError(null);
  }, [roundIdx, questions.length, onFinish, records]);

  // Press Enter after reveal to move cleanly to the next round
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

  return (
    <main>
      <div className="game-hud">
        <div className="hud-pills">
          <span className="hud-badge is-teal">
            <Waves size={14} />
            {session.isDaily ? 'Reto Diario Krillion' : 'Krillion Musical'}
          </span>
          <span className="hud-badge">
            Ronda {roundIdx + 1} / {questions.length}
          </span>
          <span className="hud-badge is-amber">{totalPoints} pts</span>
        </div>

        {!isUnlimited && (
          <span
            className="hud-badge"
            style={{
              color: remainingSeconds <= 6 ? 'var(--coral)' : 'var(--ink-primary)',
            }}
          >
            <Clock size={14} />
            {remainingSeconds}s
          </span>
        )}
      </div>

      <TimerBar ratio={ratio} isUnlimited={isUnlimited} />

      <DepthMeter
        depthMeters={totalDepth}
        maxDepthMeters={maxDepth}
        totalRounds={questions.length}
        currentRound={roundIdx}
        roundOutcomes={roundOutcomes}
      />

      <AnimatePresence mode="wait">
        <motion.section
          key={question.id}
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -10 }}
          transition={{ duration: 0.22 }}
          className="panel question-card"
        >
          <div className="question-meta">
            <span className="category-label">{question.categoryLabel}</span>
            <span className="valid-count-tag">
              {question.totalValidAnswers} respuestas válidas en catálogo
            </span>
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
            <form
              className="answer-form"
              onSubmit={(e) => {
                e.preventDefault();
                void submitAnswer(inputValue, false);
              }}
            >
              <input
                ref={inputRef}
                id="input-krillion-answer"
                type="text"
                className="text-input"
                placeholder="Escribe tu respuesta (sin preocuparte por acentos)..."
                value={inputValue}
                onChange={(e) => setInputValue(e.target.value)}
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
                onClick={() => void submitAnswer('', true)}
              >
                Pasar
              </button>
            </form>
          ) : (
            <motion.div
              initial={{ opacity: 0, scale: 0.98 }}
              animate={{ opacity: 1, scale: 1 }}
              className={`reveal-box ${
                currentResult.tier === 'one_in_a_krillion'
                  ? 'is-krillion'
                  : currentResult.accepted
                    ? 'is-win'
                    : 'is-miss'
              }`}
            >
              <div className="reveal-top">
                <RarityBadge tier={currentResult.tier} />
                <span className="points-delta">
                  +{currentResult.points} pts · +{currentResult.depthMeters.toLocaleString('es-MX')} m
                </span>
              </div>

              <div>
                {currentResult.accepted ? (
                  <p style={{ fontSize: '1.05rem', fontWeight: 700 }}>
                    ¡Acertaste con &ldquo;{currentResult.matchedAnswer}&rdquo;!
                    {currentResult.matchedExtra && (
                      <span
                        style={{
                          display: 'block',
                          fontSize: '0.88rem',
                          fontWeight: 500,
                          color: 'var(--ink-secondary)',
                          marginTop: 2,
                        }}
                      >
                        {currentResult.matchedExtra}
                      </span>
                    )}
                  </p>
                ) : (
                  <p style={{ fontSize: '1rem', color: 'var(--ink-secondary)' }}>
                    {currentResult.submittedAnswer
                      ? `"${currentResult.submittedAnswer}" no apareció en la lista válida para esta pregunta.`
                      : 'Se acabó el tiempo o pasaste esta ronda.'}
                  </p>
                )}
              </div>

              <div className="catch-columns">
                <div className="catch-col">
                  <h4>Joyas más raras (One in a Krillion / Deep Cut)</h4>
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
                  <h4>Respuestas más comunes (Superficie)</h4>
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
        </motion.section>
      </AnimatePresence>
    </main>
  );
}
