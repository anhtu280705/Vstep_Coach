import React, { useEffect, useRef, useState } from 'react';
import { useApp } from '../../context/AppContext';
import shinBody from '../../assets/shin-body.png';
import shinArm from '../../assets/shin-arm.png';
import shinFootL from '../../assets/shin-foot-l.png';
import shinFootR from '../../assets/shin-foot-r.png';

const SPRITE_W = 84;
const SPRITE_H = 104;
const VIEWPORT_PAD = 18;
const CURSOR_OFFSET = 72;
const WANDER_SPEED = 74; // Calm autonomous stroll across screen (px/s)
const FOLLOW_SPEED = 112; // Unhurried shuffle toward cursor (px/s)

function clamp(v: number, lo: number, hi: number): number {
  return Math.max(lo, Math.min(hi, v));
}

function pickScreenWaypoint(curX: number, curY: number, vw: number, vh: number) {
  const minX = VIEWPORT_PAD;
  const maxX = Math.max(minX + 40, vw - SPRITE_W - VIEWPORT_PAD);
  const minY = VIEWPORT_PAD;
  const maxY = Math.max(minY + 40, vh - SPRITE_H - VIEWPORT_PAD);
  const minDist = Math.min(240, Math.max(120, vw * 0.35));

  for (let i = 0; i < 8; i++) {
    const x = minX + Math.random() * (maxX - minX);
    const y = minY + Math.random() * (maxY - minY);
    if (Math.hypot(x - curX, y - curY) >= minDist) {
      return { x, y };
    }
  }
  return {
    x: minX + Math.random() * (maxX - minX),
    y: minY + Math.random() * (maxY - minY),
  };
}

/**
 * Sleepy 2D Shin-chan companion with articulated arm & feet layers.
 * Autonomously wanders across the full viewport and smoothly switches to
 * following the cursor whenever the mouse moves, then resumes roaming.
 */
export const ShinCompanion: React.FC = () => {
  const { state } = useApp();
  const showCompanion = state.settings.showDragon;

  const actorRef = useRef<HTMLDivElement | null>(null);
  const spriteWrapRef = useRef<HTMLDivElement | null>(null);
  const shadowRef = useRef<HTMLDivElement | null>(null);
  const armRef = useRef<HTMLImageElement | null>(null);
  const footLRef = useRef<HTMLImageElement | null>(null);
  const footRRef = useRef<HTMLImageElement | null>(null);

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
      x: pos.x + SPRITE_W * 0.5,
      y: pos.y + SPRITE_H * 0.6,
      lastMoveAt: 0,
    };

    let mode: 'wander' | 'follow' | 'pause' = 'wander';
    let wanderTarget = pickScreenWaypoint(pos.x, pos.y, vw, vh);
    let pauseUntil = 0;

    let facingTarget = wanderTarget.x >= pos.x ? 1 : -1;
    let facingScaleX = facingTarget;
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
      if (Math.hypot(e.clientX - pointer.x, e.clientY - pointer.y) > 10) {
        pointer.x = e.clientX;
        pointer.y = e.clientY;
        pointer.lastMoveAt = performance.now();
        mode = 'follow';
      }
    };

    const onPointerDown = (e: PointerEvent) => {
      pointer.x = e.clientX;
      pointer.y = e.clientY;
      pointer.lastMoveAt = performance.now();
      mode = 'follow';
      if (hopY <= 1) {
        hopVy = 155;
        squash = 1.1;
      }
    };

    const onResize = () => {
      vw = window.innerWidth;
      vh = window.innerHeight;
      pos.x = clamp(pos.x, VIEWPORT_PAD, Math.max(VIEWPORT_PAD, vw - SPRITE_W - VIEWPORT_PAD));
      pos.y = clamp(pos.y, VIEWPORT_PAD, Math.max(VIEWPORT_PAD, vh - SPRITE_H - VIEWPORT_PAD));
      wanderTarget = {
        x: clamp(wanderTarget.x, VIEWPORT_PAD, Math.max(VIEWPORT_PAD, vw - SPRITE_W - VIEWPORT_PAD)),
        y: clamp(wanderTarget.y, VIEWPORT_PAD, Math.max(VIEWPORT_PAD, vh - SPRITE_H - VIEWPORT_PAD)),
      };
    };

    window.addEventListener('pointermove', onPointerMove, { passive: true });
    window.addEventListener('pointerdown', onPointerDown, { passive: true });
    window.addEventListener('resize', onResize);

    const tick = (now: number) => {
      const dt = Math.min(0.05, Math.max(0.001, (now - lastTime) / 1000));
      lastTime = now;

      if (mode === 'follow' && now - pointer.lastMoveAt > 2200) {
        wanderTarget = pickScreenWaypoint(pos.x, pos.y, vw, vh);
        mode = 'wander';
      }

      let goalX = pos.x;
      let goalY = pos.y;
      let maxAllowedSpeed = WANDER_SPEED;

      if (mode === 'follow') {
        const cx = pos.x + SPRITE_W * 0.5;
        const cy = pos.y + SPRITE_H * 0.6;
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
        maxAllowedSpeed = FOLLOW_SPEED;
      } else if (mode === 'wander') {
        goalX = wanderTarget.x;
        goalY = wanderTarget.y;
        maxAllowedSpeed = WANDER_SPEED;
        if (Math.hypot(goalX - pos.x, goalY - pos.y) < 10) {
          mode = 'pause';
          pauseUntil = now + 1400 + Math.random() * 1100;
        }
      } else {
        // 'pause': brief sleepy rest before picking next full-screen spot
        if (now >= pauseUntil) {
          wanderTarget = pickScreenWaypoint(pos.x, pos.y, vw, vh);
          mode = 'wander';
        }
      }

      const toGoalX = goalX - pos.x;
      const toGoalY = goalY - pos.y;
      const distGoal = Math.hypot(toGoalX, toGoalY);

      const desiredSpeed =
        mode === 'pause' || distGoal < 6
          ? 0
          : Math.min(maxAllowedSpeed, distGoal * 1.45);
      const desiredVx = distGoal > 0.001 ? (toGoalX / distGoal) * desiredSpeed : 0;
      const desiredVy = distGoal > 0.001 ? (toGoalY / distGoal) * desiredSpeed : 0;

      const accelSmooth = 1 - Math.exp(-5.0 * dt);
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
      const speedRatio = clamp(speed / FOLLOW_SPEED, 0, 1);
      const nextDoze = mode === 'pause' && speed < 8;
      if (nextDoze !== dozeState) {
        dozeState = nextDoze;
        setIsDozing(nextDoze);
      }

      // Smooth facing flip
      if (vel.x > 10) facingTarget = 1;
      else if (vel.x < -10) facingTarget = -1;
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
      waddlePhase += dt * (2.2 + speedRatio * 6.4);
      breathPhase += dt * (nextDoze ? 1.8 : 2.6);

      const stride = Math.sin(waddlePhase) * speedRatio;
      const liftL = Math.max(0, Math.sin(waddlePhase)) * 5.2 * speedRatio;
      const liftR = Math.max(0, -Math.sin(waddlePhase)) * 5.2 * speedRatio;
      const stepLift = Math.abs(Math.sin(waddlePhase)) * 3.8 * speedRatio;
      const waddleTilt = Math.sin(waddlePhase) * 4.5 * speedRatio;
      const leanTilt = clamp(vel.x / 40, -3.5, 3.5);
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

      // Articulated foot steps + arm swing
      if (footLRef.current) {
        footLRef.current.style.transform = `translate(${(stride * 3.8).toFixed(
          1
        )}px, ${(-liftL).toFixed(1)}px) rotate(${(-stride * 22).toFixed(1)}deg)`;
      }
      if (footRRef.current) {
        footRRef.current.style.transform = `translate(${(-stride * 3.8).toFixed(
          1
        )}px, ${(-liftR).toFixed(1)}px) rotate(${(stride * 22).toFixed(1)}deg)`;
      }
      if (armRef.current) {
        const armRot = stride * 24 + Math.sin(breathPhase) * 3 - (hopY > 1 ? 26 : 0);
        armRef.current.style.transform = `rotate(${armRot.toFixed(1)}deg)`;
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

      {/* Layered 2D Puppet */}
      <div
        ref={spriteWrapRef}
        style={{ transformOrigin: '50% 92%', willChange: 'transform' }}
        className="relative w-full h-full pt-1 pb-1.5"
      >
        <img
          ref={footLRef}
          src={shinFootL}
          alt=""
          draggable={false}
          style={{ transformOrigin: '37.4% 94.2%', willChange: 'transform' }}
          className="absolute inset-0 w-full h-full pt-1 pb-1.5 object-contain z-0"
        />
        <img
          ref={footRRef}
          src={shinFootR}
          alt=""
          draggable={false}
          style={{ transformOrigin: '72.2% 92.9%', willChange: 'transform' }}
          className="absolute inset-0 w-full h-full pt-1 pb-1.5 object-contain z-0"
        />
        <img
          ref={armRef}
          src={shinArm}
          alt=""
          draggable={false}
          style={{ transformOrigin: '86.1% 60.4%', willChange: 'transform' }}
          className="absolute inset-0 w-full h-full pt-1 pb-1.5 object-contain z-0"
        />
        <img
          src={shinBody}
          alt=""
          draggable={false}
          className="relative w-full h-full object-contain z-10 drop-shadow-[0_2px_6px_rgba(0,0,0,0.28)]"
        />
      </div>
    </div>
  );
};
