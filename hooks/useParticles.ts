"use client";

import { useRef, useEffect, useCallback } from "react";

// ---------------------------------------------------------------------------
// Types
// ---------------------------------------------------------------------------

interface Particle {
  x: number;
  y: number;
  r: number;
  vy: number;
  vx: number;
  a: number;
  t: number;
  col: [string, string];
  alpha: number;
  spin: number;
  life?: number;
  gravity?: number;
  delay?: number;
}

type Ctx = CanvasRenderingContext2D;

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

const PALETTE: [string, string][] = [
  ["#edc4c0", "#b87583"],
  ["#fff0dc", "#d0b494"],
  ["#e6c7a3", "#b78e66"],
  ["#dca2aa", "#a96575"],
];

function makeParticle(w: number, h: number, anywhere: boolean): Particle {
  return {
    x: Math.random() * w,
    y: anywhere ? Math.random() * h : -30,
    r: 5 + Math.random() * 7,
    vy: 30 + Math.random() * 40,
    vx: (Math.random() - 0.5) * 22,
    a: Math.random() * 7,
    t: Math.random() * 7,
    col: PALETTE[Math.floor(Math.random() * PALETTE.length)],
    alpha: 0.22 + Math.random() * 0.3,
    spin: (Math.random() - 0.5) * 2,
  };
}

function drawLeaf(ctx: Ctx, p: Particle) {
  ctx.save();
  ctx.translate(p.x, p.y);
  ctx.rotate(p.a);
  ctx.scale(0.25 + 0.75 * Math.abs(Math.cos(p.t)), 1);
  ctx.globalAlpha = p.alpha;

  const g = ctx.createLinearGradient(-p.r, -p.r, p.r, p.r);
  g.addColorStop(0, p.col[0]);
  g.addColorStop(1, p.col[1]);
  ctx.fillStyle = g;

  const r = p.r;
  ctx.beginPath();
  ctx.moveTo(-r * 0.8, -r * 0.65);
  ctx.bezierCurveTo(
    -r * 0.2,
    -r * 1.35,
    r * 0.9,
    -r * 1.1,
    r * 0.95,
    -r * 0.35,
  );
  ctx.bezierCurveTo(r * 1.05, r * 0.35, r * 0.2, r * 0.8, -r * 0.15, r * 1.2);
  ctx.bezierCurveTo(
    -r * 0.35,
    r * 0.55,
    -r * 1.15,
    r * 0.1,
    -r * 0.8,
    -r * 0.65,
  );
  ctx.fill();
  ctx.restore();
}

// ---------------------------------------------------------------------------
// Hook
// ---------------------------------------------------------------------------

export interface ParticleControls {
  /** Attach to the background `<canvas>` element (falling petals). */
  bgCanvasRef: React.RefObject<HTMLCanvasElement | null>;
  /** Attach to the foreground `<canvas>` element (celebration bursts). */
  fgCanvasRef: React.RefObject<HTMLCanvasElement | null>;
  /** Shoot an explosion of petals from (x, y) with n particles. */
  burst: (x: number, y: number, n: number) => void;
  /** Rain a shower of petals from the top of the screen. */
  shower: () => void;
  /** Clear all foreground spark particles (used on replay). */
  resetSparks: () => void;
}

/**
 * Manages two canvas layers:
 * - Background (z-index 2): continuously falling flower petals.
 * - Foreground (z-index 8): short-lived celebration particles (burst/shower).
 */
export function useParticles(): ParticleControls {
  const bgCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const fgCanvasRef = useRef<HTMLCanvasElement | null>(null);

  // Stable function refs so callers never need to re-subscribe.
  const burstRef = useRef<(x: number, y: number, n: number) => void>(() => {});
  const showerRef = useRef<() => void>(() => {});
  const resetRef = useRef<() => void>(() => {});

  useEffect(() => {
    const bg = bgCanvasRef.current;
    const fg = fgCanvasRef.current;
    if (!bg || !fg) return;

    const c = bg.getContext("2d")!;
    const f = fg.getContext("2d")!;

    let w = 0,
      h = 0,
      frame = 0,
      last = 0;
    let petals: Particle[] = [];
    let sparks: Particle[] = [];

    function resize() {
      const dpr = Math.min(devicePixelRatio || 1, 2);
      w = innerWidth;
      h = innerHeight;
      for (const [canvas, ctx] of [
        [bg, c],
        [fg, f],
      ] as [HTMLCanvasElement, Ctx][]) {
        canvas.width = w * dpr;
        canvas.height = h * dpr;
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      }
      petals = Array.from({ length: 28 }, () => makeParticle(w, h, true));
    }

    function burst(x: number, y: number, n: number) {
      for (let i = 0; i < n; i++) {
        const p = makeParticle(w, h, false);
        const a = Math.random() * Math.PI * 2;
        const v = 100 + Math.random() * 260;
        Object.assign(p, {
          x,
          y,
          vx: Math.cos(a) * v,
          vy: Math.sin(a) * v - 100,
          alpha: 0.85,
          life: 3 + Math.random() * 2,
          gravity: 150,
          delay: Math.random() * 0.25,
        });
        sparks.push(p);
      }
    }

    function shower() {
      for (let i = 0; i < 65; i++) {
        const p = makeParticle(w, h, false);
        Object.assign(p, {
          alpha: 0.8,
          vy: 90 + Math.random() * 100,
          life: 10,
          gravity: 0,
          delay: Math.random() * 3,
        });
        sparks.push(p);
      }
    }

    function resetSparks() {
      sparks = [];
    }

    function loop(now: number) {
      const dt = Math.min(0.05, (now - last) / 1000 || 0);
      last = now;

      c.clearRect(0, 0, w, h);
      f.clearRect(0, 0, w, h);

      petals.forEach((p, i) => {
        p.y += p.vy * dt;
        p.x += (p.vx + Math.sin(p.t) * 15) * dt;
        p.t += dt * 2;
        p.a += p.spin * dt;
        if (p.y > h + 30) petals[i] = makeParticle(w, h, false);
        drawLeaf(c, p);
      });

      sparks = sparks.filter((p) => (p.life ?? 1) > 0 && p.y < h + 50);
      for (const p of sparks) {
        if ((p.delay ?? 0) > 0) {
          p.delay! -= dt;
          continue;
        }
        p.life = (p.life ?? 1) - dt;
        p.x += (p.vx + Math.sin(p.t) * 20) * dt;
        p.y += p.vy * dt;
        p.vy += (p.gravity ?? 0) * dt;
        p.t += dt * 3;
        p.a += p.spin * dt;
        drawLeaf(f, p);
      }

      frame = requestAnimationFrame(loop);
    }

    // Assign stable refs so callers always call the latest closure.
    burstRef.current = burst;
    showerRef.current = shower;
    resetRef.current = resetSparks;

    const controller = new AbortController();
    window.addEventListener("resize", resize, { signal: controller.signal });
    resize();
    frame = requestAnimationFrame(loop);

    return () => {
      controller.abort();
      cancelAnimationFrame(frame);
    };
  }, []);

  return {
    bgCanvasRef,
    fgCanvasRef,
    burst: useCallback((x, y, n) => burstRef.current(x, y, n), []),
    shower: useCallback(() => showerRef.current(), []),
    resetSparks: useCallback(() => resetRef.current(), []),
  };
}
