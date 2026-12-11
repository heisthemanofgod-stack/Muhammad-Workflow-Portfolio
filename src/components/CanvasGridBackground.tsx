import { useEffect, useRef } from 'react';
import type { MotionValue } from 'motion/react';

interface CanvasGridBackgroundProps {
  isDark: boolean;
  camX: MotionValue<number>;
  camY: MotionValue<number>;
  camZoom: MotionValue<number>;
}

interface Ripple {
  x: number;
  y: number;
  radius: number;
  maxRadius: number;
  alpha: number;
}

export function CanvasGridBackground({
  isDark,
  camX,
  camY,
  camZoom,
}: CanvasGridBackgroundProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const isDarkRef = useRef(isDark);
  const kickRef = useRef<(() => void) | null>(null);

  useEffect(() => {
    isDarkRef.current = isDark;
    kickRef.current?.();
  }, [isDark]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let width = window.innerWidth;
    let height = window.innerHeight;
    let rafId = 0;

    const pointer = {
      active: false,
      x: -5000,
      y: -5000,
      targetX: -5000,
      targetY: -5000,
      alpha: 0,
    };

    const prevCam = {
      initialized: false,
      x: camX.get(),
      y: camY.get(),
    };
    let motionEnergy = 0;
    const travelVec = { x: 0, y: -1 };
    const ripples: Ripple[] = [];

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = window.innerWidth;
      height = window.innerHeight;
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    const drawWorldFrame = (allowMotionFx: boolean) => {
      const dark = isDarkRef.current;
      const cx = camX.get();
      const cy = camY.get();
      const cz = Math.max(0.1, camZoom.get());

      ctx.clearRect(0, 0, width, height);

      // Adaptive world-locked blueprint step so zoom-out stays clean and crisp
      let baseUnit = 44;
      while (baseUnit * cz < 24) baseUnit *= 2;
      while (baseUnit * cz > 112) baseUnit *= 0.5;
      const step = baseUnit * cz;
      const majorStep = step * 4;

      const offX = ((cx % step) + step) % step;
      const offY = ((cy % step) + step) % step;
      const mOffX = ((cx % majorStep) + majorStep) % majorStep;
      const mOffY = ((cy % majorStep) + majorStep) % majorStep;

      // Layer 1: Deep parallax spatial dot matrix (moves at 0.42x camera speed for 3D depth)
      const pStep = Math.max(28, 56 * Math.sqrt(cz));
      const pOffX = (((cx * 0.42) % pStep) + pStep) % pStep;
      const pOffY = (((cy * 0.42) % pStep) + pStep) % pStep;
      ctx.fillStyle = dark ? 'rgba(255, 255, 255, 0.07)' : 'rgba(30, 32, 37, 0.08)';
      for (let x = pOffX; x <= width; x += pStep) {
        for (let y = pOffY; y <= height; y += pStep) {
          ctx.fillRect(Math.round(x) - 0.5, Math.round(y) - 0.5, 1.5, 1.5);
        }
      }

      // Layer 2: World-locked minor blueprint grid
      ctx.lineWidth = 1;
      ctx.strokeStyle = dark ? 'rgba(255, 255, 255, 0.04)' : 'rgba(30, 32, 37, 0.05)';
      ctx.beginPath();
      for (let x = offX; x <= width; x += step) {
        const px = Math.round(x) + 0.5;
        ctx.moveTo(px, 0);
        ctx.lineTo(px, height);
      }
      for (let y = offY; y <= height; y += step) {
        const py = Math.round(y) + 0.5;
        ctx.moveTo(0, py);
        ctx.lineTo(width, py);
      }
      ctx.stroke();

      // Major structural grid lines
      ctx.strokeStyle = dark ? 'rgba(255, 255, 255, 0.08)' : 'rgba(30, 32, 37, 0.085)';
      ctx.beginPath();
      for (let x = mOffX; x <= width; x += majorStep) {
        const px = Math.round(x) + 0.5;
        ctx.moveTo(px, 0);
        ctx.lineTo(px, height);
      }
      for (let y = mOffY; y <= height; y += majorStep) {
        const py = Math.round(y) + 0.5;
        ctx.moveTo(0, py);
        ctx.lineTo(width, py);
      }
      ctx.stroke();

      // Layer 3: Cursor spotlight reveal over world-locked grid
      if (allowMotionFx && pointer.alpha > 0.01) {
        const glow = ctx.createRadialGradient(pointer.x, pointer.y, 0, pointer.x, pointer.y, 240);
        if (dark) {
          glow.addColorStop(0, `rgba(250, 204, 21, ${0.095 * pointer.alpha})`);
          glow.addColorStop(0.5, `rgba(234, 179, 8, ${0.03 * pointer.alpha})`);
          glow.addColorStop(1, 'rgba(250, 204, 21, 0)');
        } else {
          glow.addColorStop(0, `rgba(234, 179, 8, ${0.11 * pointer.alpha})`);
          glow.addColorStop(0.5, `rgba(250, 204, 21, ${0.04 * pointer.alpha})`);
          glow.addColorStop(1, 'rgba(250, 204, 21, 0)');
        }
        ctx.fillStyle = glow;
        ctx.beginPath();
        ctx.arc(pointer.x, pointer.y, 240, 0, Math.PI * 2);
        ctx.fill();

        ctx.save();
        ctx.beginPath();
        ctx.arc(pointer.x, pointer.y, 200, 0, Math.PI * 2);
        ctx.clip();

        const gridGlow = ctx.createRadialGradient(pointer.x, pointer.y, 8, pointer.x, pointer.y, 200);
        if (dark) {
          gridGlow.addColorStop(0, `rgba(250, 204, 21, ${0.28 * pointer.alpha})`);
          gridGlow.addColorStop(1, 'rgba(250, 204, 21, 0)');
        } else {
          gridGlow.addColorStop(0, `rgba(202, 138, 4, ${0.26 * pointer.alpha})`);
          gridGlow.addColorStop(1, 'rgba(202, 138, 4, 0)');
        }
        ctx.strokeStyle = gridGlow;
        ctx.lineWidth = 1;
        ctx.beginPath();
        for (let x = offX; x <= width; x += step) {
          const px = Math.round(x) + 0.5;
          if (Math.abs(px - pointer.x) <= 205) {
            ctx.moveTo(px, Math.max(0, pointer.y - 205));
            ctx.lineTo(px, Math.min(height, pointer.y + 205));
          }
        }
        for (let y = offY; y <= height; y += step) {
          const py = Math.round(y) + 0.5;
          if (Math.abs(py - pointer.y) <= 205) {
            ctx.moveTo(Math.max(0, pointer.x - 205), py);
            ctx.lineTo(Math.min(width, pointer.x + 205), py);
          }
        }
        ctx.stroke();
        ctx.restore();
      }

      // Click ripples
      if (allowMotionFx) {
        for (let i = ripples.length - 1; i >= 0; i--) {
          const r = ripples[i];
          r.radius += (r.maxRadius - r.radius) * 0.08 + 1.6;
          r.alpha *= 0.92;
          if (r.alpha < 0.02 || r.radius >= r.maxRadius) {
            ripples.splice(i, 1);
          } else {
            ctx.strokeStyle = dark
              ? `rgba(250, 204, 21, ${r.alpha * 0.35})`
              : `rgba(202, 138, 4, ${r.alpha * 0.38})`;
            ctx.lineWidth = 1.25;
            ctx.beginPath();
            ctx.arc(r.x, r.y, r.radius, 0, Math.PI * 2);
            ctx.stroke();
          }
        }
      }
    };

    const render = () => {
      if (prefersReducedMotion) {
        drawWorldFrame(false);
        rafId = 0;
        return;
      }

      const cx = camX.get();
      const cy = camY.get();
      const dvx = prevCam.initialized ? cx - prevCam.x : 0;
      const dvy = prevCam.initialized ? cy - prevCam.y : 0;
      prevCam.x = cx;
      prevCam.y = cy;
      prevCam.initialized = true;

      const speed = Math.hypot(dvx, dvy);
      if (speed > 0.35) {
        motionEnergy = Math.min(1, motionEnergy * 0.78 + Math.min(1, speed / 34) * 0.38);
        if (speed > 0.6) {
          travelVec.x = dvx / speed;
          travelVec.y = dvy / speed;
        }
      } else {
        motionEnergy *= 0.86;
        if (motionEnergy < 0.01) motionEnergy = 0;
      }

      if (pointer.active) {
        if (pointer.x < -2000) {
          pointer.x = pointer.targetX;
          pointer.y = pointer.targetY;
        } else {
          pointer.x += (pointer.targetX - pointer.x) * 0.16;
          pointer.y += (pointer.targetY - pointer.y) * 0.16;
        }
        pointer.alpha += (1 - pointer.alpha) * 0.14;
      } else {
        pointer.alpha += (0 - pointer.alpha) * 0.07;
      }

      drawWorldFrame(true);

      if (pointer.active || pointer.alpha > 0.01 || ripples.length > 0 || motionEnergy > 0.015) {
        rafId = window.requestAnimationFrame(render);
      } else {
        rafId = 0;
      }
    };

    const kick = () => {
      if (!rafId) {
        rafId = window.requestAnimationFrame(render);
      }
    };
    kickRef.current = kick;

    const unsubX = camX.on('change', kick);
    const unsubY = camY.on('change', kick);
    const unsubZ = camZoom.on('change', kick);

    const onPointerMove = (e: PointerEvent) => {
      if (prefersReducedMotion) return;
      pointer.targetX = e.clientX;
      pointer.targetY = e.clientY;
      pointer.active = true;
      kick();
    };

    const onPointerDown = (e: PointerEvent) => {
      if (prefersReducedMotion) return;
      ripples.push({
        x: e.clientX,
        y: e.clientY,
        radius: 8,
        maxRadius: 155,
        alpha: 0.65,
      });
      kick();
    };

    const onLeave = () => {
      pointer.active = false;
      kick();
    };

    const onResize = () => {
      resize();
      if (!rafId) drawWorldFrame(!prefersReducedMotion);
    };

    resize();
    drawWorldFrame(!prefersReducedMotion);

    window.addEventListener('resize', onResize);
    window.addEventListener('pointermove', onPointerMove, { passive: true });
    window.addEventListener('pointerdown', onPointerDown, { passive: true });
    document.addEventListener('mouseleave', onLeave);

    return () => {
      kickRef.current = null;
      if (rafId) window.cancelAnimationFrame(rafId);
      unsubX();
      unsubY();
      unsubZ();
      window.removeEventListener('resize', onResize);
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('pointerdown', onPointerDown);
      document.removeEventListener('mouseleave', onLeave);
    };
  }, [camX, camY, camZoom]);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-0 block"
    />
  );
}
