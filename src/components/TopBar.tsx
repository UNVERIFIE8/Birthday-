interface TopBarProps {
  scrolled: boolean;
  popCount: number;
  sfxEnabled: boolean;
  onSpawnBalloons: () => void;
  onToggleSfx: () => void;
  onReplayGift: () => void;
}

export function TopBar({
  scrolled,
  popCount,
  sfxEnabled,
  onSpawnBalloons,
  onToggleSfx,
  onReplayGift,
}: TopBarProps) {
  return (
    <header className={`top-bar${scrolled ? ' scrolled' : ''}`} id="topBar">
      <a href="#hero" className="brand-pill">
        <span className="brand-emoji" aria-hidden="true">
          🎁
        </span>
        <span className="brand-text">
          হামজা <span className="badge-18 font-en">18</span>
        </span>
      </a>

      <div className="top-right">
        <button
          id="balloonCounterPill"
          className="score-pill"
          type="button"
          onClick={onSpawnBalloons}
          title="আরও বেলুন ছাড়ো!"
          aria-label={`পপ করা বেলুন সংখ্যা ${popCount}, আরও বেলুন ছাড়ুন`}
        >
          <span aria-hidden="true">🎈</span>
          <span id="popCountText" className="font-en">
            {popCount}
          </span>
        </button>

        <button
          id="sfxToggleBtn"
          className="round-icon-btn"
          type="button"
          onClick={onToggleSfx}
          title="সাউন্ড ইফেক্ট অন/অফ"
          aria-label={sfxEnabled ? 'পপ সাউন্ড বন্ধ করুন' : 'পপ সাউন্ড চালু করুন'}
          aria-pressed={sfxEnabled}
        >
          <span id="sfxIcon" aria-hidden="true">
            {sfxEnabled ? '🔊' : '🔇'}
          </span>
        </button>

        <button
          id="replayGiftBtn"
          className="round-icon-btn"
          type="button"
          onClick={onReplayGift}
          title="গিফট বক্স আবার খোলো"
          aria-label="গিফট বক্স আবার খুলুন"
        >
          <span aria-hidden="true">🎁</span>
        </button>
      </div>
    </header>
  );
}
