import React, { useEffect, useRef } from 'react';
import { SEASONS } from '../../theme/seasons';
import { SeasonId } from '../../types';

interface Props {
  season: SeasonId;
  darkMode: boolean;
  density?: number;
}

interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  color: string;
  phase: number;
}

export const SeasonParticles: React.FC<Props> = ({ season, darkMode, density = 24 }) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const palette = darkMode ? SEASONS[season].dark : SEASONS[season].light;
    const colors = palette.particleColors;

    let animId = 0;
    let width = (canvas.width = canvas.offsetWidth || 400);
    let height = (canvas.height = canvas.offsetHeight || 110);

    const resize = () => {
      if (!canvas) return;
      width = canvas.width = canvas.offsetWidth || 400;
      height = canvas.height = canvas.offsetHeight || 110;
    };
    window.addEventListener('resize', resize);

    const particles: Particle[] = Array.from({ length: density }, () => ({
      x: Math.random() * width,
      y: Math.random() * height,
      vx: season === 'summer' ? (Math.random() - 0.5) * 0.35 : -0.35 - Math.random() * 0.45,
      vy: season === 'summer' ? (Math.random() - 0.5) * 0.25 : 0.35 + Math.random() * 0.55,
      size: season === 'winter' ? 3 : 4,
      color: colors[Math.floor(Math.random() * colors.length)],
      phase: Math.random() * Math.PI * 2,
    }));

    let tick = 0;
    const render = () => {
      tick += 0.03;
      ctx.clearRect(0, 0, width, height);

      for (const p of particles) {
        if (season === 'summer') {
          p.x += p.vx + Math.sin(tick + p.phase) * 0.22;
          p.y += p.vy + Math.cos(tick * 0.8 + p.phase) * 0.18;
          if (p.x < 0) p.x = width;
          if (p.x > width) p.x = 0;
          if (p.y < 0) p.y = height;
          if (p.y > height) p.y = 0;

          const glow = 0.45 + 0.55 * Math.sin(tick * 2.2 + p.phase);
          ctx.globalAlpha = glow;
          ctx.fillStyle = p.color;
          ctx.fillRect(Math.round(p.x), Math.round(p.y), 3, 3);
        } else if (season === 'spring') {
          // Drifting pixel sakura petals
          p.x += p.vx + Math.sin(tick + p.phase) * 0.35;
          p.y += p.vy;
          if (p.y > height + 6) {
            p.y = -6;
            p.x = Math.random() * (width + 40);
          }
          if (p.x < -8) p.x = width + 4;
          ctx.globalAlpha = 0.9;
          ctx.fillStyle = p.color;
          const rx = Math.round(p.x);
          const ry = Math.round(p.y);
          ctx.fillRect(rx, ry, 4, 2);
          ctx.fillRect(rx + 2, ry + 2, 3, 2);
        } else if (season === 'autumn') {
          // Tumbling pixel maple leaf
          p.x += p.vx + Math.sin(tick * 1.4 + p.phase) * 0.5;
          p.y += p.vy * 1.1;
          if (p.y > height + 8) {
            p.y = -8;
            p.x = Math.random() * (width + 40);
          }
          if (p.x < -8) p.x = width + 4;
          ctx.globalAlpha = 0.92;
          ctx.fillStyle = p.color;
          const rx = Math.round(p.x);
          const ry = Math.round(p.y);
          ctx.fillRect(rx + 2, ry, 2, 6);
          ctx.fillRect(rx, ry + 2, 6, 2);
        } else {
          // Winter pixel snowflakes
          p.x += Math.sin(tick * 0.8 + p.phase) * 0.25;
          p.y += p.vy * 0.75;
          if (p.y > height + 6) {
            p.y = -6;
            p.x = Math.random() * width;
          }
          ctx.globalAlpha = 0.85;
          ctx.fillStyle = p.color;
          const rx = Math.round(p.x);
          const ry = Math.round(p.y);
          ctx.fillRect(rx, ry, 3, 3);
        }
      }

      ctx.globalAlpha = 1;
      animId = requestAnimationFrame(render);
    };

    animId = requestAnimationFrame(render);
    return () => {
      cancelAnimationFrame(animId);
      window.removeEventListener('resize', resize);
    };
  }, [season, darkMode, density]);

  return (
    <canvas
      ref={canvasRef}
      style={{
        position: 'absolute',
        inset: 0,
        width: '100%',
        height: '100%',
        pointerEvents: 'none',
        zIndex: 1,
      }}
    />
  );
};
