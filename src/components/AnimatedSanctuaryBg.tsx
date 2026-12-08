import React, { useEffect, useRef } from 'react';
import { MoodKey } from '../types/sanctuary';

interface AnimatedSanctuaryBgProps {
  mood: MoodKey;
}

interface Particle {
  x: number;
  y: number;
  r: number;
  vx: number;
  vy: number;
  alpha: number;
  phase: number;
}

const MOOD_COLORS: Record<MoodKey, { primary: string; secondary: string; particle: string }> = {
  anxious: {
    primary: 'rgba(56, 189, 248, 0.14)',
    secondary: 'rgba(30, 58, 138, 0.22)',
    particle: '147, 197, 253',
  },
  sad: {
    primary: 'rgba(99, 102, 241, 0.14)',
    secondary: 'rgba(30, 41, 82, 0.26)',
    particle: '165, 180, 252',
  },
  overwhelmed: {
    primary: 'rgba(45, 212, 191, 0.10)',
    secondary: 'rgba(15, 42, 74, 0.24)',
    particle: '125, 211, 252',
  },
  lonely: {
    primary: 'rgba(96, 165, 250, 0.14)',
    secondary: 'rgba(23, 37, 84, 0.24)',
    particle: '191, 219, 254',
  },
  frustrated: {
    primary: 'rgba(59, 130, 246, 0.13)',
    secondary: 'rgba(15, 23, 42, 0.28)',
    particle: '147, 197, 253',
  },
  tired: {
    primary: 'rgba(79, 70, 229, 0.11)',
    secondary: 'rgba(17, 24, 39, 0.28)',
    particle: '148, 163, 184',
  },
  hopeful: {
    primary: 'rgba(56, 189, 248, 0.18)',
    secondary: 'rgba(29, 78, 216, 0.18)',
    particle: '186, 230, 253',
  },
  calm: {
    primary: 'rgba(56, 189, 248, 0.15)',
    secondary: 'rgba(14, 116, 144, 0.16)',
    particle: '165, 243, 252',
  },
  neutral: {
    primary: 'rgba(59, 130, 246, 0.14)',
    secondary: 'rgba(15, 23, 42, 0.26)',
    particle: '147, 197, 253',
  },
};

export const AnimatedSanctuaryBg: React.FC<AnimatedSanctuaryBgProps> = ({ mood }) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const palette = MOOD_COLORS[mood] ?? MOOD_COLORS.neutral;
  const particleColorRef = useRef(palette.particle);

  useEffect(() => {
    particleColorRef.current = palette.particle;
  }, [palette.particle]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let width = (canvas.width = window.innerWidth);
    let height = (canvas.height = window.innerHeight);

    const count = Math.min(48, Math.max(20, Math.floor((width * height) / 36000)));
    const particles: Particle[] = Array.from({ length: count }, () => ({
      x: Math.random() * width,
      y: Math.random() * height,
      r: 0.8 + Math.random() * 1.9,
      vx: (Math.random() - 0.5) * 0.14,
      vy: -0.06 - Math.random() * 0.16,
      alpha: 0.12 + Math.random() * 0.28,
      phase: Math.random() * Math.PI * 2,
    }));

    const handleResize = () => {
      if (!canvas) return;
      width = canvas.width = window.innerWidth;
      height = canvas.height = window.innerHeight;
    };
    window.addEventListener('resize', handleResize);

    let rafId = 0;
    let tick = 0;

    const draw = () => {
      tick += 0.008;
      ctx.clearRect(0, 0, width, height);

      for (const p of particles) {
        if (!prefersReducedMotion) {
          p.x += p.vx + Math.sin(tick + p.phase) * 0.06;
          p.y += p.vy;

          if (p.y < -10) {
            p.y = height + 10;
            p.x = Math.random() * width;
          }
          if (p.x < -10) p.x = width + 10;
          if (p.x > width + 10) p.x = -10;
        }

        const pulse = prefersReducedMotion ? 1 : 0.72 + 0.28 * Math.sin(tick * 1.4 + p.phase);
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(${particleColorRef.current}, ${(p.alpha * pulse).toFixed(3)})`;
        ctx.fill();
      }

      if (!prefersReducedMotion) {
        rafId = requestAnimationFrame(draw);
      }
    };

    draw();

    return () => {
      window.removeEventListener('resize', handleResize);
      if (rafId) cancelAnimationFrame(rafId);
    };
  }, []);

  return (
    <div className="pointer-events-none fixed inset-0 z-0 overflow-hidden bg-[#070B14]" aria-hidden="true">
      {/* Soft top-left midnight ocean aurora */}
      <div
        className="aurora-layer-1 absolute -left-[18%] -top-[22%] h-[68vh] w-[68vw] rounded-full blur-[120px] transition-colors duration-1000"
        style={{ background: `radial-gradient(circle, ${palette.primary} 0%, transparent 72%)` }}
      />

      {/* Soft bottom-right deep indigo glow */}
      <div
        className="aurora-layer-2 absolute -bottom-[24%] -right-[16%] h-[72vh] w-[72vw] rounded-full blur-[130px] transition-colors duration-1000"
        style={{ background: `radial-gradient(circle, ${palette.secondary} 0%, transparent 74%)` }}
      />

      {/* Subtle horizon wash */}
      <div
        className="absolute inset-x-0 bottom-0 h-[40vh]"
        style={{
          background: 'linear-gradient(to top, rgba(10, 17, 34, 0.75) 0%, transparent 100%)',
        }}
      />

      {/* Gentle drifting starlight particles */}
      <canvas ref={canvasRef} className="absolute inset-0 h-full w-full" />
    </div>
  );
};
