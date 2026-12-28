import { useEffect, useRef, useState, type MouseEvent } from 'react';
import { DUA_TILE_COLORS, HAMJA_DUAS, HAMJA_QUOTES } from '../data/birthdayData';
import { findNextUnprayedDuaIndex, wrapIndex } from '../utils/birthdayLogic';

interface DuaCornerProps {
  ameenIds: Set<number>;
  onMarkAmeen: (id: number, x: number, y: number, completedAll: boolean) => void;
  onCelebrateDone: () => void;
}

export function DuaCorner({ ameenIds, onMarkAmeen, onCelebrateDone }: DuaCornerProps) {
  const [quoteIdx, setQuoteIdx] = useState(0);
  const [modalDuaIdx, setModalDuaIdx] = useState<number | null>(null);
  const quoteTimerRef = useRef<number | null>(null);

  useEffect(() => {
    quoteTimerRef.current = window.setInterval(() => {
      setQuoteIdx((prev) => wrapIndex(prev + 1, HAMJA_QUOTES.length));
    }, 6000);
    return () => {
      if (quoteTimerRef.current !== null) {
        window.clearInterval(quoteTimerRef.current);
      }
    };
  }, []);

  useEffect(() => {
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setModalDuaIdx(null);
      }
    };
    document.addEventListener('keydown', handleKey);
    return () => document.removeEventListener('keydown', handleKey);
  }, []);

  const stepQuote = (delta: number) => {
    if (quoteTimerRef.current !== null) {
      window.clearInterval(quoteTimerRef.current);
      quoteTimerRef.current = null;
    }
    setQuoteIdx((prev) => wrapIndex(prev + delta, HAMJA_QUOTES.length));
  };

  const total = HAMJA_DUAS.length;
  const count = ameenIds.size;
  const quote = HAMJA_QUOTES[quoteIdx];
  const activeDua = modalDuaIdx !== null ? HAMJA_DUAS[modalDuaIdx] : null;
  const activePrayed = activeDua ? ameenIds.has(activeDua.id) : false;

  const openNextUnprayed = () => {
    const nextIdx = findNextUnprayedDuaIndex(
      HAMJA_DUAS.map((d) => d.id),
      ameenIds
    );
    setModalDuaIdx(nextIdx);
  };

  const handleAmeenClick = (e: MouseEvent<HTMLButtonElement>) => {
    if (!activeDua) return;
    const r = e.currentTarget.getBoundingClientRect();
    const willCompleteAll = !ameenIds.has(activeDua.id) && ameenIds.size + 1 === total;
    onMarkAmeen(activeDua.id, r.left + r.width / 2, r.top, willCompleteAll);
  };

  return (
    <section id="duaSection" className="section-wrap">
      <div className="sec-head reveal">
        <span className="sec-badge sb-mint">🤲 দোয়া ও বরকতের কর্নার</span>
        <h2 className="sec-title">মজার সাথে আন্তরিক দোয়াও রইল</h2>
        <p className="sec-desc">সব আনন্দ-উল্লাসের মাঝে সবচেয়ে সুন্দর উপহার হলো ভালোবাসার দোয়া ✨</p>
      </div>

      {/* Featured Bright Mint-Gold Islamic Wish Card */}
      <article className="dua-hero-card reveal">
        <span className="dua-hero-tag">ইসলামী জন্মদিনের মূল দোয়া</span>
        <p className="dua-hero-ar arabic" lang="ar" dir="rtl">
          بَارَكَ اللَّهُ فِي عُمُرِكَ وَرَزَقَكَ الصِّحَّةَ وَالْعَافِيَةَ وَالْهِدَايَةَ
        </p>
        <p className="dua-hero-pron">
          বারাকাল্লাহু ফী উমুরিকা ওয়া রাযাকাকাস-সিহহাতা ওয়াল-আফিয়াতা ওয়াল-হিদায়াহ।
        </p>
        <p className="dua-hero-bn">
          “আল্লাহ তোমার হায়াতে বরকত দান করুন এবং তোমাকে সুস্বাস্থ্য, প্রশান্তি ও সঠিক হেদায়েত দান করুন —
          আমীন!”
        </p>

        <div className="mini-quote-box" id="quoteBox">
          <p className="mq-ar arabic" id="mqArabic" lang="ar" dir="rtl">
            {quote.arabic}
          </p>
          <p className="mq-text" id="mqText">
            {quote.text}
          </p>
          <div className="mq-nav">
            <button
              id="prevQuoteBtn"
              className="mq-btn"
              type="button"
              aria-label="আগের উদ্ধৃতি"
              onClick={() => stepQuote(-1)}
            >
              ←
            </button>
            <span className="mq-src" id="mqSource">
              — {quote.source}
            </span>
            <button
              id="nextQuoteBtn"
              className="mq-btn"
              type="button"
              aria-label="পরের উদ্ধৃতি"
              onClick={() => stepQuote(1)}
            >
              →
            </button>
          </div>
        </div>
      </article>

      {/* Colorful Progress Pill for 18 Du'as */}
      <div className="dua-progress-pill reveal">
        <div className="dp-left">
          <span className="dp-emoji" aria-hidden="true">
            ✨
          </span>
          <div>
            <strong id="duaProgressTitle">
              {count === total ? (
                <>
                  মাশাআল্লাহ! <span className="font-en">{total}</span>টি দোয়াই সম্পন্ন!
                </>
              ) : (
                <>
                  <span className="font-en">{count}</span>টি দোয়া পড়া হয়েছে
                </>
              )}
            </strong>
            <p id="duaProgressSub">
              {count === total ? (
                'আল্লাহ সবগুলো দোয়া কবুল করুন'
              ) : (
                <>
                  আরও <span className="font-en">{total - count}</span>টি গিফট কার্ড বাকি
                </>
              )}
            </p>
          </div>
        </div>
        <div className="dp-bar-wrap">
          <div className="dp-bar">
            <div
              className="dp-fill"
              id="duaBarFill"
              style={{ width: `${(count / total) * 100}%` }}
            />
          </div>
          <span className="dp-count font-en" id="duaBarText">
            {count}/{total}
          </span>
        </div>
        <button
          id="openNextDuaBtn"
          className="mini-pill-btn pill-mint"
          type="button"
          onClick={openNextUnprayed}
        >
          পরেরটি খোলো
        </button>
      </div>

      {/* 18 Colorful Candy-Pastel Du'a Gift Tiles */}
      <div className="duas-grid reveal" id="duasGrid">
        {HAMJA_DUAS.map((d, i) => {
          const prayed = ameenIds.has(d.id);
          const bg = DUA_TILE_COLORS[i % DUA_TILE_COLORS.length];
          return (
            <button
              key={d.id}
              type="button"
              className={`dua-tile${prayed ? ' prayed' : ''}`}
              style={{ ['--tile-bg' as string]: bg }}
              aria-label={`দোয়া ${d.id}: ${d.title} ${prayed ? '(আমীন বলা হয়েছে)' : ''}`}
              onClick={() => setModalDuaIdx(i)}
            >
              <span className="dt-num">{d.id}</span>
              <span className="dt-title">{d.title}</span>
              <span className="dt-status">{prayed ? 'আমীন ✓' : 'পড়ো ✨'}</span>
            </button>
          );
        })}
      </div>

      {/* Unlocked Banner */}
      {count === total && (
        <div id="allDoneBanner" className="all-done-card" aria-live="polite">
          <span className="done-emoji" aria-hidden="true">
            🌟🤲🎉
          </span>
          <h3>
            মাশাআল্লাহ! <span className="font-en">18</span>টি দোয়াই সম্পন্ন!
          </h3>
          <p>
            আল্লাহ তোমার প্রতিটি নেক আশা কবুল করুন এবং <span className="font-en">18</span> বছরের এই
            নতুন অধ্যায়কে আনন্দ ও বরকতে ভরিয়ে দিন। আমীন!
          </p>
          <button
            id="celebrateDoneBtn"
            className="fun-pill-btn btn-coral"
            type="button"
            onClick={onCelebrateDone}
          >
            🎊 সেলিব্রেট করো!
          </button>
        </div>
      )}

      {/* Du'a Detail Modal */}
      {activeDua && modalDuaIdx !== null && (
        <div
          id="duaModal"
          className="modal-backdrop"
          role="dialog"
          aria-modal="true"
          aria-labelledby="modalDuaTitle"
          onClick={(e) => {
            if (e.target === e.currentTarget) setModalDuaIdx(null);
          }}
        >
          <div className="modal-card">
            <button
              id="closeDuaModalBtn"
              className="modal-close"
              type="button"
              aria-label="বন্ধ করুন"
              onClick={() => setModalDuaIdx(null)}
            >
              ✕
            </button>
            <div className="modal-chips">
              <span className="mc-num" id="modalDuaNum">
                দোয়া <span className="font-en">{activeDua.id}</span>
              </span>
              <span className="mc-cat" id="modalDuaCat">
                {activeDua.category}
              </span>
            </div>
            <h3 id="modalDuaTitle" className="modal-title">
              {activeDua.title}
            </h3>
            <div className="modal-ar-box">
              <p id="modalDuaArabic" className="modal-ar arabic" lang="ar" dir="rtl">
                {activeDua.arabic}
              </p>
            </div>
            <p id="modalDuaPronounce" className="modal-pron">
              {activeDua.pronounce}
            </p>
            <p id="modalDuaMeaning" className="modal-mean">
              {activeDua.meaning}
            </p>
            <p id="modalDuaRef" className="modal-ref">
              উৎস: {activeDua.ref}
            </p>
            <div id="modalDuaNote" className="modal-note">
              {activeDua.note}
            </div>

            <div className="modal-actions">
              <button
                id="modalPrevBtn"
                className="modal-nav"
                type="button"
                onClick={() => setModalDuaIdx(wrapIndex(modalDuaIdx - 1, total))}
              >
                ← আগে
              </button>
              <button
                id="modalAmeenBtn"
                className={`ameen-btn${activePrayed ? ' prayed' : ''}`}
                type="button"
                onClick={handleAmeenClick}
              >
                <span id="modalAmeenText">
                  {activePrayed ? 'আমীন বলা হয়েছে ✓' : 'আমীন বলুন ✦'}
                </span>
              </button>
              <button
                id="modalNextBtn"
                className="modal-nav"
                type="button"
                onClick={() => setModalDuaIdx(wrapIndex(modalDuaIdx + 1, total))}
              >
                পরে →
              </button>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
