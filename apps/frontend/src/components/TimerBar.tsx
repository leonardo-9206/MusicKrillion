interface TimerBarProps {
  ratio: number;
  isUnlimited: boolean;
}

export function TimerBar({ ratio, isUnlimited }: TimerBarProps) {
  if (isUnlimited) return null;

  const pct = Math.max(0, Math.min(100, ratio * 100));
  const stateClass = pct <= 22 ? 'is-danger' : pct <= 45 ? 'is-warning' : '';

  return (
    <div className="timer-track" role="progressbar" aria-valuenow={Math.round(pct)} aria-valuemin={0} aria-valuemax={100}>
      <div className={`timer-fill ${stateClass}`} style={{ width: `${pct}%` }} />
    </div>
  );
}
