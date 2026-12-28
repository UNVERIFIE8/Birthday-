import type { MouseEvent } from 'react';

interface GiftOverlayProps {
  giftStep: 0 | 1 | 2;
  opened: boolean;
  onTapGift: (e: MouseEvent<HTMLButtonElement>) => void;
}

const BUNTING_COLORS = [
  '#FF6B6B',
  '#FFC93C',
  '#06B694',
  '#7C5CFF',
  '#38BDF8',
  '#FF9E44',
  '#EC4899',
];

export function GiftOverlay({ giftStep, opened, onTapGift }: GiftOverlayProps) {
  const giftBoxClass =
    giftStep === 1 ? 'gift-box untying' : giftStep === 2 ? 'gift-box opening' : 'gift-box';

  return (
    <section
      id="giftOverlay"
      className={`gift-overlay${opened ? ' opened' : ''}`}
      aria-label="গিফট বক্স খোলার সারপ্রাইজ"
      aria-hidden={opened}
    >
      <div className="gift-bg-sparkles" aria-hidden="true">
        <span>✦</span>
        <span>🎉</span>
        <span>★</span>
        <span>✨</span>
        <span>🎈</span>
        <span>✦</span>
        <span>🎊</span>
        <span>★</span>
      </div>

      <div className="gift-stage-card">
        <div className="bunting-mini" aria-hidden="true">
          {BUNTING_COLORS.map((color) => (
            <span key={color} style={{ ['--c' as string]: color }} />
          ))}
        </div>

        <span className="gift-date-tag">
          <span className="font-en">28</span> ডিসেম্বর <span className="font-en">2026</span> · লেভেল{' '}
          <span className="font-en">18</span> আনলকড!
        </span>

        <h1 className="gift-overlay-title">
          হেই <span className="rainbow-text">হামজা!</span> 🎉
          <br />
          তোমার জন্য একটা দারুণ সারপ্রাইজ!
        </h1>

        <p className="gift-overlay-sub" id="giftStepText">
          {giftStep === 0 ? (
            <>
              প্রথমে গিফট বক্সের ফিতাটা খুলে ফেলো (<span className="font-en">1/2</span>)
            </>
          ) : (
            <>
              ফিতা খোলা হয়ে গেছে! এবার ঢাকনাটা খোলো (<span className="font-en">2/2</span>)
            </>
          )}
        </p>

        <button
          id="giftBoxBtn"
          className="gift-box-btn"
          type="button"
          onClick={onTapGift}
          aria-label={giftStep === 0 ? 'ট্যাপ করে ফিতা খোলো' : 'ট্যাপ করে গিফট খোলো'}
          tabIndex={opened ? -1 : 0}
        >
          <div className="gift-glow" aria-hidden="true" />
          <div className={giftBoxClass} id="giftBox" aria-hidden="true">
            <div className="gift-lid">
              <div className="gift-bow">
                <span className="bow-loop left" />
                <span className="bow-loop right" />
                <span className="bow-knot" />
              </div>
              <div className="lid-band" />
            </div>

            <div className="gift-popup">
              <span className="popup-emoji">🎂</span>
              <span className="popup-num font-en">18!</span>
            </div>

            <div className="gift-body">
              <div className="body-band-v" />
              <div className="body-band-h" />
              <div className="gift-tag-sticker">FOR HAMJA</div>
            </div>
          </div>

          <span className="gift-tap-pill" id="giftTapPill">
            <span className="tap-bounce" aria-hidden="true">
              👇
            </span>
            <span id="giftTapLabel">
              {giftStep === 0 ? 'ট্যাপ করে ফিতা খোলো!' : 'ট্যাপ করে গিফট খোলো! 🎉'}
            </span>
          </span>
        </button>

        <div className="gift-step-dots" aria-hidden="true">
          <span className="step-dot active" />
          <span className={`step-dot${giftStep >= 1 ? ' active' : ''}`} />
        </div>
      </div>
    </section>
  );
}
