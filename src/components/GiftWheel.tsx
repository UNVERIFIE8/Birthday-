import { useRef, useState } from 'react';
import { WHEEL_PRIZES, type WheelPrize } from '../data/birthdayData';
import { computeWheelNextRotation } from '../utils/birthdayLogic';

interface GiftWheelProps {
  onSpinStart: () => void;
  onSpinWin: (x: number, y: number) => void;
}

export function GiftWheel({ onSpinStart, onSpinWin }: GiftWheelProps) {
  const [rotation, setRotation] = useState(0);
  const [spinning, setSpinning] = useState(false);
  const [winner, setWinner] = useState<WheelPrize | null>(null);
  const discRef = useRef<HTMLDivElement | null>(null);

  const handleSpin = () => {
    if (spinning) return;
    setSpinning(true);
    setWinner(null);
    onSpinStart();

    const winIdx = Math.floor(Math.random() * WHEEL_PRIZES.length);
    const nextRotation = computeWheelNextRotation(rotation, winIdx, WHEEL_PRIZES.length, 5);
    setRotation(nextRotation);

    window.setTimeout(() => {
      setSpinning(false);
      setWinner(WHEEL_PRIZES[winIdx]);
      const rect = discRef.current?.getBoundingClientRect();
      const cx = rect ? rect.left + rect.width / 2 : window.innerWidth / 2;
      const cy = rect ? rect.top + rect.height / 2 : window.innerHeight / 2;
      onSpinWin(cx, cy);
    }, 4300);
  };

  return (
    <section id="wheelSection" className="section-wrap">
      <div className="sec-head reveal">
        <span className="sec-badge sb-violet">🎡 সারপ্রাইজ গিফট হুইল</span>
        <h2 className="sec-title">চাকা ঘোরাও, গিফট জিতো!</h2>
        <p className="sec-desc">একটা স্পিন দাও — যেটা পড়বে তার স্ক্রিনশট রেখে দিও প্রমাণ হিসেবে! 😄</p>
      </div>

      <div className="wheel-card reveal">
        <div className="wheel-container">
          <div className="wheel-pointer" aria-hidden="true">
            ▼
          </div>
          <div className="wheel-ring">
            <div
              className="wheel-disc"
              id="wheelDisc"
              ref={discRef}
              style={{ transform: `rotate(${rotation}deg)` }}
            >
              {WHEEL_PRIZES.map((p, i) => {
                const deg = i * 45 + 22.5 - 90;
                return (
                  <span
                    key={p.label}
                    className="wheel-label"
                    style={{ transform: `rotate(${deg}deg) translateY(-50%)` }}
                  >
                    {p.label}
                  </span>
                );
              })}
            </div>
            <button
              id="wheelCenterBtn"
              className="wheel-center-btn"
              type="button"
              onClick={handleSpin}
              disabled={spinning}
              aria-label="চাকা ঘোরান"
            >
              <span>ঘোরাও!</span>
            </button>
          </div>
        </div>

        <button
          id="spinWheelBtn"
          className="fun-pill-btn btn-violet btn-lg"
          type="button"
          onClick={handleSpin}
          disabled={spinning}
        >
          {spinning ? 'ঘুরছে... 🎡' : '🎲 স্পিন করো!'}
        </button>

        {winner && (
          <div id="wheelResult" className="wheel-result" aria-live="polite">
            <span className="res-emoji" id="wheelResEmoji">
              {winner.label.split(' ').pop()}
            </span>
            <h3 id="wheelResTitle">{winner.title}</h3>
            <p id="wheelResNote">{winner.note}</p>
          </div>
        )}
      </div>
    </section>
  );
}
