import { useCallback, useEffect, useRef, useState, type PointerEvent } from 'react';
import { SCRATCH_CARDS } from '../data/birthdayData';
import { computeScratchClearedPercent } from '../utils/birthdayLogic';

interface ScratchCardSectionProps {
  onRevealAll: (x: number, y: number) => void;
}

export function ScratchCardSection({ onRevealAll }: ScratchCardSectionProps) {
  const [activeIdx, setActiveIdx] = useState(0);
  const [percent, setPercent] = useState(0);
  const [done, setDone] = useState(false);

  const boxRef = useRef<HTMLDivElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const scratchingRef = useRef(false);
  const doneRef = useRef(false);

  const card = SCRATCH_CARDS[activeIdx];

  const paintCover = useCallback((idx: number) => {
    const cvs = canvasRef.current;
    const box = boxRef.current;
    if (!cvs || !box) return;
    const rect = box.getBoundingClientRect();
    const w = Math.max(260, Math.round(rect.width || 360));
    const h = Math.max(170, Math.round(rect.height || 196));
    cvs.width = w;
    cvs.height = h;
    const ctx = cvs.getContext('2d');
    if (!ctx) return;

    const grad = ctx.createLinearGradient(0, 0, w, h);
    if (idx === 0) {
      grad.addColorStop(0, '#FF9E44');
      grad.addColorStop(0.5, '#FFD447');
      grad.addColorStop(1, '#FF6B6B');
    } else if (idx === 1) {
      grad.addColorStop(0, '#7C5CFF');
      grad.addColorStop(0.5, '#C850C0');
      grad.addColorStop(1, '#38BDF8');
    } else {
      grad.addColorStop(0, '#06B694');
      grad.addColorStop(0.5, '#38BDF8');
      grad.addColorStop(1, '#7C5CFF');
    }

    ctx.globalCompositeOperation = 'source-over';
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, w, h);

    ctx.fillStyle = 'rgba(255,255,255,0.28)';
    for (let i = 0; i < 32; i++) {
      ctx.beginPath();
      ctx.arc(Math.random() * w, Math.random() * h, 2 + Math.random() * 4, 0, Math.PI * 2);
      ctx.fill();
    }

    ctx.fillStyle = '#FFFFFF';
    ctx.font = "bold 20px 'Hind Siliguri', sans-serif";
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('✨ এখানে আঙুল দিয়ে ঘষো! ✨', w / 2, h / 2);

    doneRef.current = false;
    setDone(false);
    setPercent(0);
  }, []);

  useEffect(() => {
    paintCover(activeIdx);
  }, [activeIdx, paintCover]);

  useEffect(() => {
    const handleResize = () => {
      if (!doneRef.current) {
        paintCover(activeIdx);
      }
    };
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, [activeIdx, paintCover]);

  const revealEverything = useCallback(() => {
    if (doneRef.current) return;
    doneRef.current = true;
    setDone(true);
    const rect = boxRef.current?.getBoundingClientRect();
    const cx = rect ? rect.left + rect.width / 2 : window.innerWidth / 2;
    const cy = rect ? rect.top + rect.height / 2 : window.innerHeight / 2;
    onRevealAll(cx, cy);
  }, [onRevealAll]);

  const scratchAt = (clientX: number, clientY: number) => {
    if (doneRef.current) return;
    const cvs = canvasRef.current;
    if (!cvs) return;
    const rect = cvs.getBoundingClientRect();
    const x = ((clientX - rect.left) / rect.width) * cvs.width;
    const y = ((clientY - rect.top) / rect.height) * cvs.height;
    const ctx = cvs.getContext('2d');
    if (!ctx) return;

    ctx.globalCompositeOperation = 'destination-out';
    ctx.beginPath();
    ctx.arc(x, y, 24, 0, Math.PI * 2);
    ctx.fill();

    const data = ctx.getImageData(0, 0, cvs.width, cvs.height).data;
    const pct = computeScratchClearedPercent(data, 64);
    setPercent(pct);
    if (pct >= 45 && !doneRef.current) {
      revealEverything();
    }
  };

  const handlePointerDown = (e: PointerEvent<HTMLCanvasElement>) => {
    scratchingRef.current = true;
    e.currentTarget.setPointerCapture(e.pointerId);
    scratchAt(e.clientX, e.clientY);
  };

  const handlePointerMove = (e: PointerEvent<HTMLCanvasElement>) => {
    if (scratchingRef.current) {
      scratchAt(e.clientX, e.clientY);
    }
  };

  const handlePointerEnd = () => {
    scratchingRef.current = false;
  };

  return (
    <section id="scratchSection" className="section-wrap">
      <div className="sec-head reveal">
        <span className="sec-badge sb-sun">🪙 স্ক্র্যাচ কার্ড সারপ্রাইজ</span>
        <h2 className="sec-title">আঙুল দিয়ে ঘষে দেখো!</h2>
        <p className="sec-desc">তিনটা আলাদা কার্ড — প্রতিটার নিচে একটা মজার ট্রিট/গিফট/দোয়া লুকিয়ে আছে</p>
      </div>

      <div className="scratch-tabs reveal" role="tablist" aria-label="স্ক্র্যাচ কার্ড নির্বাচন">
        {SCRATCH_CARDS.map((_, idx) => (
          <button
            key={idx}
            className={`sc-tab${activeIdx === idx ? ' active' : ''}`}
            type="button"
            role="tab"
            aria-selected={activeIdx === idx}
            onClick={() => setActiveIdx(idx)}
          >
            {idx === 0 ? '🎁' : idx === 1 ? '💬' : '🤲'} কার্ড{' '}
            <span className="font-en">{idx + 1}</span>
          </button>
        ))}
      </div>

      <div className="scratch-card-wrap reveal">
        <div className="scratch-box" id="scratchBox" ref={boxRef}>
          <div className="scratch-under" id="scratchUnder">
            <span className="sc-emoji" id="scEmoji">
              {card.emoji}
            </span>
            <h3 id="scTitle">{card.title}</h3>
            <p id="scNote">{card.note}</p>
          </div>
          <canvas
            id="scratchCanvas"
            ref={canvasRef}
            data-testid="scratch-canvas"
            className={`scratch-canvas${done ? ' done' : ''}`}
            aria-label="ঘষে সারপ্রাইজ দেখার ক্যানভাস"
            onPointerDown={handlePointerDown}
            onPointerMove={handlePointerMove}
            onPointerUp={handlePointerEnd}
            onPointerCancel={handlePointerEnd}
          />
        </div>

        <div className="scratch-footer">
          <span className="sc-pct" id="scPct" role="status" aria-live="polite">
            {done ? 'সারপ্রাইজ আনলকড! 🎉' : `ঘষা হয়েছে: ${percent}%`}
          </span>
          <button
            id="scRevealAllBtn"
            className="mini-pill-btn"
            type="button"
            onClick={revealEverything}
          >
            একবারে খোলো ✨
          </button>
          <button
            id="scResetBtn"
            className="mini-pill-btn"
            type="button"
            onClick={() => paintCover(activeIdx)}
          >
            আবার ঢাকো ↺
          </button>
        </div>
      </div>
    </section>
  );
}
