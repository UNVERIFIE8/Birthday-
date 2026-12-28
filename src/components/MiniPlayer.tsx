import { formatTime } from '../utils/birthdayLogic';

interface MiniPlayerProps {
  visible: boolean;
  isPlaying: boolean;
  currentTime: number;
  duration: number;
  onTogglePlay: () => void;
}

export function MiniPlayer({
  visible,
  isPlaying,
  currentTime,
  duration,
  onTogglePlay,
}: MiniPlayerProps) {
  return (
    <div
      id="miniPlayer"
      className={`mini-player${visible ? ' visible' : ''}`}
      aria-label="মিনি অডিও প্লেয়ার"
      aria-hidden={!visible}
    >
      <button
        id="miniPlayBtn"
        className={`mini-play-btn${isPlaying ? ' playing' : ''}`}
        type="button"
        onClick={onTogglePlay}
        aria-label={isPlaying ? 'অডিও পজ করুন' : 'অডিও প্লে করুন'}
        aria-pressed={isPlaying}
        tabIndex={visible ? 0 : -1}
      >
        <svg
          className={`icon-play${isPlaying ? ' hidden' : ''}`}
          viewBox="0 0 24 24"
          fill="currentColor"
          aria-hidden="true"
        >
          <path d="M8 5.5v13l10.5-6.5L8 5.5z" />
        </svg>
        <svg
          className={`icon-pause${isPlaying ? '' : ' hidden'}`}
          viewBox="0 0 24 24"
          fill="currentColor"
          aria-hidden="true"
        >
          <rect x="6.5" y="5" width="4" height="14" rx="1.2" />
          <rect x="13.5" y="5" width="4" height="14" rx="1.2" />
        </svg>
      </button>
      <div className="mini-meta">
        <span className="mini-title">হামজার স্পেশাল অডিও</span>
        <span id="miniTime" className="mini-time font-en">
          {duration > 0 ? `${formatTime(currentTime)} / ${formatTime(duration)}` : formatTime(currentTime)}
        </span>
      </div>
      <span className={`mini-eq${isPlaying ? ' playing' : ''}`} id="miniBars" aria-hidden="true">
        <i />
        <i />
        <i />
      </span>
    </div>
  );
}
