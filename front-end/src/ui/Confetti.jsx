import { useEffect, useRef } from 'react';

/**
 * A one-shot burst of confetti in the map's land colours, drawn on a canvas
 * over the page. It never blocks a tap, lasts under two seconds, and does
 * nothing at all for people who ask for reduced motion.
 */
const COLORS = ['--land', '--coral', '--lilac', '--sun', '--pond'];

export function Confetti({ fire, onDone }) {
  const ref = useRef(null);
  useEffect(() => {
    if (!fire) return undefined;
    if (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) { onDone?.(); return undefined; }
    const canvas = ref.current;
    const ctx = canvas.getContext('2d');
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const w = window.innerWidth;
    const h = window.innerHeight;
    canvas.width = w * dpr; canvas.height = h * dpr;
    ctx.scale(dpr, dpr);
    const css = getComputedStyle(document.documentElement);
    const palette = COLORS.map(c => css.getPropertyValue(c).trim() || '#8ED462');
    // Two bursts from the lower corners, arcing up and across.
    const bits = Array.from({ length: 140 }, (_, i) => {
      const left = i % 2 === 0;
      const angle = (left ? -60 : -120) * (Math.PI / 180) + (Math.random() - 0.5) * 0.9;
      const speed = 9 + Math.random() * 9;
      return {
        x: left ? w * 0.08 : w * 0.92, y: h * 0.95,
        vx: Math.cos(angle) * speed, vy: Math.sin(angle) * speed,
        size: 6 + Math.random() * 7, rot: Math.random() * Math.PI, vr: (Math.random() - 0.5) * 0.3,
        color: palette[i % palette.length], round: Math.random() < 0.35,
      };
    });
    const start = performance.now();
    let frame;
    const tick = now => {
      const t = now - start;
      ctx.clearRect(0, 0, w, h);
      const fade = Math.max(0, 1 - Math.max(0, t - 1100) / 600);
      for (const b of bits) {
        b.vy += 0.32; b.vx *= 0.99; b.x += b.vx; b.y += b.vy; b.rot += b.vr;
        ctx.save();
        ctx.globalAlpha = fade;
        ctx.translate(b.x, b.y); ctx.rotate(b.rot);
        ctx.fillStyle = b.color;
        if (b.round) { ctx.beginPath(); ctx.arc(0, 0, b.size / 2, 0, Math.PI * 2); ctx.fill(); }
        else ctx.fillRect(-b.size / 2, -b.size / 4, b.size, b.size / 2);
        ctx.restore();
      }
      if (t < 1700) frame = requestAnimationFrame(tick);
      else { ctx.clearRect(0, 0, w, h); onDone?.(); }
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [fire, onDone]);
  if (!fire) return null;
  return <canvas ref={ref} aria-hidden="true" className="pointer-events-none fixed inset-0 z-[70] size-full" />;
}
