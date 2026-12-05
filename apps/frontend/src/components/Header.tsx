import { BarChart3, Disc3, HelpCircle, Home } from 'lucide-react';

interface HeaderProps {
  inGame: boolean;
  onGoHome: () => void;
  onOpenStats: () => void;
  onOpenHelp: () => void;
}

export function Header({ inGame, onGoHome, onOpenStats, onOpenHelp }: HeaderProps) {
  return (
    <header className="top-header">
      <button
        id="btn-brand-home"
        type="button"
        className="brand-btn"
        onClick={onGoHome}
        aria-label="Volver al inicio de MusicKrillion"
      >
        <span className="brand-mark">
          <Disc3 size={22} />
        </span>
        <span>
          <span className="brand-title">MusicKrillion</span>
          <span className="brand-sub">Inmersión Musical &amp; Trivia</span>
        </span>
      </button>

      <div className="header-actions">
        {inGame && (
          <button
            id="btn-header-home"
            type="button"
            className="icon-pill-btn"
            onClick={onGoHome}
          >
            <Home size={16} />
            <span>Inicio</span>
          </button>
        )}
        <button
          id="btn-open-help"
          type="button"
          className="icon-pill-btn"
          onClick={onOpenHelp}
        >
          <HelpCircle size={16} />
          <span>Cómo jugar</span>
        </button>
        <button
          id="btn-open-stats"
          type="button"
          className="icon-pill-btn"
          onClick={onOpenStats}
        >
          <BarChart3 size={16} />
          <span>Récords</span>
        </button>
      </div>
    </header>
  );
}
