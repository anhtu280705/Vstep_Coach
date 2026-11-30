import React, { useEffect, useRef, useState } from 'react';
import { useApp } from '../../context/AppContext';

const SPRITE_W = 84;
const SPRITE_H = 102;
const VIEWPORT_PAD = 48;
const WALK_SPEED = 42; // px per second (unhurried sleepy shuffle)

interface Waypoint {
  x: number;
  y: number;
}

function clamp(val: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, val));
}

function pickWaypoint(curX: number, curY: number): Waypoint {
  const vw = typeof window !== 'undefined' ? window.innerWidth : 1280;
  const vh = typeof window !== 'undefined' ? window.innerHeight : 720;

  const minX = VIEWPORT_PAD;
  const maxX = Math.max(minX + 40, vw - SPRITE_W - VIEWPORT_PAD);
  const minY = VIEWPORT_PAD + 20;
  const maxY = Math.max(minY + 40, vh - SPRITE_H - VIEWPORT_PAD);

  // Try a few times to pick a waypoint at least 110px away so Shin visibly strolls
  for (let i = 0; i < 6; i++) {
    const x = minX + Math.random() * (maxX - minX);
    const y = minY + Math.random() * (maxY - minY);
    if (Math.hypot(x - curX, y - curY) >= 110) {
      return { x, y };
    }
  }
  return {
    x: minX + Math.random() * (maxX - minX),
    y: minY + Math.random() * (maxY - minY),
  };
}

/**
 * Sleepy Shin-chan companion holding a frilly pillow who shuffles around the
 * viewport and occasionally pauses to doze. Toggleable via `settings.showDragon`.
 */
export const ShinCompanion: React.FC = () => {
  const { state } = useApp();
  const showCompanion = state.settings.showDragon;

  const actorRef = useRef<HTMLDivElement | null>(null);
  const bodyRef = useRef<HTMLDivElement | null>(null);
  const leftFootRef = useRef<SVGGElement | null>(null);
  const rightFootRef = useRef<SVGGElement | null>(null);

  const [isDozing, setIsDozing] = useState(false);

  useEffect(() => {
    if (!showCompanion) return undefined;

    const vw = window.innerWidth;
    const vh = window.innerHeight;

    const pos = {
      x: clamp(vw - 150, VIEWPORT_PAD, Math.max(VIEWPORT_PAD, vw - SPRITE_W - VIEWPORT_PAD)),
      y: clamp(vh - 160, VIEWPORT_PAD, Math.max(VIEWPORT_PAD, vh - SPRITE_H - VIEWPORT_PAD)),
    };
    let target = pickWaypoint(pos.x, pos.y);
    let facing = target.x >= pos.x ? -1 : 1; // Artwork faces right by default? Artwork cheek faces right, pillow on left -> 1 faces right-ish
    let mode: 'walk' | 'doze' = 'walk';
    let dozeUntil = 0;
    let walkPhase = 0;
    let lastTime = performance.now();
    let rafId = 0;

    setIsDozing(false);

    const handleResize = () => {
      pos.x = clamp(
        pos.x,
        VIEWPORT_PAD,
        Math.max(VIEWPORT_PAD, window.innerWidth - SPRITE_W - VIEWPORT_PAD)
      );
      pos.y = clamp(
        pos.y,
        VIEWPORT_PAD,
        Math.max(VIEWPORT_PAD, window.innerHeight - SPRITE_H - VIEWPORT_PAD)
      );
    };
    window.addEventListener('resize', handleResize);

    const tick = (now: number) => {
      const dt = Math.min(0.05, Math.max(0.001, (now - lastTime) / 1000));
      lastTime = now;

      let bobY = 0;
      let tiltDeg = 0;
      let leftFootLift = 0;
      let rightFootLift = 0;

      if (mode === 'walk') {
        const dx = target.x - pos.x;
        const dy = target.y - pos.y;
        const dist = Math.hypot(dx, dy);

        if (dist < 6) {
          mode = 'doze';
          dozeUntil = now + 2600 + Math.random() * 2200;
          setIsDozing(true);
        } else {
          const step = Math.min(dist, WALK_SPEED * dt);
          pos.x += (dx / dist) * step;
          pos.y += (dy / dist) * step;

          if (Math.abs(dx) > 4) {
            facing = dx >= 0 ? 1 : -1;
          }

          walkPhase += dt * 7.5;
          const stride = Math.sin(walkPhase);
          bobY = -Math.abs(stride) * 2.5;
          tiltDeg = stride * 2.6;
          leftFootLift = Math.max(0, stride) * 3.2;
          rightFootLift = Math.max(0, -stride) * 3.2;
        }
      } else {
        // Gentle breathing sway while dozing
        walkPhase += dt * 2.2;
        bobY = Math.sin(walkPhase) * 1.2;
        tiltDeg = Math.sin(walkPhase * 0.7) * 1.6;

        if (now >= dozeUntil) {
          target = pickWaypoint(pos.x, pos.y);
          mode = 'walk';
          setIsDozing(false);
        }
      }

      if (actorRef.current) {
        actorRef.current.style.transform = `translate3d(${pos.x.toFixed(1)}px, ${(
          pos.y + bobY
        ).toFixed(1)}px, 0)`;
      }
      if (bodyRef.current) {
        bodyRef.current.style.transform = `scaleX(${facing}) rotate(${tiltDeg.toFixed(
          2
        )}deg)`;
      }
      if (leftFootRef.current) {
        leftFootRef.current.setAttribute(
          'transform',
          `translate(0, ${(-leftFootLift).toFixed(2)})`
        );
      }
      if (rightFootRef.current) {
        rightFootRef.current.setAttribute(
          'transform',
          `translate(0, ${(-rightFootLift).toFixed(2)})`
        );
      }

      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('resize', handleResize);
    };
  }, [showCompanion]);

  if (!showCompanion) return null;

  return (
    <div
      aria-hidden="true"
      className="fixed inset-0 pointer-events-none z-20 overflow-hidden select-none"
    >
      <style>{`
        @keyframes shin-zzz {
          0% { opacity: 0; transform: translate(0px, 6px) scale(0.75); }
          25% { opacity: 0.9; }
          100% { opacity: 0; transform: translate(8px, -18px) scale(1.1); }
        }
        .shin-z1 { animation: shin-zzz 2.4s ease-out infinite; }
        .shin-z2 { animation: shin-zzz 2.4s ease-out 0.9s infinite; }
      `}</style>

      <div
        ref={actorRef}
        style={{
          width: SPRITE_W,
          height: SPRITE_H,
          willChange: 'transform',
        }}
        className="relative"
      >
        {/* Sleepy Zzz bubbles when pausing */}
        {isDozing && (
          <div className="absolute -top-3 right-1 pointer-events-none flex items-center gap-0.5 font-mono font-semibold text-[var(--text-muted)]">
            <span className="shin-z1 text-[11px] leading-none">z</span>
            <span className="shin-z2 text-[14px] leading-none">Z</span>
          </div>
        )}

        {/* Ground shadow */}
        <div
          className="absolute bottom-1 left-1/2 -translate-x-1/2 w-14 h-2.5 rounded-full bg-black/20 dark:bg-black/45 blur-[2px]"
        />

        <div
          ref={bodyRef}
          style={{
            width: SPRITE_W,
            height: SPRITE_H,
            transformOrigin: '50% 85%',
          }}
        >
          <svg
            viewBox="0 0 110 128"
            width={SPRITE_W}
            height={SPRITE_H}
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
          >
            {/* Bare feet */}
            <g ref={leftFootRef}>
              <path
                d="M 38 112 C 36 118, 34 122, 37 123 C 41 124, 45 119, 45 112 Z"
                fill="#f8c9a8"
                stroke="#1f1f23"
                strokeWidth="2.1"
                strokeLinejoin="round"
              />
            </g>
            <g ref={rightFootRef}>
              <path
                d="M 65 112 C 66 118, 70 123, 73 122 C 76 121, 74 116, 72 112 Z"
                fill="#f8c9a8"
                stroke="#1f1f23"
                strokeWidth="2.1"
                strokeLinejoin="round"
              />
            </g>

            {/* Pajama shorts */}
            <path
              d="M 32 94 L 78 94 L 80 114 L 58 114 L 56 105 L 54 114 L 31 114 Z"
              fill="#f8fafc"
              stroke="#1f1f23"
              strokeWidth="2.2"
              strokeLinejoin="round"
            />
            {/* Yellow square on shorts */}
            <rect
              x="35"
              y="99"
              width="9"
              height="12"
              rx="1"
              fill="#facc15"
              stroke="#1f1f23"
              strokeWidth="1.4"
            />
            {/* Red triangle on shorts */}
            <polygon
              points="59,112 71,100 76,112"
              fill="#dc2626"
              stroke="#1f1f23"
              strokeWidth="1.4"
              strokeLinejoin="round"
            />

            {/* Pajama shirt + left sleeve */}
            <path
              d="M 29 58 L 80 57 L 86 73 L 78 76 L 79 97 L 31 97 Z"
              fill="#f8fafc"
              stroke="#1f1f23"
              strokeWidth="2.2"
              strokeLinejoin="round"
            />
            {/* Left hanging arm & fist (viewer's right) */}
            <path
              d="M 79 75 L 81 86 C 83 88, 83 92, 79 93 C 76 93, 75 90, 76 86 L 75 76"
              fill="#f8c9a8"
              stroke="#1f1f23"
              strokeWidth="2"
              strokeLinejoin="round"
            />

            {/* Shirt shapes: green circle, red triangle, yellow square */}
            <circle
              cx="41"
              cy="73"
              r="7.5"
              fill="#22c55e"
              stroke="#1f1f23"
              strokeWidth="1.4"
            />
            <polygon
              points="57,74 71,61 73,77"
              fill="#dc2626"
              stroke="#1f1f23"
              strokeWidth="1.4"
              strokeLinejoin="round"
            />
            <rect
              x="51"
              y="81"
              width="12"
              height="11"
              rx="1.2"
              fill="#facc15"
              stroke="#1f1f23"
              strokeWidth="1.4"
            />

            {/* Frilly Mint-Cream Pillow tucked under arm */}
            <g>
              {/* Scalloped pillow ruffle */}
              <path
                d="M 24 62 C 16 61, 12 69, 13 77 C 11 85, 13 94, 17 102 C 19 111, 27 120, 34 119 C 40 118, 43 110, 44 101 C 46 92, 44 82, 41 74 C 38 66, 31 62, 24 62 Z"
                fill="#d8efe8"
                stroke="#1f1f23"
                strokeWidth="2.1"
                strokeLinejoin="round"
              />
              {/* Soft inner pillow face */}
              <path
                d="M 24 66 C 19 67, 17 75, 18 85 C 19 96, 24 109, 31 114 C 36 113, 39 104, 39 94 C 39 83, 34 69, 24 66 Z"
                fill="#eef7f4"
                stroke="#1f1f23"
                strokeWidth="1.4"
              />
              {/* Warm cream inner cushion */}
              <ellipse
                cx="31"
                cy="95"
                rx="5.5"
                ry="13"
                transform="rotate(-14 31 95)"
                fill="#fef3c7"
                stroke="#1f1f23"
                strokeWidth="1.4"
              />
            </g>

            {/* Right sleeve & hand hugging pillow */}
            <path
              d="M 28 59 C 22 61, 20 68, 22 76 L 30 76 L 32 64 Z"
              fill="#f8fafc"
              stroke="#1f1f23"
              strokeWidth="2.1"
              strokeLinejoin="round"
            />
            {/* Red accent on shoulder like reference */}
            <path
              d="M 23 64 L 29 61 L 28 70 Z"
              fill="#dc2626"
              stroke="#1f1f23"
              strokeWidth="1.2"
              strokeLinejoin="round"
            />
            <path
              d="M 24 76 L 23 84 C 21 86, 21 89, 24 89 C 26 89, 26 87, 27 89 C 28 90, 30 89, 30 87 C 31 89, 33 88, 33 86 C 34 84, 31 79, 29 76 Z"
              fill="#f8c9a8"
              stroke="#1f1f23"
              strokeWidth="1.9"
              strokeLinejoin="round"
            />

            {/* Shin's iconic potato-shaped head */}
            <path
              d="M 26 36 C 17 34, 14 43, 18 50 C 21 55, 25 56, 29 55 C 32 62, 42 66, 56 66 C 72 67, 89 65, 92 50 C 95 36, 86 29, 77 25 C 72 15, 58 10, 44 12 C 30 14, 24 24, 26 36 Z"
              fill="#f8c9a8"
              stroke="#1f1f23"
              strokeWidth="2.3"
              strokeLinejoin="round"
            />
            {/* Ear inner curve */}
            <path
              d="M 21 41 C 19 42, 20 47, 23 47"
              stroke="#1f1f23"
              strokeWidth="1.6"
              strokeLinecap="round"
            />

            {/* Black hair cap */}
            <path
              d="M 25 35 C 24 22, 33 13, 47 12 C 60 11, 71 15, 76 24 C 71 21, 61 18, 49 18 C 38 19, 30 25, 29 34 Z"
              fill="#18181b"
              stroke="#18181b"
              strokeWidth="1.5"
              strokeLinejoin="round"
            />

            {/* Thick arched eyebrows */}
            <path
              d="M 38 28 Q 44 21 52 26"
              stroke="#18181b"
              strokeWidth="4.4"
              strokeLinecap="round"
            />
            <path
              d="M 60 25 Q 67 19 74 26"
              stroke="#18181b"
              strokeWidth="4.4"
              strokeLinecap="round"
            />

            {/* Sleepy half-closed eyes */}
            <line
              x1="40"
              y1="34"
              x2="52"
              y2="34"
              stroke="#18181b"
              strokeWidth="2.1"
              strokeLinecap="round"
            />
            <path d="M 43 34 A 3.5 3 0 0 0 50 34 Z" fill="#18181b" />

            <line
              x1="62"
              y1="33"
              x2="74"
              y2="33"
              stroke="#18181b"
              strokeWidth="2.1"
              strokeLinecap="round"
            />
            <path d="M 65 33 A 3.5 3 0 0 0 72 33 Z" fill="#18181b" />

            {/* Tiny downturned sleepy mouth */}
            <path
              d="M 60 57 Q 63 54 67 57"
              stroke="#1f1f23"
              strokeWidth="1.8"
              strokeLinecap="round"
            />
          </svg>
        </div>
      </div>
    </div>
  );
};
