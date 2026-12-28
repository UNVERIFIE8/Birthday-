import { useCallback, useEffect, useMemo, useRef, useState, type MouseEvent } from 'react';
import { AudioBoombox } from './components/AudioBoombox';
import { BirthdayCake } from './components/BirthdayCake';
import { BrotherLetter } from './components/BrotherLetter';
import { DuaCorner } from './components/DuaCorner';
import { FloatingBalloons, type ActiveBalloon } from './components/FloatingBalloons';
import { FunQuizSection } from './components/FunQuizSection';
import { GiftOverlay } from './components/GiftOverlay';
import { GiftWheel } from './components/GiftWheel';
import { MiniPlayer } from './components/MiniPlayer';
import { PartyFooter } from './components/PartyFooter';
import { PolaroidWall } from './components/PolaroidWall';
import { ScratchCardSection } from './components/ScratchCardSection';
import { TopBar } from './components/TopBar';
import {
  BALLOON_COMPLIMENTS,
  CONFETTI_COLORS,
  HAMJA_DUAS,
  MEDIA_ASSETS,
  STORAGE_KEYS,
} from './data/birthdayData';
import {
  calculateDaysBetweenUtc,
  parseSavedCount,
  parseSavedIdList,
} from './utils/birthdayLogic';
import { ConfettiController, sfx } from './utils/sfxAndConfetti';

const HERO_BUNTING = [
  { color: '#FF6B6B', delay: '0s' },
  { color: '#FFC93C', delay: '.1s' },
  { color: '#06B694', delay: '.2s' },
  { color: '#7C5CFF', delay: '.3s' },
  { color: '#38BDF8', delay: '.4s' },
  { color: '#FF9E44', delay: '.5s' },
  { color: '#EC4899', delay: '.6s' },
  { color: '#10B981', delay: '.7s' },
  { color: '#F59E0B', delay: '.8s' },
  { color: '#6366F1', delay: '.9s' },
  { color: '#FB7185', delay: '1s' },
];

function readInitialAutostart(): boolean {
  if (typeof window === 'undefined') return false;
  return new URLSearchParams(window.location.search).get('autostart') === '1';
}

function readInitialAmeenIds(): Set<number> {
  if (typeof window === 'undefined') return new Set();
  try {
    return new Set(parseSavedIdList(window.localStorage.getItem(STORAGE_KEYS.ameen)));
  } catch {
    return new Set();
  }
}

function readInitialPopCount(): number {
  if (typeof window === 'undefined') return 0;
  try {
    return parseSavedCount(window.localStorage.getItem(STORAGE_KEYS.pops));
  } catch {
    return 0;
  }
}

export default function App() {
  const autostart = useMemo(() => readInitialAutostart(), []);
  const [giftStep, setGiftStep] = useState<0 | 1 | 2>(autostart ? 2 : 0);
  const [opened, setOpened] = useState<boolean>(autostart);
  const [ameenIds, setAmeenIds] = useState<Set<number>>(readInitialAmeenIds);
  const [popCount, setPopCount] = useState<number>(readInitialPopCount);
  const [sfxEnabled, setSfxEnabled] = useState<boolean>(true);
  const [scrolled, setScrolled] = useState<boolean>(false);
  const [miniVisible, setMiniVisible] = useState<boolean>(false);
  const [balloons, setBalloons] = useState<ActiveBalloon[]>([]);
  const [lightboxPhoto, setLightboxPhoto] = useState<{
    src: string;
    alt: string;
    caption: string;
  } | null>(null);

  // Audio player state
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);

  // Toast state
  const [toastMsg, setToastMsg] = useState('');
  const [toastVisible, setToastVisible] = useState(false);
  const toastTimerRef = useRef<number | null>(null);

  const confettiCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const confettiRef = useRef<ConfettiController>(new ConfettiController());
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const audioCardRef = useRef<HTMLDivElement | null>(null);
  const balloonSeqRef = useRef(0);

  const milestoneDays = useMemo(() => calculateDaysBetweenUtc(2008, 11, 28, 2026, 11, 28), []);

  const isAudioPaused = useCallback(() => {
    return audioRef.current ? audioRef.current.paused : true;
  }, []);

  const showToast = useCallback((msg: string) => {
    setToastMsg(msg);
    setToastVisible(true);
    if (toastTimerRef.current !== null) {
      window.clearTimeout(toastTimerRef.current);
    }
    toastTimerRef.current = window.setTimeout(() => {
      setToastVisible(false);
    }, 2600);
  }, []);

  const spawnBalloons = useCallback((count = 5) => {
    if (
      typeof window !== 'undefined' &&
      window.matchMedia?.('(prefers-reduced-motion: reduce)').matches
    ) {
      return;
    }
    const created: ActiveBalloon[] = [];
    for (let i = 0; i < count; i++) {
      balloonSeqRef.current += 1;
      created.push({
        id: balloonSeqRef.current,
        color: CONFETTI_COLORS[Math.floor(Math.random() * CONFETTI_COLORS.length)],
        durationSec: 11 + Math.random() * 8,
        leftPct: 6 + Math.random() * 84,
        delaySec: i * 0.45,
        popped: false,
      });
    }
    setBalloons((prev) => [...prev, ...created]);
  }, []);

  const handlePopBalloon = useCallback(
    (id: number, x: number, y: number): string => {
      setBalloons((prev) => prev.map((b) => (b.id === id ? { ...b, popped: true } : b)));
      window.setTimeout(() => {
        setBalloons((prev) => prev.filter((b) => b.id !== id));
      }, 220);

      sfx.playPop(isAudioPaused());
      confettiRef.current.fire(x, y, 24);

      setPopCount((prev) => {
        const next = prev + 1;
        try {
          window.localStorage.setItem(STORAGE_KEYS.pops, JSON.stringify(next));
        } catch {}
        return next;
      });

      return BALLOON_COMPLIMENTS[Math.floor(Math.random() * BALLOON_COMPLIMENTS.length)];
    },
    [isAudioPaused]
  );

  const handleRemoveBalloon = useCallback((id: number) => {
    setBalloons((prev) => prev.filter((b) => b.id !== id));
  }, []);

  // Attach confetti canvas once
  useEffect(() => {
    const controller = confettiRef.current;
    controller.attach(confettiCanvasRef.current);
    const onResize = () => controller.resize();
    window.addEventListener('resize', onResize);
    return () => {
      window.removeEventListener('resize', onResize);
      controller.detach();
    };
  }, []);

  // Cleanup toast timer
  useEffect(() => {
    return () => {
      if (toastTimerRef.current !== null) {
        window.clearTimeout(toastTimerRef.current);
      }
    };
  }, []);

  // Sync body scroll lock
  useEffect(() => {
    document.body.classList.toggle('locked', !opened);
    return () => document.body.classList.remove('locked');
  }, [opened]);

  // Sync SFX setting
  useEffect(() => {
    sfx.enabled = sfxEnabled;
  }, [sfxEnabled]);

  // Scroll listener for TopBar & MiniPlayer
  useEffect(() => {
    const onScroll = () => {
      setScrolled(window.scrollY > 18);
      if (opened && audioCardRef.current) {
        const rect = audioCardRef.current.getBoundingClientRect();
        setMiniVisible(rect.bottom < 70);
      } else {
        setMiniVisible(false);
      }
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
    return () => window.removeEventListener('scroll', onScroll);
  }, [opened]);

  // IntersectionObserver for .reveal animations
  useEffect(() => {
    if (!opened) return;
    const els = Array.from(document.querySelectorAll<HTMLElement>('.reveal'));
    if (!('IntersectionObserver' in window)) {
      els.forEach((el) => el.classList.add('in-view'));
      return;
    }
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('in-view');
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.05 }
    );
    els.forEach((el) => observer.observe(el));
    return () => observer.disconnect();
  }, [opened]);

  // Escape key closes lightbox
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setLightboxPhoto(null);
      }
    };
    document.addEventListener('keydown', onKeyDown);
    return () => document.removeEventListener('keydown', onKeyDown);
  }, []);

  // Gift overlay tap
  const handleTapGift = (e: MouseEvent<HTMLButtonElement>) => {
    const r = e.currentTarget.getBoundingClientRect();
    if (giftStep === 0) {
      setGiftStep(1);
      confettiRef.current.fire(r.left + r.width / 2, r.top + r.height / 2, 30);
      sfx.playPop(isAudioPaused());
      return;
    }
    if (giftStep === 1) {
      setGiftStep(2);
      confettiRef.current.fire(r.left + r.width / 2, r.top + 60, 85);
      sfx.playSparkle(isAudioPaused());
      window.setTimeout(() => {
        setOpened(true);
        window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
        confettiRef.current.megaCannon();
        spawnBalloons(6);
      }, 820);
    }
  };

  const handleReplayGift = () => {
    setGiftStep(0);
    setOpened(false);
    setMiniVisible(false);
    window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
  };

  // Audio handlers
  const handleTogglePlay = useCallback(() => {
    const el = audioRef.current;
    if (!el) return;
    if (el.paused) {
      const p = el.play();
      if (p && typeof p.catch === 'function') {
        p.catch(() => showToast('আরেকবার ট্যাপ করে প্লে করো!'));
      }
    } else {
      el.pause();
    }
  }, [showToast]);

  const handleRewind = useCallback(() => {
    const el = audioRef.current;
    if (el && Number.isFinite(el.duration) && el.duration > 0) {
      el.currentTime = Math.max(0, el.currentTime - 10);
    }
  }, []);

  const handleRestartAudio = useCallback(() => {
    const el = audioRef.current;
    if (!el) return;
    el.currentTime = 0;
    if (el.paused) {
      handleTogglePlay();
    }
  }, [handleTogglePlay]);

  const handleSeek = useCallback((time: number) => {
    const el = audioRef.current;
    if (el && Number.isFinite(el.duration) && el.duration > 0) {
      el.currentTime = time;
    }
  }, []);

  const handleMarkAmeen = useCallback(
    (id: number, x: number, y: number, completedAll: boolean) => {
      if (!ameenIds.has(id)) {
        const next = new Set(ameenIds);
        next.add(id);
        setAmeenIds(next);
        try {
          window.localStorage.setItem(STORAGE_KEYS.ameen, JSON.stringify(Array.from(next)));
        } catch {}
        confettiRef.current.fire(x, y, 30);
        sfx.playSparkle(isAudioPaused());
        if (completedAll || next.size === HAMJA_DUAS.length) {
          confettiRef.current.megaCannon();
          showToast('মাশাআল্লাহ! 18টি দোয়াই সম্পন্ন! 🎉');
        } else {
          showToast(`আমীন! (${next.size}/${HAMJA_DUAS.length})`);
        }
      } else {
        confettiRef.current.fire(x, y, 16);
        showToast('আল্লাহ কবুল করুন — আমীন!');
      }
    },
    [ameenIds, isAudioPaused, showToast]
  );

  return (
    <>
      {/* Live Confetti & Celebration Canvas */}
      <canvas id="confettiCanvas" ref={confettiCanvasRef} aria-hidden="true" />

      {/* Floating tappable party balloons layer */}
      <FloatingBalloons
        balloons={balloons}
        onPopBalloon={handlePopBalloon}
        onRemoveBalloon={handleRemoveBalloon}
      />

      {/* Animated pastel party background blobs */}
      <div className="party-bg" aria-hidden="true">
        <span className="blob blob-1" />
        <span className="blob blob-2" />
        <span className="blob blob-3" />
        <span className="blob blob-4" />
      </div>

      {/* 1. OPENING SURPRISE: 3D ANIMATED GIFT BOX UNWRAP */}
      <GiftOverlay giftStep={giftStep} opened={opened} onTapGift={handleTapGift} />

      {/* 2. COLORFUL STICKY TOP BAR */}
      <TopBar
        scrolled={scrolled}
        popCount={popCount}
        sfxEnabled={sfxEnabled}
        onSpawnBalloons={() => {
          spawnBalloons(4);
          showToast('আরও বেলুন এলো — ফাটাও! 🎈');
        }}
        onToggleSfx={() => {
          setSfxEnabled((prev) => {
            const next = !prev;
            showToast(next ? 'পপ সাউন্ড চালু!' : 'পপ সাউন্ড বন্ধ!');
            return next;
          });
        }}
        onReplayGift={handleReplayGift}
      />

      <main id="mainContent" className="main-content">
        {/* Festive Bunting Flags */}
        <div className="hero-bunting" aria-hidden="true">
          {HERO_BUNTING.map((f, i) => (
            <span
              key={i}
              className="flag"
              style={{ ['--fc' as string]: f.color, ['--d' as string]: f.delay }}
            />
          ))}
        </div>

        {/* 3. HERO CELEBRATION + SPINNING VINYL CUSTOM AUDIO PLAYER */}
        <section id="hero" className="hero section-wrap">
          <div className="hero-chip-row bounce-in">
            <span className="party-chip chip-sun">
              📅 <span className="font-en">28</span> ডিসেম্বর <span className="font-en">2026</span>
            </span>
            <span className="party-chip chip-mint">🤲 বারাকাল্লাহু ফীক</span>
            <span className="party-chip chip-violet">
              🚀 লেভেল <span className="font-en">18</span>!
            </span>
          </div>

          <h1 className="hero-title bounce-in">
            হ্যাপি <span className="num-pop font-en">18<sup>th</sup></span> বার্থডে
            <br />
            <span className="rainbow-name">হামজা!</span>{' '}
            <span className="wiggle-emoji" aria-hidden="true">
              🥳
            </span>
          </h1>

          <p className="hero-sub bounce-in">
            অফিশিয়ালি <strong className="font-en">18</strong> বছর কমপ্লিট! আজ কোনো বোরিং শুভেচ্ছা না —
            তোমার জন্য সাজানো আছে <strong>স্পেশাল অডিও</strong>, <strong>মজার কেক</strong>,{' '}
            <strong>গিফট হুইল</strong>, <strong>স্ক্র্যাচ কার্ড</strong> আর অন্তর থেকে করা{' '}
            <strong>সুন্দর দোয়া</strong>!
          </p>

          {/* Fun Level-18 Stats Ribbon */}
          <div className="stats-strip reveal">
            <div className="stat-sticker s-coral">
              <span className="stat-big font-en" id="statYears">
                18
              </span>
              <span className="stat-lbl">
                বছর (লেভেল <span className="font-en">18</span>!)
              </span>
            </div>
            <div className="stat-sticker s-violet">
              <span className="stat-big font-en" id="statMonths">
                {18 * 12}
              </span>
              <span className="stat-lbl">মাস পার!</span>
            </div>
            <div className="stat-sticker s-teal">
              <span className="stat-big font-en" id="statDays">
                {milestoneDays.toLocaleString('en-US')}
              </span>
              <span className="stat-lbl">দিন সুপার কুল!</span>
            </div>
          </div>

          {/* Quick Jump Fun Pills */}
          <nav className="quick-nav reveal" aria-label="সেকশন শর্টকাট">
            <a href="#audioCard" className="q-pill qp-audio">
              🎧 অডিও শোনো
            </a>
            <a href="#cakeSection" className="q-pill qp-cake">
              🎂 কেক ও মোমবাতি
            </a>
            <a href="#wheelSection" className="q-pill qp-wheel">
              🎡 গিফট হুইল
            </a>
            <a href="#scratchSection" className="q-pill qp-scratch">
              🪙 স্ক্র্যাচ কার্ড
            </a>
            <a href="#duaSection" className="q-pill qp-dua">
              🤲 <span className="font-en">18</span>টি দোয়া
            </a>
          </nav>

          {/* Spinning-Vinyl Custom Audio Player */}
          <AudioBoombox
            cardRef={audioCardRef}
            isPlaying={isPlaying}
            currentTime={currentTime}
            duration={duration}
            onTogglePlay={handleTogglePlay}
            onRewind={handleRewind}
            onRestart={handleRestartAudio}
            onSeek={handleSeek}
          />

          <audio
            id="customAudio"
            ref={audioRef}
            preload="auto"
            src={MEDIA_ASSETS.audio}
            onLoadedMetadata={(e) => {
              const d = e.currentTarget.duration;
              if (Number.isFinite(d)) setDuration(d);
            }}
            onTimeUpdate={(e) => setCurrentTime(e.currentTarget.currentTime || 0)}
            onPlay={() => setIsPlaying(true)}
            onPause={() => setIsPlaying(false)}
            onEnded={() => {
              setIsPlaying(false);
              if (audioRef.current) audioRef.current.currentTime = 0;
              setCurrentTime(0);
              confettiRef.current.fire(window.innerWidth / 2, window.innerHeight * 0.3, 45);
              showToast('অডিও বার্তাটি শেষ হলো! 🎉');
            }}
          />

          {/* Mini Action Bar: Instant Confetti + Spawn Balloons */}
          <div className="fun-trigger-bar reveal">
            <button
              id="heroConfettiBtn"
              className="fun-pill-btn btn-coral"
              type="button"
              onClick={() => {
                confettiRef.current.megaCannon();
                sfx.playSparkle(isAudioPaused());
                showToast('বুম! হ্যাপি 18তম বার্থডে! 🎊');
              }}
            >
              🎊 কনফেটি ব্লাস্ট!
            </button>
            <button
              id="spawnBalloonsBtn"
              className="fun-pill-btn btn-violet"
              type="button"
              onClick={() => {
                spawnBalloons(6);
                showToast('বেলুনে ট্যাপ করে ফাটাও! 🎈');
              }}
            >
              🎈 আরও বেলুন ছাড়ো!
            </button>
          </div>
        </section>

        {/* 4. Interactive Birthday Cake */}
        <BirthdayCake
          onBurst={(x, y, count) => {
            confettiRef.current.fire(x, y, count);
            sfx.playPop(isAudioPaused());
          }}
          onAllBlown={() => {
            sfx.playSparkle(isAudioPaused());
            confettiRef.current.megaCannon();
            showToast('ইয়েই! সব মোমবাতি নিভে গেছে — উইশ করো! 🎉');
          }}
          onRelight={() => showToast('মোমবাতি আবার জ্বালানো হলো! 🔥')}
        />

        {/* 5. Spin the Gift Wheel */}
        <GiftWheel
          onSpinStart={() => sfx.playPop(isAudioPaused())}
          onSpinWin={(x, y) => {
            sfx.playSparkle(isAudioPaused());
            confettiRef.current.fire(x, y, 65);
          }}
        />

        {/* 6. Real Scratch-Off Surprise Cards */}
        <ScratchCardSection
          onRevealAll={(x, y) => {
            sfx.playSparkle(isAudioPaused());
            confettiRef.current.fire(x, y, 55);
          }}
        />

        {/* 7. Playful 18th Birthday Fun Quiz */}
        <FunQuizSection
          onAnswerBurst={(x, y) => {
            sfx.playPop(isAudioPaused());
            confettiRef.current.fire(x, y, 26);
          }}
          onComplete={() => confettiRef.current.megaCannon()}
        />

        {/* 8. Polaroid Sticker Memory Wall */}
        <PolaroidWall onSelectPhoto={setLightboxPhoto} />

        {/* 9. Fun & Heartfelt Brother's Letter */}
        <BrotherLetter />

        {/* 10. Warm & Bright Islamic Blessing & 18 Du'as Corner */}
        <DuaCorner
          ameenIds={ameenIds}
          onMarkAmeen={handleMarkAmeen}
          onCelebrateDone={() => {
            confettiRef.current.megaCannon();
            sfx.playSparkle(isAudioPaused());
          }}
        />
      </main>

      {/* 11. Closing Party Footer */}
      <PartyFooter
        onConfetti={() => {
          confettiRef.current.megaCannon();
          sfx.playSparkle(isAudioPaused());
          showToast('সেলিব্রেশন অন! 🎉');
        }}
        onReplayGift={handleReplayGift}
      />

      {/* Floating Mini Audio Player */}
      <MiniPlayer
        visible={miniVisible}
        isPlaying={isPlaying}
        currentTime={currentTime}
        duration={duration}
        onTogglePlay={handleTogglePlay}
      />

      {/* Clean Photo Lightbox */}
      {lightboxPhoto && (
        <div
          id="photoLightbox"
          className="modal-backdrop"
          role="dialog"
          aria-modal="true"
          aria-label="ছবির বড় ভিউ"
          onClick={(e) => {
            if (e.target === e.currentTarget) setLightboxPhoto(null);
          }}
        >
          <div className="lightbox-wrap">
            <button
              id="closeLightboxBtn"
              className="modal-close lb-close"
              type="button"
              aria-label="বন্ধ করুন"
              onClick={() => setLightboxPhoto(null)}
            >
              ✕
            </button>
            <img id="lightboxImg" className="lb-img" src={lightboxPhoto.src} alt={lightboxPhoto.alt} />
            <p id="lightboxCaption" className="lb-cap">
              {lightboxPhoto.caption}
            </p>
          </div>
        </div>
      )}

      {/* Inline Toast */}
      <div
        id="toast"
        className={`toast${toastVisible ? ' show' : ''}`}
        role="status"
        aria-live="polite"
      >
        {toastMsg}
      </div>
    </>
  );
}
