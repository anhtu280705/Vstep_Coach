import React, { useEffect, useRef, useState } from 'react';
import { useApp } from '../../context/AppContext';
import shinSprite from '../../assets/shin-sleepy.png';

const SPRITE_W = 84;
const SPRITE_H = 104;
const VIEWPORT_PAD = 18;
const CURSOR_OFFSET = 76;
const MAX_SPEED = 115; // Calm, unhurried sleepy shuffle (px/s)

function clamp(v: number, lo: number, hi: number): number {
  return Math.max(lo, Math.min(hi, v));
}

/**
 * Sleepy 2D Shin-chan companion holding his frilly pillow, gently shuffling
 * toward the user's cursor with smooth waddle, squash-and-stretch, click hops,
 * and drowsy Zzz pauses. Toggleable via `settings.showDragon`.
 */
export const ShinCompanion: React.FC = () => {
  const { state } = useApp();
  const showCompanion = state.settings.showDragon;

  const actorRef = useRef<HTMLDivElement | null>(null);
  const spriteWrapRef = useRef<HTMLDivElement | null>(null);
  const shadowRef = useRef<HTMLDivElement | null>(null);

  const [isDozing, setIsDozing] = useState(false);

  useEffect(() => {
    if (!showCompanion) return undefined;

    let vw = window.innerWidth;
    let vh = window.innerHeight;

    const pos = {
      x: clamp(vw - 150, VIEWPORT_PAD, Math.max(VIEWPORT_PAD, vw - SPRITE_W - VIEWPORT_PAD)),
      y: clamp(vh - 160, VIEWPORT_PAD, Math.max(VIEWPORT_PAD, vh - SPRITE_H - VIEWPORT_PAD)),
    };
    const vel = { x: 0, y: 0 };
    const pointer = {
      x: pos.x + SPRITE_W * 0.5 - 90,
      y: pos.y + SPRITE_H * 0.6,
      lastMoveAt: performance.now() - 3000,
    };

    let idleTarget = { x: pos.x, y: pos.y };
    let nextIdleSwitch = 0;

    let facingTarget = 1;
    let facingScaleX = 1;
    let waddlePhase = 0;
    let breathPhase = 0;
    let hopY = 0;
    let hopVy = 0;
    let squash = 1;
    let dozeState = false;
    let lastTime = performance.now();
    let rafId = 0;

    setIsDozing(false);

    const onPointerMove = (e: PointerEvent) => {
      pointer.x = e.clientX;
      pointer.y = e.clientY;
      pointer.lastMoveAt = performance.now();
    };

    const onPointerDown = (e: PointerEvent) => {
      pointer.x = e.clientX;
      pointer.y = e.clientY;
      pointer.lastMoveAt = performance.now();
      if (hopY <= 1) {
        hopVy = 150;
        squash = 1.1;
      }
    };

    const onResize = () => {
      vw = window.innerWidth;
      vh = window.innerHeight;
      pos.x = clamp(pos.x, VIEWPORT_PAD, Math.max(VIEWPORT_PAD, vw - SPRITE_W - VIEWPORT_PAD));
      pos.y = clamp(pos.y, VIEWPORT_PAD, Math.max(VIEWPORT_PAD, vh - SPRITE_H - VIEWPORT_PAD));
    };

    window.addEventListener('pointermove', onPointerMove, { passive: true });
    window.addEventListener('pointerdown', onPointerDown, { passive: true });
    window.addEventListener('resize', onResize);

    const tick = (now: number) => {
      const dt = Math.min(0.05, Math.max(0.001, (now - lastTime) / 1000));
      lastTime = now;

      const cx = pos.x + SPRITE_W * 0.5;
      const cy = pos.y + SPRITE_H * 0.6;
      const idleSeconds = (now - pointer.lastMoveAt) / 1000;

      let goalX: number;
      let goalY: number;

      if (idleSeconds > 12) {
        if (now >= nextIdleSwitch) {
          idleTarget = {
            x: VIEWPORT_PAD + Math.random() * Math.max(40, vw - SPRITE_W - VIEWPORT_PAD * 2),
            y: VIEWPORT_PAD + Math.random() * Math.max(40, vh - SPRITE_H - VIEWPORT_PAD * 2),
          };
          nextIdleSwitch = now + 6000 + Math.random() * 3500;
        }
        goalX = idleTarget.x;
        goalY = idleTarget.y;
      } else {
        const dxToCursor = cx - pointer.x;
        const dyToCursor = cy - pointer.y;
        const dToCursor = Math.hypot(dxToCursor, dyToCursor) || 1;
        const anchorX = pointer.x + (dxToCursor / dToCursor) * CURSOR_OFFSET;
        const anchorY = pointer.y + (dyToCursor / dToCursor) * CURSOR_OFFSET;
        goalX = clamp(
          anchorX - SPRITE_W * 0.5,
          VIEWPORT_PAD,
          Math.max(VIEWPORT_PAD, vw - SPRITE_W - VIEWPORT_PAD)
        );
        goalY = clamp(
          anchorY - SPRITE_H * 0.6,
          VIEWPORT_PAD,
          Math.max(VIEWPORT_PAD, vh - SPRITE_H - VIEWPORT_PAD)
        );
      }

      const toGoalX = goalX - pos.x;
      const toGoalY = goalY - pos.y;
      const distGoal = Math.hypot(toGoalX, toGoalY);

      const desiredSpeed = distGoal < 8 ? 0 : Math.min(MAX_SPEED, distGoal * 1.35);
      const desiredVx = distGoal > 0.001 ? (toGoalX / distGoal) * desiredSpeed : 0;
      const desiredVy = distGoal > 0.001 ? (toGoalY / distGoal) * desiredSpeed : 0;

      const accelSmooth = 1 - Math.exp(-4.8 * dt);
      vel.x += (desiredVx - vel.x) * accelSmooth;
      vel.y += (desiredVy - vel.y) * accelSmooth;

      pos.x = clamp(
        pos.x + vel.x * dt,
        VIEWPORT_PAD,
        Math.max(VIEWPORT_PAD, vw - SPRITE_W - VIEWPORT_PAD)
      );
      pos.y = clamp(
        pos.y + vel.y * dt,
        VIEWPORT_PAD,
        Math.max(VIEWPORT_PAD, vh - SPRITE_H - VIEWPORT_PAD)
      );

      const speed = Math.hypot(vel.x, vel.y);
      const speedRatio = clamp(speed / MAX_SPEED, 0, 1);
      const isMoving = speed > 10;
      const nextDoze = !isMoving && idleSeconds > 2.5;
      if (nextDoze !== dozeState) {
        dozeState = nextDoze;
        setIsDozing(nextDoze);
      }

      // Smooth facing direction toward horizontal velocity
      if (vel.x > 14) facingTarget = 1;
      else if (vel.x < -14) facingTarget = -1;
      facingScaleX += (facingTarget - facingScaleX) * (1 - Math.exp(-10 * dt));

      // Gentle click hop + squash-and-stretch
      if (hopY > 0 || hopVy !== 0) {
        hopVy -= 640 * dt;
        hopY += hopVy * dt;
        if (hopY <= 0) {
          hopY = 0;
          hopVy = 0;
          squash = 0.9;
        }
      }
      squash += (1 - squash) * (1 - Math.exp(-11 * dt));

      // Continuous gait & breathing cycles
      waddlePhase += dt * (2.2 + speedRatio * 5.2);
      breathPhase += dt * (nextDoze ? 1.7 : 2.6);

      const stepLift = Math.abs(Math.sin(waddlePhase)) * 5 * speedRatio;
      const waddleTilt = Math.sin(waddlePhase) * 6.5 * speedRatio;
      const leanTilt = clamp(vel.x / 35, -4, 4);
      const breathScaleY = 1 + Math.sin(breathPhase) * (nextDoze ? 0.025 : 0.014);
      const scaleY = squash * breathScaleY;
      const scaleX = (1 / Math.sqrt(squash)) * facingScaleX;

      if (actorRef.current) {
        actorRef.current.style.transform = `translate3d(${pos.x.toFixed(1)}px, ${pos.y.toFixed(
          1
        )}px, 0)`;
      }

      if (spriteWrapRef.current) {
        spriteWrapRef.current.style.transform = `translateY(${(
          -hopY - stepLift
        ).toFixed(1)}px) rotate(${(waddleTilt + leanTilt).toFixed(2)}deg) scale(${scaleX.toFixed(
          3
        )}, ${scaleY.toFixed(3)})`;
      }

      if (shadowRef.current) {
        const sScale = clamp(1 - hopY / 90 - stepLift / 40, 0.65, 1);
        const sOp = clamp(1 - hopY / 75, 0.35, 1);
        shadowRef.current.style.transform = `translateX(-50%) scale(${sScale.toFixed(3)})`;
        shadowRef.current.style.opacity = sOp.toFixed(2);
      }

      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('pointerdown', onPointerDown);
      window.removeEventListener('resize', onResize);
    };
  }, [showCompanion]);

  if (!showCompanion) return null;

  return (
    <div
      ref={actorRef}
      aria-hidden="true"
      style={{ width: SPRITE_W, height: SPRITE_H, willChange: 'transform' }}
      className="fixed top-0 left-0 pointer-events-none z-20 select-none"
    >
      <style>{`
        @keyframes shin-zzz {
          0% { opacity: 0; transform: translate(0px, 6px) scale(0.78); }
          25% { opacity: 0.92; }
          100% { opacity: 0; transform: translate(10px, -18px) scale(1.1); }
        }
        .shin-z1 { animation: shin-zzz 2.5s ease-out infinite; }
        .shin-z2 { animation: shin-zzz 2.5s ease-out 0.95s infinite; }
      `}</style>

      {isDozing && (
        <div className="absolute -top-2 right-1 flex items-center gap-0.5 font-mono font-semibold text-[var(--text-muted)]">
          <span className="shin-z1 text-[11px] leading-none">z</span>
          <span className="shin-z2 text-[14px] leading-none">Z</span>
        </div>
      )}

      {/* Ground contact shadow */}
      <div
        ref={shadowRef}
        style={{ transform: 'translateX(-50%)' }}
        className="absolute bottom-0.5 left-1/2 w-14 h-2.5 rounded-full bg-black/25 dark:bg-black/50 blur-[2px]"
      />

      {/* Animated 2D sprite */}
      <div
        ref={spriteWrapRef}
        style={{ transformOrigin: '50% 92%', willChange: 'transform' }}
        className="w-full h-full pt-1 pb-1.5"
      >
        <img
          src={shinSprite}
          alt=""
          draggable={false}
          className="w-full h-full object-contain drop-shadow-[0_2px_6px_rgba(0,0,0,0.28)]"
        />
      </div>
    </div>
  );
};
