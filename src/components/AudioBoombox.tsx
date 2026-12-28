import type { ChangeEvent, RefObject } from 'react';
import { MEDIA_ASSETS } from '../data/birthdayData';
import { formatTime } from '../utils/birthdayLogic';

interface AudioBoomboxProps {
  cardRef: RefObject<HTMLDivElement | null>;
  isPlaying: boolean;
  currentTime: number;
  duration: number;
  onTogglePlay: () => void;
  onRewind: () => void;
  onRestart: () => void;
  onSeek: (time: number) => void;
}

const EQ_BARS = Array.from({ length: 16 }, (_, i) => i);

export function AudioBoombox({
  cardRef,
  isPlaying,
  currentTime,
  duration,
  onTogglePlay,
  onRewind,
  onRestart,
  onSeek,
}: AudioBoomboxProps) {
  const pct = duration > 0 ? Math.min(100, (currentTime / duration) * 100) : 0;

  const handleSeekChange = (e: ChangeEvent<HTMLInputElement>) => {
    if (duration > 0) {
      onSeek(Number(e.target.value));
    }
  };

  return (
    <div className="boombox-card reveal" id="audioCard" ref={cardRef}>
      <div className="boombox-top">
        <span className="bb-badge">🎧 তোমার জন্য স্পেশাল অডিও</span>
        <span className={`bb-status${isPlaying ? ' live' : ''}`} id="audioStatusChip">
          {isPlaying ? 'বাজছে 🎶' : 'ট্যাপ করে চালাও!'}
        </span>
      </div>

      <div className="boombox-body">
        <div className={`vinyl-wrap${isPlaying ? ' spinning' : ''}`} id="vinylDisc" aria-hidden="true">
          <div className="vinyl-grooves" />
          <div className="vinyl-label">
            <img className="vinyl-photo" src={MEDIA_ASSETS.photo1} alt="হামজা" />
          </div>
          <div className="vinyl-hole" />
        </div>

        <div className="bb-info">
          <h2 className="bb-title">হামজার জন্য স্পেশাল অডিও বার্তা</h2>
          <p className="bb-subtitle">নিচের প্লে বাটনে ট্যাপ করলেই অডিওটা বাজবে!</p>

          <div className={`eq-bars${isPlaying ? ' playing' : ''}`} id="waveform" aria-hidden="true">
            {EQ_BARS.map((idx) => (
              <span key={idx} />
            ))}
          </div>

          <div className="bb-controls">
            <button
              id="audioRewindBtn"
              className="bb-side-btn"
              type="button"
              onClick={onRewind}
              title="10 সেকেন্ড পেছনে"
              aria-label="10 সেকেন্ড পেছনে"
            >
              ⏪
            </button>
            <button
              id="mainPlayBtn"
              className={`bb-play-btn${isPlaying ? ' playing' : ''}`}
              type="button"
              onClick={onTogglePlay}
              aria-label={isPlaying ? 'অডিও পজ করুন' : 'অডিও প্লে করুন'}
              aria-pressed={isPlaying}
            >
              <span className="play-ring" aria-hidden="true" />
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
            <button
              id="audioRestartBtn"
              className="bb-side-btn"
              type="button"
              onClick={onRestart}
              title="শুরু থেকে"
              aria-label="শুরু থেকে চালান"
            >
              ⏮
            </button>
          </div>
        </div>
      </div>

      <div className="bb-progress">
        <span id="audioCurrentTime" className="bb-time font-en">
          {formatTime(currentTime)}
        </span>
        <input
          id="audioSeekBar"
          className="bb-seek"
          type="range"
          min={0}
          max={duration > 0 ? duration : 100}
          value={currentTime}
          step={0.1}
          onChange={handleSeekChange}
          aria-label="অডিও পজিশন"
          style={{
            background: `linear-gradient(90deg, #FFE66D ${pct}%, rgba(255,255,255,0.22) ${pct}%)`,
          }}
        />
        <span id="audioDuration" className="bb-time font-en">
          {formatTime(duration)}
        </span>
      </div>
    </div>
  );
}
