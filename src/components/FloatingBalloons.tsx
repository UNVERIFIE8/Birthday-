import { useState, type AnimationEvent, type MouseEvent } from 'react';

export interface ActiveBalloon {
  id: number;
  color: string;
  durationSec: number;
  leftPct: number;
  delaySec: number;
  popped: boolean;
}

interface PopWord {
  id: number;
  x: number;
  y: number;
  color: string;
  text: string;
}

interface FloatingBalloonsProps {
  balloons: ActiveBalloon[];
  onPopBalloon: (id: number, x: number, y: number, color: string) => string;
  onRemoveBalloon: (id: number) => void;
}

export function FloatingBalloons({
  balloons,
  onPopBalloon,
  onRemoveBalloon,
}: FloatingBalloonsProps) {
  const [popWords, setPopWords] = useState<PopWord[]>([]);

  const handleClick = (b: ActiveBalloon, e: MouseEvent<HTMLButtonElement>) => {
    e.stopPropagation();
    if (b.popped) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const cx = rect.left + rect.width / 2;
    const cy = rect.top + rect.height / 2;
    const text = onPopBalloon(b.id, cx, cy, b.color);

    const wordId = Date.now() + Math.random();
    setPopWords((prev) => [...prev, { id: wordId, x: cx, y: cy, color: b.color, text }]);
    window.setTimeout(() => {
      setPopWords((prev) => prev.filter((w) => w.id !== wordId));
    }, 1200);
  };

  const handleAnimationEnd = (id: number, e: AnimationEvent<HTMLButtonElement>) => {
    if (e.animationName === 'balloonRise') {
      onRemoveBalloon(id);
    }
  };

  return (
    <>
      <div
        id="floatingBalloons"
        className="floating-balloons"
        aria-label="বেলুন পপ করার মজার অংশ"
      >
        {balloons.map((b) => (
          <button
            key={b.id}
            type="button"
            className={`balloon${b.popped ? ' popped' : ''}`}
            style={{
              ['--bc' as string]: b.color,
              ['--dur' as string]: `${b.durationSec}s`,
              left: `${b.leftPct}%`,
              animationDelay: `${b.delaySec}s`,
            }}
            aria-label="বেলুন ফাটান"
            onClick={(e) => handleClick(b, e)}
            onAnimationEnd={(e) => handleAnimationEnd(b.id, e)}
          />
        ))}
      </div>

      {popWords.map((w) => (
        <span
          key={w.id}
          className="pop-word"
          style={{
            left: `${w.x}px`,
            top: `${w.y}px`,
            ['--pc' as string]: w.color,
          }}
        >
          {w.text}
        </span>
      ))}
    </>
  );
}
