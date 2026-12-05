import { useCallback, useEffect, useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { ArrowRight, CheckCircle2, Headphones, Loader2, Send, XCircle } from 'lucide-react';
import type {
  AudioUnlockStage,
  PublicTriviaQuestion,
  StartGameResponse,
  SubmitTriviaAnswerResponse,
} from '@musickrillion/shared';
import { AudioClipPlayer } from '../../components/AudioClipPlayer';
import { BuddyMiniSprite } from '../../components/FullOceanBackdrop';
import {
  PixelDiverSprite,
  PixelMusicNoteSprite,
} from '../../components/PixelSprites';
import { VerticalTimerBar } from '../../components/VerticalTimerBar';
import { useCountdown } from '../../hooks/useCountdown';
import { apiSubmitTriviaAnswer } from '../../services/apiClient';
import { playTriviaResult } from '../../services/soundEffects';
import type { DivingBuddyId } from '../../services/storage';

export interface TriviaRoundRecord {
  question: PublicTriviaQuestion;
  result: SubmitTriviaAnswerResponse;
  audioSecondsUsed?: AudioUnlockStage;
}

interface TriviaGameViewProps {
  session: StartGameResponse;
  selectedBuddy: DivingBuddyId;
  onCelebrate: () => void;
  onFinish: (records: TriviaRoundRecord[]) => void;
}

const CHOICE_KEYS = ['A', 'B', 'C', 'D'];

export function TriviaGameView({
  session,
  selectedBuddy,
  onCelebrate,
  onFinish,
}: TriviaGameViewProps) {
  const questions = session.triviaQuestions ?? [];
  const [roundIdx, setRoundIdx] = useState(0);
  const [selectedChoice, setSelectedChoice] = useState<string>('');
  const [expertInput, setExpertInput] = useState('');
  const [showSuggestions, setShowSuggestions] = useState(false);
  const [audioStage, setAudioStage] = useState<AudioUnlockStage>(3);
  const [submitting, setSubmitting] = useState(false);
  const [currentResult, setCurrentResult] = useState<SubmitTriviaAnswerResponse | null>(null);
  const [records, setRecords] = useState<TriviaRoundRecord[]>([]);
  const [error, setError] = useState<string | null>(null);

  const question = questions[roundIdx];
  const totalPoints = records.reduce((s, r) => s + r.result.points, 0);

  const useExpertMode =
    session.triviaInputStyle === 'expert' && question?.type !== 'album_year';

  const filteredSuggestions = useMemo(() => {
    if (!useExpertMode || !question?.expertSuggestions) return [];
    const q = expertInput.trim().toLowerCase();
    if (q.length < 1) return [];
    return question.expertSuggestions
      .filter((s) => s.toLowerCase().includes(q))
      .slice(0, 7);
  }, [useExpertMode, question, expertInput]);

  const submitAnswer = useCallback(
    async (answerText: string, timedOut = false) => {
      if (submitting || currentResult || !question) return;
      setSubmitting(true);
      setSelectedChoice(answerText);
      setShowSuggestions(false);
      setError(null);

      try {
        const res = await apiSubmitTriviaAnswer({
          sessionToken: session.sessionToken,
          questionIndex: question.index,
          answer: answerText,
          audioSecondsUsed: question.type === 'audio_guess' ? audioStage : undefined,
          timedOut,
        });
        setCurrentResult(res);
        playTriviaResult(res.correct);
        if (res.correct) onCelebrate();
        setRecords((prev) => [
          ...prev,
          {
            question,
            result: res,
            audioSecondsUsed: question.type === 'audio_guess' ? audioStage : undefined,
          },
        ]);
      } catch (err: any) {
        setError(err?.message || 'Error al validar la respuesta.');
      } finally {
        setSubmitting(false);
      }
    },
    [submitting, currentResult, question, session.sessionToken, audioStage, onCelebrate]
  );

  const handleTimerExpire = useCallback(() => {
    void submitAnswer(expertInput, true);
  }, [submitAnswer, expertInput]);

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
    setSelectedChoice('');
    setExpertInput('');
    setAudioStage(3);
    setCurrentResult(null);
    setError(null);
  }, [roundIdx, questions.length, onFinish, records]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (currentResult) {
        if (e.key === 'Enter') {
          e.preventDefault();
          handleNext();
        }
        return;
      }

      if (!useExpertMode && question && ['1', '2', '3', '4'].includes(e.key)) {
        const choice = question.choices[Number(e.key) - 1];
        if (choice) {
          e.preventDefault();
          void submitAnswer(choice, false);
        }
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [currentResult, handleNext, useExpertMode, question, submitAnswer]);

  if (!question) return null;

  const isLastRound = roundIdx + 1 >= questions.length;
  const shouldShowCover =
    Boolean(question.coverUrl) &&
    (question.type === 'blurred_cover' ||
      question.type === 'album_year' ||
      Boolean(currentResult));

  return (
    <main className="ocean-play-stage">
      {/* Compact mobile diver strip for Trivia (musical ocean diver with notes, no descending depth meter) */}
      <div className="mobile-diver-strip is-trivia">
        <div className="mobile-diver-sprite bob-diver">
          <PixelDiverSprite size={50} />
          <BuddyMiniSprite buddy={selectedBuddy} size={24} />
        </div>
        <div className="mobile-diver-meta">
          <div className="mobile-diver-top">
            <span className="ocean-depth-meters">TRIVIA SUBMARINA</span>
            <span className="trivia-notes-inline" aria-hidden="true">
              <PixelMusicNoteSprite size={14} variant="teal" />
              <PixelMusicNoteSprite size={14} variant="amber" />
            </span>
          </div>
          <span className="mobile-trivia-sub">
            {totalPoints} pts acumulados · Pregunta {roundIdx + 1} de {questions.length}
          </span>
        </div>
      </div>

      <div className="game-hud">
        <div className="hud-pills">
          <span className="hud-badge is-amber pixel-font">
            <Headphones size={14} />
            {session.isDaily ? 'DIARIO TRIVIA' : 'TRIVIA MUSICAL'}
          </span>
          <span className="hud-badge pixel-font">
            PREGUNTA {roundIdx + 1}/{questions.length}
          </span>
          <span className="hud-badge is-teal pixel-font">{totalPoints} PTS</span>
        </div>
      </div>

      <div className="round-dots" style={{ marginBottom: 14 }}>
        {questions.map((_, idx) => {
          const rec = records[idx];
          let cls = '';
          if (idx === roundIdx && !rec) cls = 'is-current';
          else if (rec?.result.correct) cls = 'is-good';
          else if (rec && !rec.result.correct) cls = 'is-miss';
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
              {question.type === 'audio_guess' && !currentResult && (
                <span className="valid-count-tag pixel-font" style={{ color: 'var(--amber-bright)' }}>
                  {audioStage === 3 ? '100 PTS' : audioStage === 5 ? '70 PTS' : '40 PTS'}
                </span>
              )}
            </div>

            <div>
              <h2 className="question-prompt">{question.prompt}</h2>
              {question.subtitle && <p className="question-hint">{question.subtitle}</p>}
            </div>

            {question.clipToken && (
              <AudioClipPlayer
                clipToken={question.clipToken}
                revealed={Boolean(currentResult)}
                onStageChange={(stage) => setAudioStage(stage)}
              />
            )}

            {shouldShowCover && question.coverUrl && (
              <div className="cover-stage">
                <div className="cover-frame">
                  <img
                    src={question.coverUrl}
                    alt={currentResult ? currentResult.correctAnswer : 'Portada de álbum'}
                    className={question.isCoverBlurred && !currentResult ? 'is-blurred' : ''}
                  />
                </div>
              </div>
            )}

            {!useExpertMode ? (
              <div className="choices-grid">
                {question.choices.map((choice, idx) => {
                  let stateClass = '';
                  if (currentResult) {
                    if (choice === currentResult.correctAnswer) {
                      stateClass = 'is-correct';
                    } else if (choice === selectedChoice && !currentResult.correct) {
                      stateClass = 'is-wrong';
                    }
                  }

                  return (
                    <button
                      key={choice}
                      id={`btn-trivia-choice-${idx}`}
                      type="button"
                      className={`choice-btn ${stateClass}`}
                      disabled={submitting || Boolean(currentResult)}
                      onClick={() => void submitAnswer(choice, false)}
                    >
                      <span className="choice-key">{CHOICE_KEYS[idx]}</span>
                      <span>{choice}</span>
                    </button>
                  );
                })}
              </div>
            ) : (
              !currentResult && (
                <form
                  className="expert-autocomplete"
                  onSubmit={(e) => {
                    e.preventDefault();
                    void submitAnswer(expertInput, false);
                  }}
                >
                  <div className="answer-form">
                    <input
                      id="input-trivia-expert"
                      type="text"
                      className="text-input pixel-input"
                      placeholder="Escribe tu respuesta (Modo Experto)..."
                      value={expertInput}
                      onChange={(e) => {
                        setExpertInput(e.target.value);
                        setShowSuggestions(true);
                      }}
                      onFocus={() => setShowSuggestions(true)}
                      disabled={submitting}
                      autoComplete="off"
                    />
                    <button
                      id="btn-trivia-expert-submit"
                      type="submit"
                      className="btn btn-primary"
                      disabled={submitting || expertInput.trim().length === 0}
                    >
                      {submitting ? <Loader2 size={18} className="spin" /> : <Send size={18} />}
                      <span>Responder</span>
                    </button>
                    <button
                      type="button"
                      className="btn btn-ghost"
                      disabled={submitting}
                      onClick={() => void submitAnswer('', true)}
                    >
                      Pasar
                    </button>
                  </div>

                  {showSuggestions && filteredSuggestions.length > 0 && (
                    <div className="suggestions-list">
                      {filteredSuggestions.map((item) => (
                        <button
                          key={item}
                          type="button"
                          className="suggestion-item"
                          onClick={() => {
                            setExpertInput(item);
                            setShowSuggestions(false);
                          }}
                        >
                          {item}
                        </button>
                      ))}
                    </div>
                  )}
                </form>
              )
            )}

            {currentResult && (
              <motion.div
                initial={{ opacity: 0, scale: 0.98 }}
                animate={{ opacity: 1, scale: 1 }}
                className={`reveal-box ${currentResult.correct ? 'is-win' : 'is-miss'}`}
              >
                <div className="reveal-top">
                  <span
                    style={{
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: 8,
                      fontWeight: 800,
                      fontFamily: 'var(--font-display)',
                      fontSize: '1.08rem',
                      color: currentResult.correct ? 'var(--emerald)' : 'var(--coral)',
                    }}
                  >
                    {currentResult.correct ? <CheckCircle2 size={22} /> : <XCircle size={22} />}
                    {currentResult.correct ? '¡Correcto!' : 'Casi...'}
                  </span>
                  <span className="points-delta pixel-font">+{currentResult.points} PTS</span>
                </div>

                <p style={{ fontSize: '0.98rem', color: 'var(--ink-primary)' }}>
                  {currentResult.explanation}
                </p>

                <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
                  <button
                    id="btn-trivia-next"
                    type="button"
                    className="btn btn-primary"
                    onClick={handleNext}
                  >
                    <span>{isLastRound ? 'Ver Resultados Finales' : 'Siguiente pregunta'}</span>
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
