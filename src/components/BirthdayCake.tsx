import { useRef, useState, type MouseEvent } from 'react';

interface BirthdayCakeProps {
  onBurst: (x: number, y: number, count: number) => void;
  onAllBlown: () => void;
  onRelight: () => void;
}

const CANDLES = [
  { id: 0, label: 'প্রথম মোমবাতি নিভান', stickClass: 'candle-stick c-coral font-en', text: '1' },
  { id: 1, label: 'মাঝের মোমবাতি নিভান', stickClass: 'candle-stick c-mini', text: '' },
  { id: 2, label: 'দ্বিতীয় মোমবাতি নিভান', stickClass: 'candle-stick c-violet font-en', text: '8' },
] as const;

const SPRINKLES = [
  { x: '18%', y: '58%', sc: '#FFC93C', r: '20deg' },
  { x: '36%', y: '70%', sc: '#06B694', r: '-35deg' },
  { x: '54%', y: '60%', sc: '#7C5CFF', r: '50deg' },
  { x: '72%', y: '68%', sc: '#FF6B6B', r: '-18deg' },
  { x: '84%', y: '56%', sc: '#38BDF8', r: '35deg' },
];

export function BirthdayCake({ onBurst, onAllBlown, onRelight }: BirthdayCakeProps) {
  const [blown, setBlown] = useState<Set<number>>(() => new Set());
  const blownRef = useRef<Set<number>>(new Set());
  const allOut = blown.size === 3;

  const blowSingle = (idx: number, x?: number, y?: number) => {
    if (blownRef.current.has(idx)) return;
    const next = new Set(blownRef.current);
    next.add(idx);
    blownRef.current = next;
    setBlown(next);

    if (typeof x === 'number' && typeof y === 'number') {
      onBurst(x, y, 20);
    } else {
      const el = document.querySelector<HTMLElement>(`.candle-btn[data-candle="${idx}"]`);
      if (el) {
        const r = el.getBoundingClientRect();
        onBurst(r.left + r.width / 2, r.top, 20);
      }
    }
    if (next.size === 3) {
      onAllBlown();
    }
  };

  const handleCandleClick = (idx: number, e: MouseEvent<HTMLButtonElement>) => {
    const r = e.currentTarget.getBoundingClientRect();
    blowSingle(idx, r.left + r.width / 2, r.top);
  };

  const handleBlowAll = () => {
    [0, 1, 2].forEach((idx, order) => {
      window.setTimeout(() => blowSingle(idx), order * 160);
    });
  };

  const handleRelight = () => {
    blownRef.current = new Set();
    setBlown(new Set());
    onRelight();
  };

  return (
    <section id="cakeSection" className="section-wrap">
      <div className="sec-head reveal">
        <span className="sec-badge sb-coral">🎂 বার্থডে কেক টাইম</span>
        <h2 className="sec-title">মোমবাতি নিভাও আর উইশ করো!</h2>
        <p className="sec-desc">মোমবাতির আগুনে ট্যাপ করে অথবা নিচের বাটনে চেপে ফুঁ দিয়ে নিভিয়ে দাও!</p>
      </div>

      <div className="cake-card reveal">
        <div className="cake-stage" id="cakeStage">
          <div className="candles-row" aria-label="18 এর মোমবাতি">
            {CANDLES.map((c) => {
              const isOut = blown.has(c.id);
              return (
                <button
                  key={c.id}
                  type="button"
                  className={`candle-btn${isOut ? ' out' : ''}`}
                  data-candle={c.id}
                  aria-label={c.label}
                  aria-pressed={isOut}
                  onClick={(e) => handleCandleClick(c.id, e)}
                >
                  <span className="flame" aria-hidden="true" />
                  <span className="smoke" aria-hidden="true" />
                  <span className={c.stickClass}>{c.text}</span>
                </button>
              );
            })}
          </div>

          <div className="cake-body-wrap" id="cakeBody">
            <div className="cake-top-tier">
              <div className="frosting-drip drip-top" />
              <div className="sprinkles">
                {SPRINKLES.map((s, idx) => (
                  <i
                    key={idx}
                    style={{
                      ['--x' as string]: s.x,
                      ['--y' as string]: s.y,
                      ['--sc' as string]: s.sc,
                      ['--r' as string]: s.r,
                    }}
                  />
                ))}
              </div>
              <span className="cake-smile" aria-hidden="true">
                • ‿ •
              </span>
            </div>
            <div className="cake-bottom-tier">
              <div className="frosting-drip drip-bottom" />
              <span className="cake-label font-en">HAMJA · 18</span>
            </div>
            <div className="cake-plate" />
          </div>

          {allOut && (
            <div className="cake-wish-pop" id="cakeWishPop" role="status">
              <span>🎉 ইয়েই! মাশাআল্লাহ!</span>
              <p>আল্লাহ তোমার মনের সব নেক ও সুন্দর আশা পূরণ করুন, হামজা! আমীন! 🤲</p>
            </div>
          )}
        </div>

        <div className="cake-actions">
          {!allOut && (
            <button
              id="blowAllBtn"
              className="fun-pill-btn btn-coral"
              type="button"
              onClick={handleBlowAll}
            >
              💨 ফুঁ দিয়ে সব নিভাও!
            </button>
          )}
          {blown.size > 0 && (
            <button
              id="relightBtn"
              className="fun-pill-btn btn-soft"
              type="button"
              onClick={handleRelight}
            >
              🔥 আবার জ্বালাও
            </button>
          )}
        </div>
      </div>
    </section>
  );
}
