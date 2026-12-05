interface VerticalTimerBarProps {
  remainingSeconds: number;
  ratio: number;
  isUnlimited: boolean;
}

export function VerticalTimerBar({
  remainingSeconds,
  ratio,
  isUnlimited,
}: VerticalTimerBarProps) {
  if (isUnlimited) {
    return (
      <div className="v-timer-wrap" aria-label="Sin límite de tiempo">
        <span className="v-timer-label">TIEMPO</span>
        <span className="v-timer-sec">∞</span>
        <div className="v-timer-tube">
          <div className="v-timer-fill" style={{ height: '100%' }} />
        </div>
      </div>
    );
  }

  const pct = Math.max(0, Math.min(100, ratio * 100));
  const isDanger = remainingSeconds <= 6;

  return (
    <div
      className={`v-timer-wrap ${isDanger ? 'is-danger' : ''}`}
      role="progressbar"
      aria-label="Tiempo restante"
      aria-valuenow={remainingSeconds}
    >
      <span className="v-timer-label">TIEMPO</span>
      <span className="v-timer-sec">{remainingSeconds}s</span>
      <div className="v-timer-tube">
        <div
          className="v-timer-fill"
          style={{ ['--timer-pct' as string]: `${pct}%` }}
        />
      </div>
    </div>
  );
}
