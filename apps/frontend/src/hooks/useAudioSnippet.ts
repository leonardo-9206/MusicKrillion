import { useCallback, useEffect, useRef, useState } from 'react';
import type { AudioUnlockStage } from '@musickrillion/shared';
import { getAudioStreamUrl } from '../services/apiClient';

interface UseAudioSnippetResult {
  isPlaying: boolean;
  isLoading: boolean;
  error: string | null;
  currentTime: number;
  unlockedStage: AudioUnlockStage;
  playSnippet: (overrideMaxSeconds?: number) => Promise<void>;
  stopSnippet: () => void;
  unlockStage: (stage: AudioUnlockStage) => void;
}

export function useAudioSnippet(clipToken?: string): UseAudioSnippetResult {
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const rafRef = useRef<number | null>(null);
  const limitRef = useRef<number>(3);

  const [isPlaying, setIsPlaying] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [currentTime, setCurrentTime] = useState(0);
  const [unlockedStage, setUnlockedStage] = useState<AudioUnlockStage>(3);

  const cancelRaf = useCallback(() => {
    if (rafRef.current !== null) {
      cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
    }
  }, []);

  const stopSnippet = useCallback(() => {
    cancelRaf();
    const audio = audioRef.current;
    if (audio) {
      audio.pause();
      audio.currentTime = 0;
    }
    setIsPlaying(false);
    setCurrentTime(0);
  }, [cancelRaf]);

  // Reset audio instance whenever clipToken changes
  useEffect(() => {
    stopSnippet();
    setUnlockedStage(3);
    limitRef.current = 3;
    setError(null);
    setIsLoading(false);

    if (!clipToken) {
      audioRef.current = null;
      return;
    }

    const audio = new Audio(getAudioStreamUrl(clipToken));
    audio.preload = 'auto';
    audio.crossOrigin = 'anonymous';
    audioRef.current = audio;

    const handleEnded = () => {
      cancelRaf();
      setIsPlaying(false);
      setCurrentTime(0);
    };

    const handleError = () => {
      cancelRaf();
      setIsPlaying(false);
      setIsLoading(false);
      setError('No pudimos cargar este clip de audio. Puedes responder por intuición o saltar.');
    };

    audio.addEventListener('ended', handleEnded);
    audio.addEventListener('error', handleError);

    return () => {
      cancelRaf();
      audio.pause();
      audio.src = '';
      audio.removeEventListener('ended', handleEnded);
      audio.removeEventListener('error', handleError);
    };
  }, [clipToken, cancelRaf, stopSnippet]);

  const playSnippet = useCallback(
    async (overrideMaxSeconds?: number) => {
      const audio = audioRef.current;
      if (!audio) return;

      const maxSeconds = overrideMaxSeconds ?? limitRef.current;
      limitRef.current = maxSeconds;

      setError(null);
      setIsLoading(true);
      cancelRaf();

      try {
        audio.pause();
        audio.currentTime = 0;
        await audio.play();
        setIsLoading(false);
        setIsPlaying(true);

        const tick = () => {
          if (!audioRef.current) return;
          const t = audioRef.current.currentTime;
          if (t >= limitRef.current) {
            audioRef.current.pause();
            audioRef.current.currentTime = 0;
            setCurrentTime(limitRef.current);
            setIsPlaying(false);
            rafRef.current = null;
            return;
          }
          setCurrentTime(t);
          rafRef.current = requestAnimationFrame(tick);
        };

        rafRef.current = requestAnimationFrame(tick);
      } catch {
        setIsLoading(false);
        setIsPlaying(false);
        setError('Toca el botón de reproducir de nuevo para iniciar el audio.');
      }
    },
    [cancelRaf]
  );

  const unlockStage = useCallback(
    (stage: AudioUnlockStage) => {
      setUnlockedStage((prev) => (stage > prev ? stage : prev));
      limitRef.current = Math.max(limitRef.current, stage);
      void playSnippet(stage);
    },
    [playSnippet]
  );

  return {
    isPlaying,
    isLoading,
    error,
    currentTime,
    unlockedStage,
    playSnippet,
    stopSnippet,
    unlockStage,
  };
}
