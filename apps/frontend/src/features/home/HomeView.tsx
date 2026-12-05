import { useEffect, useState } from 'react';
import {
  Calendar,
  Clock,
  Headphones,
  Loader2,
  Play,
  Sparkles,
  Volume2,
  Waves,
} from 'lucide-react';
import {
  DECADE_LABELS,
  GENRE_LABELS,
  type ArtistPool,
  type CatalogStatsResponse,
  type DecadeFilter,
  type GameMode,
  type GenreId,
  type StartGameRequest,
  type TimerPreset,
  type TriviaInputStyle,
} from '@musickrillion/shared';
import { fetchFilterCount } from '../../services/apiClient';
import { PixelOceanStage } from '../../components/PixelOceanStage';

interface HomeViewProps {
  stats: CatalogStatsResponse | null;
  loadingGame: boolean;
  errorMessage: string | null;
  onStartGame: (req: StartGameRequest) => void;
}

export function HomeView({
  stats,
  loadingGame,
  errorMessage,
  onStartGame,
}: HomeViewProps) {
  const [mode, setMode] = useState<GameMode>('krillion');
  const [pool, setPool] = useState<ArtistPool>('ambos');
  const [genre, setGenre] = useState<GenreId>('all');
  const [decade, setDecade] = useState<DecadeFilter>('all');
  const [timerPreset, setTimerPreset] = useState<TimerPreset>('normal');
  const [triviaInputStyle, setTriviaInputStyle] = useState<TriviaInputStyle>('multiple_choice');
  const [audioOnly, setAudioOnly] = useState(false);

  const [previewCount, setPreviewCount] = useState<{
    matchedArtistsCount: number;
    audioReadyTracksCount: number;
    playable: boolean;
  } | null>(null);

  useEffect(() => {
    let cancelled = false;
    fetchFilterCount({ pool, decade, genre })
      .then((res) => {
        if (!cancelled) setPreviewCount(res);
      })
      .catch(() => {
        if (!cancelled) setPreviewCount(null);
      });
    return () => {
      cancelled = true;
    };
  }, [pool, decade, genre]);

  const handleLaunchCustom = () => {
    onStartGame({
      mode,
      filters: { pool, decade, genre },
      isDaily: false,
      timerPreset,
      triviaInputStyle,
      audioOnly: mode === 'trivia' ? audioOnly : false,
      roundsCount: 7,
    });
  };

  const handleLaunchDaily = (dailyMode: GameMode) => {
    onStartGame({
      mode: dailyMode,
      filters: { pool, decade: 'all', genre: 'all' },
      isDaily: true,
      timerPreset,
      triviaInputStyle,
      audioOnly: false,
      roundsCount: 7,
    });
  };

  const genreOptions = Object.keys(GENRE_LABELS) as GenreId[];
  const decadeOptions = Object.keys(DECADE_LABELS) as DecadeFilter[];

  return (
    <main>
      <PixelOceanStage depthMeters={0} variant="banner" />

      <section className="home-hero">
        <h1>¿Qué tan profundo llega tu oído musical?</h1>
        <p>
          Un juego hecho para la reta en familia: desde Pedro Infante, Luis Miguel y Queen hasta
          Kendrick Lamar, Bad Bunny y Peso Pluma. Elige tu modo, filtra por catálogo, género o
          década y pon a prueba tu memoria.
        </p>
      </section>

      <section className="daily-banner" aria-label="Reto Diario">
        <div className="daily-banner-text">
          <span className="daily-kicker">
            <Calendar size={14} />
            Reto Diario · Mismas 7 preguntas hoy
          </span>
          <h2>Compara tu puntaje del día con tu familia</h2>
          <p>
            Juega el reto diario con el catálogo seleccionado (
            <strong>
              {pool === 'papas' ? 'Solo Papás' : pool === 'leo' ? 'Solo Leo' : 'Mixto Familiar'}
            </strong>
            ) y comparte tu resultado sin spoilers por WhatsApp.
          </p>
        </div>

        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
          <button
            id="btn-daily-krillion"
            type="button"
            className="btn btn-amber"
            disabled={loadingGame}
            onClick={() => handleLaunchDaily('krillion')}
          >
            <Sparkles size={17} />
            <span>Diario Krillion</span>
          </button>
          <button
            id="btn-daily-trivia"
            type="button"
            className="btn btn-secondary"
            disabled={loadingGame}
            onClick={() => handleLaunchDaily('trivia')}
          >
            <Headphones size={17} />
            <span>Diario Trivia</span>
          </button>
        </div>
      </section>

      <section aria-label="Selector de modo de juego" className="mode-grid">
        <button
          id="btn-mode-krillion"
          type="button"
          className={`mode-card ${mode === 'krillion' ? 'is-selected' : ''}`}
          onClick={() => setMode('krillion')}
        >
          <div className="mode-card-head">
            <span className="mode-icon">
              <Waves size={22} />
            </span>
            <span className="mode-tag">RESPUESTA RARA</span>
          </div>
          <h3>Krillion Musical</h3>
          <p>
            7 preguntas abiertas sin opciones. Mientras menos obvia sea tu respuesta correcta, más
            puntos ganas y más profundo buceas (hasta 7,000 m).
          </p>
        </button>

        <button
          id="btn-mode-trivia"
          type="button"
          className={`mode-card ${mode === 'trivia' ? 'is-selected' : ''}`}
          onClick={() => setMode('trivia')}
        >
          <div className="mode-card-head">
            <span className="mode-icon is-amber">
              <Headphones size={22} />
            </span>
            <span className="mode-tag">AUDIO 3s · 5s · 10s</span>
          </div>
          <h3>Trivia Musical</h3>
          <p>
            Una sola respuesta correcta: adivina canciones escuchando fragmentos reales de 3s, 5s o
            10s, álbumes, años de lanzamiento y portadas borrosas.
          </p>
        </button>
      </section>

      <section className="panel config-section" aria-label="Configuración de partida">
        <div className="field-group">
          <span className="field-label">1. ¿Con qué repertorio jugamos?</span>
          <div className="segment-row">
            <button
              id="btn-pool-papas"
              type="button"
              className={`segment-btn ${pool === 'papas' ? 'is-active' : ''}`}
              onClick={() => setPool('papas')}
            >
              <span>Solo Papás</span>
              <small>{stats ? `${stats.byPool.papas} artistas` : 'Clásicos & más'}</small>
            </button>
            <button
              id="btn-pool-leo"
              type="button"
              className={`segment-btn ${pool === 'leo' ? 'is-active' : ''}`}
              onClick={() => setPool('leo')}
            >
              <span>Solo Leo</span>
              <small>{stats ? `${stats.byPool.leo} artistas` : 'Moderno & rap'}</small>
            </button>
            <button
              id="btn-pool-ambos"
              type="button"
              className={`segment-btn ${pool === 'ambos' ? 'is-active' : ''}`}
              onClick={() => setPool('ambos')}
            >
              <span>Mixto Familiar</span>
              <small>
                {stats
                  ? `${stats.byPool.ambos} artistas · ${stats.crossoverCount} en común`
                  : 'Ambos listados'}
              </small>
            </button>
          </div>
        </div>

        <div className="two-col-grid">
          <div className="field-group">
            <label htmlFor="select-genre" className="field-label">
              2. Filtrar por género
            </label>
            <select
              id="select-genre"
              className="select-input"
              value={genre}
              onChange={(e) => setGenre(e.target.value as GenreId)}
            >
              {genreOptions.map((g) => (
                <option key={g} value={g}>
                  {GENRE_LABELS[g]}
                </option>
              ))}
            </select>
          </div>

          <div className="field-group">
            <label htmlFor="select-decade" className="field-label">
              3. Filtrar por década
            </label>
            <select
              id="select-decade"
              className="select-input"
              value={decade}
              onChange={(e) => setDecade(e.target.value as DecadeFilter)}
            >
              {decadeOptions.map((d) => (
                <option key={d} value={d}>
                  {DECADE_LABELS[d]}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="two-col-grid">
          <div className="field-group">
            <span className="field-label">Ritmo del temporizador</span>
            <div className="toggle-chip-row">
              {(
                [
                  { id: 'normal', label: 'Normal (25s)' },
                  { id: 'relaxed', label: 'Relajado (45s)' },
                  { id: 'unlimited', label: 'Sin tiempo' },
                ] as const
              ).map((opt) => (
                <button
                  key={opt.id}
                  id={`btn-timer-${opt.id}`}
                  type="button"
                  className={`chip-btn ${timerPreset === opt.id ? 'is-active' : ''}`}
                  onClick={() => setTimerPreset(opt.id)}
                >
                  <Clock size={14} />
                  <span>{opt.label}</span>
                </button>
              ))}
            </div>
          </div>

          {mode === 'trivia' && (
            <div className="field-group">
              <span className="field-label">Opciones de Trivia</span>
              <div className="toggle-chip-row">
                <button
                  id="btn-trivia-mc"
                  type="button"
                  className={`chip-btn ${triviaInputStyle === 'multiple_choice' ? 'is-active' : ''}`}
                  onClick={() => setTriviaInputStyle('multiple_choice')}
                >
                  <span>4 opciones múltiples</span>
                </button>
                <button
                  id="btn-trivia-expert"
                  type="button"
                  className={`chip-btn ${triviaInputStyle === 'expert' ? 'is-active' : ''}`}
                  onClick={() => setTriviaInputStyle('expert')}
                >
                  <span>Modo Experto (escribir)</span>
                </button>
                <button
                  id="btn-trivia-audio-only"
                  type="button"
                  className={`chip-btn ${audioOnly ? 'is-active' : ''}`}
                  onClick={() => setAudioOnly((v) => !v)}
                >
                  <Volume2 size={14} />
                  <span>Solo clips de audio</span>
                </button>
              </div>
            </div>
          )}
        </div>

        {errorMessage && (
          <p className="audio-error-msg" role="alert">
            {errorMessage}
          </p>
        )}

        <div className="launch-bar">
          <div
            className={`catalog-readout ${previewCount && !previewCount.playable ? 'is-warning' : ''}`}
          >
            <strong>
              {previewCount
                ? `${previewCount.matchedArtistsCount} artistas disponibles`
                : stats
                  ? `${stats.totalArtists} artistas · ${stats.totalTracks.toLocaleString('es-MX')} canciones`
                  : 'Cargando catálogo...'}
            </strong>
            <span>
              {previewCount && !previewCount.playable
                ? 'Necesitas al menos 4 artistas para esta combinación. Amplía el filtro.'
                : previewCount
                  ? `${previewCount.audioReadyTracksCount.toLocaleString('es-MX')} canciones listas con preview de audio`
                  : 'Listo para jugar al instante'}
            </span>
          </div>

          <button
            id="btn-start-game"
            type="button"
            className="btn btn-primary btn-lg"
            disabled={loadingGame || (previewCount !== null && !previewCount.playable)}
            onClick={handleLaunchCustom}
          >
            {loadingGame ? <Loader2 size={20} className="spin" /> : <Play size={20} />}
            <span>
              {mode === 'krillion' ? 'Empezar Krillion Musical' : 'Empezar Trivia Musical'}
            </span>
          </button>
        </div>
      </section>
    </main>
  );
}
