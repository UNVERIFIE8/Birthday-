import { CONFETTI_COLORS } from '../data/birthdayData';

interface ConfettiParticle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  g: number;
  w: number;
  h: number;
  rot: number;
  vr: number;
  color: string;
  shape: 'circle' | 'rect';
  life: number;
  decay: number;
}

class SoundEffectsManager {
  private ctx: AudioContext | null = null;
  enabled = true;

  private ensureContext(): AudioContext | null {
    if (!this.enabled || typeof window === 'undefined') return null;
    if (!this.ctx) {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
      if (AudioCtx) {
        this.ctx = new AudioCtx();
      }
    }
    if (this.ctx && this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  playPop(isAudioPaused: boolean): void {
    if (!this.enabled || !isAudioPaused) return;
    const ctx = this.ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(520, now);
    osc.frequency.exponentialRampToValueAtTime(160, now + 0.085);
    gain.gain.setValueAtTime(0.18, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.09);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.1);
  }

  playSparkle(isAudioPaused: boolean): void {
    if (!this.enabled || !isAudioPaused) return;
    const ctx = this.ensureContext();
    if (!ctx) return;
    [660, 880, 1100].forEach((freq, i) => {
      const now = ctx.currentTime + i * 0.055;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(freq, now);
      gain.gain.setValueAtTime(0.09, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.18);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + 0.2);
    });
  }
}

export const sfx = new SoundEffectsManager();

export class ConfettiController {
  private canvas: HTMLCanvasElement | null = null;
  private ctx: CanvasRenderingContext2D | null = null;
  private particles: ConfettiParticle[] = [];
  private rafId: number | null = null;
  private width = 0;
  private height = 0;
  private reducedMotion = false;

  attach(canvas: HTMLCanvasElement | null): void {
    this.canvas = canvas;
    this.ctx = canvas ? canvas.getContext('2d') : null;
    this.reducedMotion =
      typeof window !== 'undefined' &&
      Boolean(window.matchMedia?.('(prefers-reduced-motion: reduce)').matches);
    this.resize();
  }

  detach(): void {
    if (this.rafId !== null) {
      cancelAnimationFrame(this.rafId);
      this.rafId = null;
    }
    this.particles = [];
    this.canvas = null;
    this.ctx = null;
  }

  resize(): void {
    if (!this.canvas || typeof window === 'undefined') return;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    this.width = window.innerWidth;
    this.height = window.innerHeight;
    this.canvas.width = Math.floor(this.width * dpr);
    this.canvas.height = Math.floor(this.height * dpr);
    this.ctx?.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  fire(
    x = typeof window !== 'undefined' ? window.innerWidth / 2 : 0,
    y = typeof window !== 'undefined' ? window.innerHeight * 0.35 : 0,
    count = 65
  ): void {
    if (this.reducedMotion || !this.ctx) return;
    for (let i = 0; i < count; i++) {
      const angle = Math.random() * Math.PI * 2;
      const spd = 2.8 + Math.random() * 8.2;
      this.particles.push({
        x,
        y,
        vx: Math.cos(angle) * spd,
        vy: Math.sin(angle) * spd - 4.5,
        g: 0.16 + Math.random() * 0.08,
        w: 6 + Math.random() * 7,
        h: 4 + Math.random() * 5,
        rot: Math.random() * Math.PI * 2,
        vr: (Math.random() - 0.5) * 0.28,
        color: CONFETTI_COLORS[i % CONFETTI_COLORS.length],
        shape: Math.random() > 0.72 ? 'circle' : 'rect',
        life: 1,
        decay: 0.008 + Math.random() * 0.008,
      });
    }
    if (this.rafId === null) {
      this.step();
    }
  }

  megaCannon(): void {
    const w = this.width || (typeof window !== 'undefined' ? window.innerWidth : 0);
    const h = this.height || (typeof window !== 'undefined' ? window.innerHeight : 0);
    this.fire(w * 0.15, h * 0.75, 50);
    this.fire(w * 0.85, h * 0.75, 50);
    window.setTimeout(() => {
      this.fire(w * 0.5, h * 0.25, 55);
    }, 140);
  }

  private step = (): void => {
    if (!this.ctx) {
      this.rafId = null;
      return;
    }
    this.ctx.clearRect(0, 0, this.width, this.height);
    for (let i = this.particles.length - 1; i >= 0; i--) {
      const p = this.particles[i];
      p.vy += p.g;
      p.vx *= 0.99;
      p.x += p.vx;
      p.y += p.vy;
      p.rot += p.vr;
      p.life -= p.decay;
      if (p.life <= 0 || p.y > this.height + 30) {
        this.particles.splice(i, 1);
        continue;
      }
      this.ctx.save();
      this.ctx.translate(p.x, p.y);
      this.ctx.rotate(p.rot);
      this.ctx.globalAlpha = Math.max(0, p.life);
      this.ctx.fillStyle = p.color;
      if (p.shape === 'circle') {
        this.ctx.beginPath();
        this.ctx.arc(0, 0, p.w * 0.42, 0, Math.PI * 2);
        this.ctx.fill();
      } else {
        this.ctx.fillRect(-p.w / 2, -p.h / 2, p.w, p.h);
      }
      this.ctx.restore();
    }
    if (this.particles.length > 0) {
      this.rafId = requestAnimationFrame(this.step);
    } else {
      this.rafId = null;
    }
  };
}
