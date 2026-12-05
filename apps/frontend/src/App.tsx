import { useCallback, useEffect, useState } from 'react';
import type {
  CatalogStatsResponse,
  RarityTierId,
  StartGameRequest,
  StartGameResponse,
} from '@musickrillion/shared';
import {
  FullOceanBackdrop,
  type OceanBackdropMode,
} from './components/FullOceanBackdrop';
import { Header } from './components/Header';
import { HowToPlayModal } from './components/HowToPlayModal';
import { StatsModal } from './components/StatsModal';
import { HomeView } from './features/home/HomeView';
import {
  KrillionGameView,
  type KrillionRoundRecord,
} from './features/krillion/KrillionGameView';
import { ResultsView } from './features/results/ResultsView';
import {
  TriviaGameView,
  type TriviaRoundRecord,
} from './features/trivia/TriviaGameView';
import { apiStartGame, fetchCatalogStats } from './services/apiClient';
import {
  isSfxEnabled,
  playBubblePop,
  setSfxEnabled,
} from './services/soundEffects';
import {
  loadPlayerStats,
  recordGameResult,
  selectDivingBuddy,
  type DivingBuddyId,
  type PlayerStats,
} from './services/storage';

type Screen = 'home' | 'playing' | 'results';

export function App() {
  const [screen, setScreen] = useState<Screen>('home');
  const [catalogStats, setCatalogStats] = useState<CatalogStatsResponse | null>(null);
  const [playerStats, setPlayerStats] = useState<PlayerStats>(() => loadPlayerStats());
  const [sfxOn, setSfxOn] = useState<boolean>(() => isSfxEnabled());

  const [lastRequest, setLastRequest] = useState<StartGameRequest | null>(null);
  const [session, setSession] = useState<StartGameResponse | null>(null);
  const [krillionRecords, setKrillionRecords] = useState<KrillionRoundRecord[]>([]);
  const [triviaRecords, setTriviaRecords] = useState<TriviaRoundRecord[]>([]);

  // Shared live ocean depth & celebration state driving FullOceanBackdrop
  const [oceanDepth, setOceanDepth] = useState(0);
  const [oceanLastTier, setOceanLastTier] = useState<RarityTierId | null>(null);
  const [oceanCelebrateKey, setOceanCelebrateKey] = useState(0);

  const [loadingGame, setLoadingGame] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const [showStatsModal, setShowStatsModal] = useState(false);
  const [showHelpModal, setShowHelpModal] = useState(false);

  useEffect(() => {
    fetchCatalogStats()
      .then(setCatalogStats)
      .catch(() => {
        // Non-blocking: home still renders cleanly
      });
  }, []);

  const handleToggleSfx = () => {
    const next = !sfxOn;
    setSfxOn(next);
    setSfxEnabled(next);
    if (next) playBubblePop();
  };

  const handleSelectBuddy = (buddy: DivingBuddyId) => {
    playBubblePop();
    setPlayerStats(selectDivingBuddy(buddy));
  };

  const handleDiveProgress = useCallback(
    (depthMeters: number, tier: RarityTierId | null, celebrate: boolean) => {
      setOceanDepth(depthMeters);
      setOceanLastTier(tier);
      if (celebrate) {
        setOceanCelebrateKey((k) => k + 1);
      }
    },
    []
  );

  const handleTriviaCelebrate = useCallback(() => {
    setOceanCelebrateKey((k) => k + 1);
  }, []);

  const handleStartGame = async (req: StartGameRequest) => {
    setLoadingGame(true);
    setErrorMessage(null);
    playBubblePop();
    try {
      const res = await apiStartGame(req);
      setLastRequest(req);
      setSession(res);
      setKrillionRecords([]);
      setTriviaRecords([]);
      setOceanDepth(0);
      setOceanLastTier(null);
      setScreen('playing');
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } catch (err: any) {
      setErrorMessage(err?.message || 'No se pudo iniciar la partida.');
    } finally {
      setLoadingGame(false);
    }
  };

  const handleFinishKrillion = (records: KrillionRoundRecord[]) => {
    setKrillionRecords(records);
    if (session) {
      const score = records.reduce((s, r) => s + r.result.points, 0);
      const depthMeters = records.reduce((s, r) => s + r.result.depthMeters, 0);
      setOceanDepth(depthMeters);
      const krillionTierHits = records.filter(
        (r) => r.result.tier === 'one_in_a_krillion'
      ).length;
      const updated = recordGameResult({
        date: session.dailyDate || new Date().toISOString().slice(0, 10),
        mode: 'krillion',
        isDaily: session.isDaily,
        pool: session.filters.pool,
        score,
        maxScore: session.maxPoints,
        depthMeters,
        krillionTierHits,
      });
      setPlayerStats(updated);
    }
    setScreen('results');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleFinishTrivia = (records: TriviaRoundRecord[]) => {
    setTriviaRecords(records);
    if (session) {
      const score = records.reduce((s, r) => s + r.result.points, 0);
      const updated = recordGameResult({
        date: session.dailyDate || new Date().toISOString().slice(0, 10),
        mode: 'trivia',
        isDaily: session.isDaily,
        pool: session.filters.pool,
        score,
        maxScore: session.maxPoints,
      });
      setPlayerStats(updated);
    }
    setScreen('results');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handlePlayAgain = () => {
    if (!lastRequest) {
      setScreen('home');
      return;
    }
    void handleStartGame({ ...lastRequest, isDaily: false });
  };

  const handleGoHome = () => {
    setScreen('home');
    setSession(null);
    setOceanDepth(0);
    setOceanLastTier(null);
    setErrorMessage(null);
  };

  const oceanMode: OceanBackdropMode =
    screen === 'home'
      ? 'home'
      : screen === 'results'
        ? 'results'
        : session?.mode === 'trivia'
          ? 'trivia'
          : 'krillion';

  const isPlayingGame = screen === 'playing' && Boolean(session);

  return (
    <>
      <FullOceanBackdrop
        mode={oceanMode}
        depthMeters={oceanDepth}
        maxDepthMeters={session ? session.maxPoints * 10 : 7000}
        selectedBuddy={playerStats.selectedBuddy}
        lastTier={oceanLastTier}
        celebrateKey={oceanCelebrateKey}
      />

      <div className={`app-shell ${isPlayingGame ? 'is-ocean-stage' : ''}`}>
        <Header
          inGame={screen !== 'home'}
          sfxEnabled={sfxOn}
          onToggleSfx={handleToggleSfx}
          onGoHome={handleGoHome}
          onOpenStats={() => setShowStatsModal(true)}
          onOpenHelp={() => setShowHelpModal(true)}
        />

        {screen === 'home' && (
          <HomeView
            stats={catalogStats}
            loadingGame={loadingGame}
            errorMessage={errorMessage}
            onStartGame={(req) => void handleStartGame(req)}
          />
        )}

        {screen === 'playing' && session && session.mode === 'krillion' && (
          <KrillionGameView
            session={session}
            selectedBuddy={playerStats.selectedBuddy}
            onDiveProgress={handleDiveProgress}
            onFinish={handleFinishKrillion}
          />
        )}

        {screen === 'playing' && session && session.mode === 'trivia' && (
          <TriviaGameView
            session={session}
            selectedBuddy={playerStats.selectedBuddy}
            onCelebrate={handleTriviaCelebrate}
            onFinish={handleFinishTrivia}
          />
        )}

        {screen === 'results' && session && (
          <ResultsView
            session={session}
            krillionRecords={session.mode === 'krillion' ? krillionRecords : undefined}
            triviaRecords={session.mode === 'trivia' ? triviaRecords : undefined}
            onPlayAgain={handlePlayAgain}
            onGoHome={handleGoHome}
          />
        )}

        {showStatsModal && (
          <StatsModal
            stats={playerStats}
            onSelectBuddy={handleSelectBuddy}
            onClose={() => setShowStatsModal(false)}
          />
        )}

        {showHelpModal && <HowToPlayModal onClose={() => setShowHelpModal(false)} />}
      </div>
    </>
  );
}

export default App;
