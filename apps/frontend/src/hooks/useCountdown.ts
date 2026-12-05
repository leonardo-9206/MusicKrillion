import { useEffect, useRef, useState } from 'react';

interface UseCountdownOptions {
  totalSeconds: number | null;
  active: boolean;
  resetKey: string | number;
  onExpire: () => void;
}

export function useCountdown({
  totalSeconds,
  active,
  resetKey,
  onExpire,
}: UseCountdownOptions) {
  const [remainingMs, setRemainingMs] = useState<number>(
    totalSeconds !== null ? totalSeconds * 1000 : 0
  );
  const expiredRef = useRef(false);
  const onExpireRef = useRef(onExpire);
  onExpireRef.current = onExpire;

  useEffect(() => {
    expiredRef.current = false;
    setRemainingMs(totalSeconds !== null ? totalSeconds * 1000 : 0);
  }, [totalSeconds, resetKey]);

  useEffect(() => {
    if (totalSeconds === null || !active) return;

    let last = performance.now();
    const interval = window.setInterval(() => {
      const now = performance.now();
      const delta = now - last;
      last = now;

      setRemainingMs((prev) => {
        const next = Math.max(0, prev - delta);
        if (next === 0 && !expiredRef.current) {
          expiredRef.current = true;
          window.setTimeout(() => onExpireRef.current(), 0);
        }
        return next;
      });
    }, 80);

    return () => window.clearInterval(interval);
  }, [totalSeconds, active, resetKey]);

  const ratio =
    totalSeconds !== null && totalSeconds > 0
      ? Math.max(0, Math.min(1, remainingMs / (totalSeconds * 1000)))
      : 1;

  return {
    remainingSeconds: Math.ceil(remainingMs / 1000),
    ratio,
    isUnlimited: totalSeconds === null,
  };
}
