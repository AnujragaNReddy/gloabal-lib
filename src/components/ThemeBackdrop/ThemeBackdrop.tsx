import { useEffect, useRef } from 'react';
import type { CSSProperties, MutableRefObject } from 'react';

import { cn } from '../../utils/cn';
import { prefersReducedMotion } from '../../theme/applyTheme';
import { rgba } from '../../theme/color';
import type { ThemeDecor } from '../../theme/types';
import { useOptionalTheme } from '../ThemeProvider/ThemeProvider';
import styles from './ThemeBackdrop.module.css';

// The living background behind a theme. Particle effects (snow, petals,
// leaves, bubbles, confetti, stars, sparkles, steam, code rain) share one
// canvas; the rest are CSS layers (aurora, synthwave grid, vinyl, mandala,
// 70s sunburst, CRT scanlines). Paper, halftone and ruled lines are already
// part of the theme's background image, so they need nothing here.

type Particle = {
  x: number;
  y: number;
  r: number;
  vx: number;
  vy: number;
  ph: number;
  rot?: number;
  tw?: number;
  c?: number;
};

type ParticleKind =
  'snow' | 'petals' | 'leaves' | 'bubbles' | 'confetti' | 'stars' | 'sparkles' | 'steam' | 'matrix';

const rand = Math.random;

const PARTICLES: Record<ParticleKind, { count: number; init: (w: number, h: number) => Particle }> =
  {
    snow: {
      count: 70,
      init: (w, h) => ({
        x: rand() * w,
        y: rand() * h,
        r: 1 + rand() * 2.6,
        vy: 18 + rand() * 30,
        vx: 0,
        ph: rand() * 6,
      }),
    },
    petals: {
      count: 34,
      init: (w, h) => ({
        x: rand() * w,
        y: rand() * h,
        r: 5 + rand() * 6,
        vy: 20 + rand() * 25,
        vx: 10 + rand() * 20,
        ph: rand() * 6,
        rot: rand() * 6,
      }),
    },
    leaves: {
      count: 22,
      init: (w, h) => ({
        x: rand() * w,
        y: rand() * h,
        r: 7 + rand() * 7,
        vy: 22 + rand() * 20,
        vx: -8 + rand() * 16,
        ph: rand() * 6,
        rot: rand() * 6,
      }),
    },
    bubbles: {
      count: 36,
      init: (w, h) => ({
        x: rand() * w,
        y: rand() * h,
        r: 3 + rand() * 12,
        vy: -(14 + rand() * 26),
        vx: 0,
        ph: rand() * 6,
      }),
    },
    confetti: {
      count: 46,
      init: (w, h) => ({
        x: rand() * w,
        y: rand() * h,
        r: 4 + rand() * 4,
        vy: 30 + rand() * 40,
        vx: -10 + rand() * 20,
        ph: rand() * 6,
        rot: rand() * 6,
        c: Math.floor(rand() * 3),
      }),
    },
    stars: {
      count: 120,
      init: (w, h) => ({
        x: rand() * w,
        y: rand() * h,
        r: 0.4 + rand() * 1.5,
        vy: 0,
        vx: 0,
        ph: rand() * 6,
        tw: 0.5 + rand() * 2,
      }),
    },
    sparkles: {
      count: 26,
      init: (w, h) => ({
        x: rand() * w,
        y: rand() * h,
        r: 3 + rand() * 5,
        vy: -4 - rand() * 6,
        vx: 0,
        ph: rand() * 6,
        tw: 0.6 + rand() * 1.4,
      }),
    },
    steam: {
      count: 18,
      init: (w, h) => ({
        x: w * (0.1 + rand() * 0.8),
        y: h + rand() * h,
        r: 30 + rand() * 50,
        vy: -(12 + rand() * 14),
        vx: 0,
        ph: rand() * 6,
      }),
    },
    matrix: { count: 0, init: () => ({ x: 0, y: 0, r: 0, vx: 0, vy: 0, ph: 0 }) },
  };

const isParticle = (d: ThemeDecor): d is ParticleKind => d in PARTICLES;
const GLYPHS = 'アイウエオカキクケコサシスセソ0123456789ABCDEF<>/{}=+*';

type Colors = { a: string; b: string; c: string; bg: string };

function drawParticle(
  kind: ParticleKind,
  g: CanvasRenderingContext2D,
  p: Particle,
  colors: Colors,
  t: number,
  boost: number,
) {
  switch (kind) {
    case 'snow':
      g.globalAlpha = 0.75;
      g.fillStyle = '#ffffff';
      g.beginPath();
      g.arc(p.x, p.y, p.r * (1 + boost * 0.5), 0, Math.PI * 2);
      g.fill();
      break;
    case 'petals':
      g.save();
      g.translate(p.x, p.y);
      g.rotate((p.rot ?? 0) + Math.sin(t + p.ph) * 0.6);
      g.globalAlpha = 0.75;
      g.fillStyle = '#f7a8c0';
      g.beginPath();
      g.ellipse(0, 0, p.r, p.r * 0.55, 0, 0, Math.PI * 2);
      g.fill();
      g.fillStyle = '#fbd0dc';
      g.beginPath();
      g.ellipse(-p.r * 0.2, -p.r * 0.1, p.r * 0.45, p.r * 0.22, 0, 0, Math.PI * 2);
      g.fill();
      g.restore();
      break;
    case 'leaves':
      g.save();
      g.translate(p.x, p.y);
      g.rotate((p.rot ?? 0) + Math.sin(t * 0.8 + p.ph) * 0.9);
      g.globalAlpha = 0.55;
      g.fillStyle = p.ph > 3 ? '#7fae6a' : '#b88a3a';
      g.beginPath();
      g.moveTo(0, -p.r);
      g.quadraticCurveTo(p.r * 0.9, 0, 0, p.r);
      g.quadraticCurveTo(-p.r * 0.9, 0, 0, -p.r);
      g.fill();
      g.strokeStyle = 'rgba(0,0,0,0.15)';
      g.beginPath();
      g.moveTo(0, -p.r);
      g.lineTo(0, p.r);
      g.stroke();
      g.restore();
      break;
    case 'bubbles':
      g.globalAlpha = 0.5;
      g.strokeStyle = colors.a;
      g.lineWidth = 1.2;
      g.beginPath();
      g.arc(p.x, p.y, p.r * (1 + boost * 0.35), 0, Math.PI * 2);
      g.stroke();
      g.globalAlpha = 0.35;
      g.fillStyle = '#ffffff';
      g.beginPath();
      g.arc(p.x - p.r * 0.35, p.y - p.r * 0.35, p.r * 0.22, 0, Math.PI * 2);
      g.fill();
      break;
    case 'confetti':
      g.save();
      g.translate(p.x, p.y);
      g.rotate((p.rot ?? 0) + t * 2 + p.ph);
      g.globalAlpha = 0.8;
      g.fillStyle = [colors.a, colors.b, colors.c][p.c ?? 0] ?? colors.a;
      g.fillRect(-p.r / 2, -p.r / 4, p.r, p.r / 2 + Math.abs(Math.sin(t * 3 + p.ph)) * p.r * 0.5);
      g.restore();
      break;
    case 'stars': {
      const tw = 0.35 + 0.65 * Math.abs(Math.sin(t * (p.tw ?? 1) + p.ph));
      g.globalAlpha = Math.min(1, tw + boost * 0.5);
      g.fillStyle = '#ffffff';
      g.beginPath();
      g.arc(p.x, p.y, p.r * (1 + boost * 0.8), 0, Math.PI * 2);
      g.fill();
      break;
    }
    case 'sparkles': {
      const s = p.r * (0.4 + 0.6 * Math.abs(Math.sin(t * (p.tw ?? 1) + p.ph))) * (1 + boost * 0.6);
      g.globalAlpha = 0.8;
      g.fillStyle = colors.a;
      g.beginPath();
      g.moveTo(p.x, p.y - s);
      g.quadraticCurveTo(p.x, p.y, p.x + s, p.y);
      g.quadraticCurveTo(p.x, p.y, p.x, p.y + s);
      g.quadraticCurveTo(p.x, p.y, p.x - s, p.y);
      g.quadraticCurveTo(p.x, p.y, p.x, p.y - s);
      g.fill();
      break;
    }
    case 'steam': {
      const gr = g.createRadialGradient(p.x, p.y, 0, p.x, p.y, p.r);
      gr.addColorStop(0, 'rgba(255,255,255,0.35)');
      gr.addColorStop(1, 'rgba(255,255,255,0)');
      g.globalAlpha = 1;
      g.fillStyle = gr;
      g.beginPath();
      g.arc(p.x + Math.sin(t * 0.7 + p.ph) * 20, p.y, p.r, 0, Math.PI * 2);
      g.fill();
      break;
    }
    default:
  }
}

interface CanvasProps {
  kind: ParticleKind;
  animate: boolean;
  colors: Colors;
  intensity: number;
  energy: MutableRefObject<(() => number) | undefined>;
}

function ParticleCanvas({ kind, animate, colors, intensity, energy }: CanvasProps) {
  const ref = useRef<HTMLCanvasElement>(null);
  const { a, b, c, bg } = colors;

  useEffect(() => {
    const canvas = ref.current;
    const g = canvas?.getContext('2d');
    if (!canvas || !g) return undefined;
    const spec = PARTICLES[kind];
    const pal: Colors = { a, b, c, bg };
    const dpr = Math.min(1.5, window.devicePixelRatio || 1);
    let w = 0;
    let h = 0;
    let parts: Particle[] = [];
    let columns: Array<{ y: number; v: number }> = [];
    const resize = () => {
      const r = canvas.getBoundingClientRect();
      w = r.width || window.innerWidth;
      h = r.height || window.innerHeight;
      canvas.width = Math.max(1, Math.round(w * dpr));
      canvas.height = Math.max(1, Math.round(h * dpr));
      const area = Math.min(1.4, (w * h) / (1440 * 900));
      parts = Array.from({ length: Math.round(spec.count * area * intensity) }, () =>
        spec.init(w, h),
      );
      columns = Array.from({ length: Math.ceil(w / 18) }, () => ({
        y: rand() * h,
        v: 60 + rand() * 120,
      }));
    };
    resize();
    const ro = typeof ResizeObserver !== 'undefined' ? new ResizeObserver(resize) : null;
    ro?.observe(canvas);

    let raf = 0;
    let last = performance.now();
    let boost = 0;
    let prevEnergy = 0;
    let shooting: { x: number; y: number; life: number } | null = null;

    const step = (now: number) => {
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      const t = now / 1000;
      const e = Math.max(0, Math.min(1, energy.current?.() ?? 0));
      const kick = e - prevEnergy > 0.25;
      prevEnergy = e;
      boost = Math.max(boost * 0.9, e);
      const speed = 1 + boost * 1.6;
      g.setTransform(dpr, 0, 0, dpr, 0, 0);
      if (kind === 'matrix') {
        // Fade the previous frame for trails, then a glyph per column.
        g.fillStyle = rgba(pal.bg, 0.12);
        g.fillRect(0, 0, w, h);
        g.font = '15px "JetBrains Mono", monospace';
        g.fillStyle = pal.a;
        g.globalAlpha = 0.55;
        columns.forEach((col, i) => {
          col.y += col.v * dt * speed;
          if (col.y > h + 40) col.y = -rand() * h * 0.5;
          g.fillText(GLYPHS[Math.floor(rand() * GLYPHS.length)] ?? '0', i * 18, col.y);
        });
      } else {
        g.clearRect(0, 0, w, h);
        for (const p of parts) {
          p.y += p.vy * dt * speed;
          p.x += (p.vx + Math.sin(t + p.ph) * 12) * dt * speed;
          if (p.rot !== undefined) p.rot += dt * 0.6 * speed;
          if (p.vy > 0 && p.y > h + 20) Object.assign(p, spec.init(w, h), { y: -20 });
          if (p.vy < 0 && p.y < -p.r * 2) Object.assign(p, spec.init(w, h), { y: h + p.r });
          if (p.x > w + 30) p.x = -20;
          if (p.x < -30) p.x = w + 20;
          drawParticle(kind, g, p, pal, t, boost);
        }
        if (kind === 'stars') {
          // An occasional shooting star, more often on a sudden lift in energy.
          if (!shooting && rand() < 0.002 + (kick ? 0.3 : 0)) {
            shooting = { x: rand() * w * 0.7, y: rand() * h * 0.4, life: 1 };
          }
          if (shooting) {
            shooting.x += 700 * dt;
            shooting.y += 260 * dt;
            shooting.life -= dt * 1.4;
            const gr = g.createLinearGradient(
              shooting.x - 120,
              shooting.y - 45,
              shooting.x,
              shooting.y,
            );
            gr.addColorStop(0, 'rgba(255,255,255,0)');
            gr.addColorStop(1, `rgba(255,255,255,${Math.max(0, shooting.life)})`);
            g.globalAlpha = 1;
            g.strokeStyle = gr;
            g.lineWidth = 2;
            g.beginPath();
            g.moveTo(shooting.x - 120, shooting.y - 45);
            g.lineTo(shooting.x, shooting.y);
            g.stroke();
            if (shooting.life <= 0) shooting = null;
          }
        }
      }
      g.globalAlpha = 1;
      boost *= 0.96;
      if (animate && document.visibilityState === 'visible') raf = requestAnimationFrame(step);
      else raf = 0;
    };
    if (animate) raf = requestAnimationFrame(step);
    else step(performance.now()); // one still frame

    const onVisibility = () => {
      if (animate && document.visibilityState === 'visible' && !raf) {
        last = performance.now();
        raf = requestAnimationFrame(step);
      }
    };
    document.addEventListener('visibilitychange', onVisibility);
    return () => {
      cancelAnimationFrame(raf);
      ro?.disconnect();
      document.removeEventListener('visibilitychange', onVisibility);
    };
  }, [kind, animate, intensity, energy, a, b, c, bg]);

  return <canvas ref={ref} className={styles.canvas} />;
}

export interface ThemeBackdropProps {
  /** Which effect to draw. @default the current theme's `decor` (or 'none') */
  effect?: ThemeDecor;
  /** Animate. Reduced-motion users always get a still frame. @default true */
  animated?: boolean;
  /** Particle density multiplier. @default 1 */
  intensity?: number;
  /**
   * Called every frame; return 0..1 to make the effect react (e.g. music
   * bass level). Particles speed up and swell, layers pulse.
   */
  getEnergy?: () => number;
  /** [primary, secondary, tertiary] colours. @default the theme's decor colours */
  colors?: readonly [string, string, string];
  /** `fixed` fills the window; `absolute` fills the nearest positioned parent. @default 'fixed' */
  position?: 'fixed' | 'absolute';
  /** Stacking order of the background layer. @default 0 */
  zIndex?: number;
  className?: string;
}

/**
 * The theme's animated background. Put it once near the root, before your
 * content (give the content `position: relative` so it stays on top).
 */
export function ThemeBackdrop({
  effect,
  animated = true,
  intensity = 1,
  getEnergy,
  colors,
  position = 'fixed',
  zIndex = 0,
  className,
}: ThemeBackdropProps) {
  const ctx = useOptionalTheme();
  const decor: ThemeDecor = effect ?? ctx?.theme.decor ?? 'none';
  const layerRef = useRef<HTMLDivElement>(null);
  const energy = useRef(getEnergy);
  energy.current = getEnergy;
  const animate = animated && !prefersReducedMotion();

  const v = ctx?.built.vars ?? {};
  const pal: Colors = {
    a: colors?.[0] ?? v['--engen-theme-decor-1'] ?? '#00a2e2',
    b: colors?.[1] ?? v['--engen-theme-decor-2'] ?? '#0066b1',
    c: colors?.[2] ?? v['--engen-theme-decor-3'] ?? '#f59e0b',
    bg: v['--engen-theme-bg'] ?? '#000000',
  };

  // CSS layers pulse through a variable, updated without re-rendering.
  useEffect(() => {
    const el = layerRef.current;
    if (!el || !animate || !getEnergy) return undefined;
    let raf = 0;
    const tick = () => {
      el.style.setProperty(
        '--engen-backdrop-energy',
        Math.max(0, Math.min(1, energy.current?.() ?? 0)).toFixed(3),
      );
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [animate, getEnergy]);

  if (decor === 'none' || decor === 'ruled' || decor === 'halftone') return null;

  const style = {
    position,
    zIndex,
    '--engen-backdrop-a': pal.a,
    '--engen-backdrop-b': pal.b,
    '--engen-backdrop-c': pal.c,
  } as CSSProperties;

  return (
    <>
      <div
        ref={layerRef}
        className={cn(styles.backdrop, animate && styles.animated, className)}
        style={style}
        data-effect={decor}
        aria-hidden="true"
      >
        {isParticle(decor) && (
          <ParticleCanvas
            key={decor}
            kind={decor}
            animate={animate}
            colors={pal}
            intensity={intensity}
            energy={energy}
          />
        )}
        {decor === 'aurora' && (
          <>
            <span className={cn(styles.aurora, styles.a1)} />
            <span className={cn(styles.aurora, styles.a2)} />
            <span className={cn(styles.aurora, styles.a3)} />
          </>
        )}
        {decor === 'synthgrid' && (
          <>
            <span className={styles.sun} />
            <span className={styles.grid} />
          </>
        )}
        {decor === 'vinyl' && <span className={styles.vinyl} />}
        {decor === 'mandala' && <span className={styles.mandala} />}
        {decor === 'stripes' && <span className={styles.groove} />}
      </div>
      {decor === 'scanlines' && (
        <>
          <div className={styles.scanlines} style={{ position }} aria-hidden="true" />
          <div className={styles.crt} style={{ position }} aria-hidden="true" />
        </>
      )}
    </>
  );
}
