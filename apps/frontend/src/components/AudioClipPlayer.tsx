import { Loader2, Pause, Play, Plus, Volume2 } from 'lucide-react';
import { AUDIO_STAGE_POINTS, type AudioUnlockStage } from '@musickrillion/shared';
import { useAudioSnippet } from '../hooks/useAudioSnippet';
import { playUnlockChime } from '../services/soundEffects';
import { PixelVinylDiscSprite } from './PixelSprites';

interface AudioClipPlayerProps {
  clipToken: string;
  revealed: boolean;
  onStageChange: (stage: AudioUnlockStage) => void;
}

const BAR_HEIGHTS = [
  32, 54, 72, 46, 86, 60, 42, 94, 68, 50, 78, 92,
  58, 44, 82, 66, 90, 52, 74, 48, 84, 62, 40, 56,
];

export function AudioClipPlayer({
  clipToken,
  revealed,
  onStageChange,
}: AudioClipPlayerProps) {
  const {
    isPlaying,
    isLoading,
    error,
    currentTime,
    unlockedStage,
    playSnippet,
    stopSnippet,
    unlockStage,
  } = useAudioSnippet(clipToken);

  const effectiveLimit = revealed ? 29 : unlockedStage;
  const progressRatio = Math.min(1, currentTime / effectiveLimit);

  const handleTogglePlay = () => {
    if (isPlaying) {
      stopSnippet();
    } else {
      void playSnippet(effectiveLimit);
    }
  };

  const handleUnlock = (stage: AudioUnlockStage) => {
    playUnlockChime();
    unlockStage(stage);
    onStageChange(stage);
  };

  return (
    <div className="audio-player-box pixel-frame-inner">
      <div className="audio-controls-row">
        <button
          id="btn-audio-play"
          type="button"
          className={`play-vinyl-btn ${isPlaying ? 'is-spinning' : ''}`}
          onClick={handleTogglePlay}
          disabled={isLoading}
          aria-label={isPlaying ? 'Pausar fragmento' : 'Reproducir fragmento'}
        >
          <PixelVinylDiscSprite size={64} className="vinyl-disc-bg" />
          <span className="vinyl-play-overlay">
            {isLoading ? (
              <Loader2 size={22} className="spin" />
            ) : isPlaying ? (
              <Pause size={22} />
            ) : (
              <Play size={22} style={{ marginLeft: 2 }} />
            )}
          </span>
        </button>

        <div className="audio-wave-area">
          <div className="wave-bars" aria-hidden="true">
            {BAR_HEIGHTS.map((h, i) => {
              const barPct = (i + 1) / BAR_HEIGHTS.length;
              const isFilled = barPct <= progressRatio || (isPlaying && i === 0);
              return (
                <span
                  key={i}
                  className={`wave-bar ${isFilled ? 'is-filled' : ''} ${isPlaying && isFilled ? 'is-playing' : ''}`}
                  style={{
                    height: `${h}%`,
                    animationDelay: `${(i % 6) * 90}ms`,
                  }}
                />
              );
            })}
          </div>

          <div className="audio-progress-meta">
            <span>
              <Volume2 size={13} style={{ display: 'inline', verticalAlign: '-2px', marginRight: 5 }} />
              {revealed ? 'Preview completo desbloqueado' : `Clip activo: ${unlockedStage} segundos`}
            </span>
            <span>
              {currentTime.toFixed(1)}s / {effectiveLimit}s
            </span>
          </div>
        </div>
      </div>

      {!revealed && (
        <div className="unlock-stage-row">
          {([3, 5, 10] as AudioUnlockStage[]).map((stage) => {
            const isUnlocked = unlockedStage >= stage;
            const isNext =
              (stage === 5 && unlockedStage === 3) || (stage === 10 && unlockedStage === 5);

            return (
              <button
                key={stage}
                id={`btn-audio-stage-${stage}`}
                type="button"
                className={`stage-btn ${isUnlocked ? 'is-unlocked' : ''} ${isNext ? 'is-next' : ''}`}
                disabled={!isUnlocked && !isNext}
                onClick={() => {
                  if (isUnlocked) {
                    void playSnippet(stage);
                  } else if (isNext) {
                    handleUnlock(stage);
                  }
                }}
              >
                <div>
                  {!isUnlocked && isNext && (
                    <Plus size={13} style={{ display: 'inline', verticalAlign: '-2px', marginRight: 2 }} />
                  )}
                  {stage} seg
                </div>
                <span>{AUDIO_STAGE_POINTS[stage]} pts</span>
              </button>
            );
          })}
        </div>
      )}

      {error && <p className="audio-error-msg">{error}</p>}
    </div>
  );
}
