import { useEffect, useRef } from 'react';
import type { ActId } from '../game/story';

interface AtmosphereCanvasProps {
  act: ActId;
  screen: 'title' | 'playing' | 'paused' | 'gameover';
  exhaustionRef: React.MutableRefObject<number>;
  blinkOpenRef: React.MutableRefObject<number>;
  scratchFlashRef: React.MutableRefObject<number>;
  realityActiveRef: React.MutableRefObject<boolean>;
  pointerRef: React.MutableRefObject<{ x: number; y: number }>;
}

interface DustParticle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  alpha: number;
  phase: number;
}

const PARTICLE_COUNT = 38;

/**
 * Isolated HTML5 Canvas overlay rendering:
 * - Floating soot/dust motes (zero-GC pre-allocated pool)
 * - Lampada spotlight glow following pointer in Acts I–II
 * - Closing black ink eyelids driven by Exhaustion & blink state
 * - Scratch flash marks when Marya tries to feed Mitya
 * - Harsh golden sunbeam veil in Act V / jagged reality flicker
 */
export function AtmosphereCanvas({
  act,
  screen,
  exhaustionRef,
  blinkOpenRef,
  scratchFlashRef,
  realityActiveRef,
  pointerRef,
}: AtmosphereCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const actRef = useRef<ActId>(act);
  const screenRef = useRef(screen);

  actRef.current = act;
  screenRef.current = screen;

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) {
      return;
    }
    const ctx = canvas.getContext('2d');
    if (!ctx) {
      return;
    }

    const prefersReducedMotion = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    const pool: DustParticle[] = Array.from({ length: PARTICLE_COUNT }, () => ({
      x: Math.random(),
      y: Math.random(),
      vx: (Math.random() - 0.5) * 0.012,
      vy: -0.004 - Math.random() * 0.011,
      size: 1 + Math.random() * 2.2,
      alpha: 0.14 + Math.random() * 0.32,
      phase: Math.random() * Math.PI * 2,
    }));

    const resize = () => {
      const dpr = 1;
      canvas.width = Math.floor(window.innerWidth * dpr);
      canvas.height = Math.floor(window.innerHeight * dpr);
      canvas.style.width = `${window.innerWidth}px`;
      canvas.style.height = `${window.innerHeight}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    resize();
    window.addEventListener('resize', resize);

    let rafId = 0;
    let lastTime = performance.now();
    let acc = 0;

    const frame = (now: number) => {
      if (document.hidden) {
        lastTime = now;
        rafId = requestAnimationFrame(frame);
        return;
      }
      const rawDt = Math.min((now - lastTime) / 1000, 0.05);
      lastTime = now;
      acc += rawDt;

      // Throttle software-friendly overlay draw to ~25 fps
      if (acc < 0.04) {
        rafId = requestAnimationFrame(frame);
        return;
      }
      const dt = acc;
      acc = 0;

      const w = window.innerWidth;
      const h = window.innerHeight;
      const currentAct = actRef.current;
      const currentScreen = screenRef.current;
      const exhaustion = exhaustionRef.current;
      const blinkOpen = blinkOpenRef.current;
      const scratch = scratchFlashRef.current;
      const reality = realityActiveRef.current;
      const ptr = pointerRef.current;

      ctx.clearRect(0, 0, w, h);

      // 1. Floating dust / soot / sunbeam motes
      const moteColor =
        reality
          ? 'rgba(180, 46, 36,'
          : currentAct === 5
            ? 'rgba(255, 240, 190,'
            : currentAct === 3
              ? 'rgba(143, 168, 138,'
              : currentAct === 4
                ? 'rgba(180, 196, 214,'
                : 'rgba(232, 188, 118,';

      for (let i = 0; i < PARTICLE_COUNT; i += 1) {
        const p = pool[i];
        if (!prefersReducedMotion) {
          p.x += p.vx * dt + Math.sin(now * 0.0007 + p.phase) * 0.00018;
          p.y += p.vy * dt;
          if (p.y < -0.05) {
            p.y = 1.04;
            p.x = Math.random();
          }
          if (p.x < -0.05) p.x = 1.04;
          if (p.x > 1.05) p.x = -0.04;
        }
        const px = p.x * w;
        const py = p.y * h;
        const flicker = 0.65 + 0.35 * Math.sin(now * 0.002 + p.phase);
        ctx.fillStyle = `${moteColor} ${(p.alpha * flicker).toFixed(3)})`;
        ctx.beginPath();
        ctx.arc(px, py, p.size, 0, Math.PI * 2);
        ctx.fill();
      }

      // 2. Lampada spotlight cone following pointer in Acts I & II
      if (currentScreen === 'playing' && (currentAct === 1 || currentAct === 2)) {
        const lx = ptr.x * w;
        const ly = ptr.y * h;
        const radius = currentAct === 2 ? 290 : 360;
        const lamp = ctx.createRadialGradient(lx, ly, 12, lx, ly, radius);
        lamp.addColorStop(0, 'rgba(226, 162, 72, 0.14)');
        lamp.addColorStop(0.55, 'rgba(212, 148, 62, 0.05)');
        lamp.addColorStop(1, 'rgba(15, 13, 10, 0)');
        ctx.fillStyle = lamp;
        ctx.fillRect(0, 0, w, h);
      }

      // 3. Act-tuned peripheral vignette
      const vig = ctx.createRadialGradient(
        w * 0.5,
        h * 0.48,
        Math.min(w, h) * 0.25,
        w * 0.5,
        h * 0.5,
        Math.max(w, h) * 0.72,
      );

      if (reality) {
        vig.addColorStop(0, 'rgba(0,0,0,0)');
        vig.addColorStop(0.65, 'rgba(65, 14, 12, 0.34)');
        vig.addColorStop(1, 'rgba(12, 4, 4, 0.85)');
      } else if (currentAct === 5 && currentScreen === 'playing') {
        vig.addColorStop(0, 'rgba(255, 248, 224, 0.08)');
        vig.addColorStop(0.7, 'rgba(201, 151, 56, 0.1)');
        vig.addColorStop(1, 'rgba(56, 38, 12, 0.42)');
      } else if (currentAct === 3 && currentScreen === 'playing') {
        vig.addColorStop(0, 'rgba(0,0,0,0)');
        vig.addColorStop(0.6, 'rgba(24, 34, 26, 0.35)');
        vig.addColorStop(1, 'rgba(8, 10, 9, 0.88)');
      } else {
        const edgeAlpha = 0.52 + (exhaustion / 100) * 0.3;
        vig.addColorStop(0, 'rgba(0,0,0,0)');
        vig.addColorStop(0.62, 'rgba(12, 10, 8, 0.22)');
        vig.addColorStop(1, `rgba(8, 6, 4, ${Math.min(edgeAlpha, 0.86).toFixed(2)})`);
      }

      ctx.fillStyle = vig;
      ctx.fillRect(0, 0, w, h);

      // 4. Scratch marks flash when trying to feed Mitya
      if (scratch > 0.02) {
        ctx.save();
        ctx.strokeStyle = `rgba(182, 48, 38, ${(scratch * 0.85).toFixed(2)})`;
        ctx.lineCap = 'round';
        for (let s = 0; s < 4; s += 1) {
          ctx.lineWidth = 3.5 - s * 0.5;
          ctx.beginPath();
          const sx = w * (0.28 + s * 0.08);
          const sy = h * 0.16;
          ctx.moveTo(sx, sy);
          ctx.quadraticCurveTo(sx + 65, sy + h * 0.25, sx + 140 + s * 18, sy + h * 0.52);
          ctx.stroke();
        }
        ctx.restore();
      }

      // 5. Closing eyelids (black organic curved arcs) driven by blinkOpen in playing mode
      if (currentScreen === 'playing' && currentAct <= 3 && blinkOpen < 0.96) {
        const closedRatio = Math.max(0, Math.min(1, 1 - blinkOpen));
        const lidHeight = h * 0.52 * closedRatio;

        ctx.fillStyle = 'rgba(8, 7, 5, 0.96)';
        // Upper lid
        ctx.beginPath();
        ctx.moveTo(0, 0);
        ctx.lineTo(w, 0);
        ctx.lineTo(w, lidHeight * 0.82);
        ctx.quadraticCurveTo(w * 0.5, lidHeight * 1.25, 0, lidHeight * 0.82);
        ctx.closePath();
        ctx.fill();

        // Lower lid
        ctx.beginPath();
        ctx.moveTo(0, h);
        ctx.lineTo(w, h);
        ctx.lineTo(w, h - lidHeight * 0.72);
        ctx.quadraticCurveTo(w * 0.5, h - lidHeight * 1.15, 0, h - lidHeight * 0.72);
        ctx.closePath();
        ctx.fill();
      }

      rafId = requestAnimationFrame(frame);
    };

    rafId = requestAnimationFrame(frame);
    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('resize', resize);
    };
  }, [exhaustionRef, blinkOpenRef, scratchFlashRef, realityActiveRef, pointerRef]);

  return (
    <canvas
      ref={canvasRef}
      data-testid="atmosphere-canvas"
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-30"
    />
  );
}
