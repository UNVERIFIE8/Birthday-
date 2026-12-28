interface PartyFooterProps {
  onConfetti: () => void;
  onReplayGift: () => void;
}

export function PartyFooter({ onConfetti, onReplayGift }: PartyFooterProps) {
  return (
    <footer className="party-footer">
      <div className="footer-inner reveal">
        <div className="footer-emojis" aria-hidden="true">
          🎉 🎂 🎁 🎈 🤲
        </div>
        <h2 className="footer-title">
          হ্যাপি <span className="font-en">18</span>তম বার্থডে, হামজা!
        </h2>
        <p className="footer-sub">
          হাসি, আনন্দ, সফলতা আর আল্লাহর রহমতে ভরে থাকুক তোমার প্রতিটি দিন —{' '}
          <span className="font-en">28</span> ডিসেম্বর <span className="font-en">2026</span>
        </p>

        <div className="footer-btns">
          <button
            id="footerConfettiBtn"
            className="fun-pill-btn btn-sun"
            type="button"
            onClick={onConfetti}
          >
            🎊 কনফেটি ব্লাস্ট!
          </button>
          <button
            id="footerReplayBtn"
            className="fun-pill-btn btn-outline-light"
            type="button"
            onClick={onReplayGift}
          >
            🎁 গিফট আবার খোলো
          </button>
        </div>

        <p className="footer-credit">ভালোবাসা, মজা ও আন্তরিক দোয়া দিয়ে বানানো 💛</p>
      </div>
    </footer>
  );
}
