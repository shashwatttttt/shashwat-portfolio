'use client';
import { useEffect, useRef } from 'react';

// Draw on the page background with the pointer. Strokes fade out. Press P to toggle.
export default function Pencil() {
  const cv = useRef(null);
  const pen = useRef(null);

  useEffect(() => {
    if (matchMedia('(pointer:coarse)').matches || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const canvas = cv.current, penEl = pen.current, g = canvas.getContext('2d');
    const root = document.documentElement, LIFE = 2400, KEY = 'pencil-off';
    let on = true, pts = [], raf = 0, lastT = 0;
    try { on = localStorage.getItem(KEY) !== '1'; } catch (_) {}

    const fit = () => {
      const d = Math.min(2, devicePixelRatio || 1);
      canvas.width = innerWidth * d;
      canvas.height = innerHeight * d;
      g.setTransform(d, 0, 0, d, 0, 0);
    };
    fit();
    const mid = (a, b) => [(a.x + b.x) / 2, (a.y + b.y) / 2];
    // any overlay (memory folder, dialogs) sets <body data-modal> while open, so we don't draw under it
    const blocked = () => document.body.hasAttribute('data-modal');

    function frame(now) {
      g.clearRect(0, 0, innerWidth, innerHeight);
      pts = pts.filter((p) => now - p.t < LIFE);
      g.strokeStyle = getComputedStyle(root).getPropertyValue('--ink').trim() || '#111';
      g.lineWidth = 1.6;
      g.lineCap = g.lineJoin = 'round';
      for (let i = 2; i < pts.length; i++) {
        const p = pts[i];
        if (p.s || pts[i - 1].s) continue;
        const a = mid(pts[i - 2], pts[i - 1]), b = mid(pts[i - 1], p);
        g.globalAlpha = 0.55 * (1 - (now - p.t) / LIFE);
        g.beginPath();
        g.moveTo(a[0], a[1]);
        g.quadraticCurveTo(pts[i - 1].x, pts[i - 1].y, b[0], b[1]);
        g.stroke();
      }
      g.globalAlpha = 1;
      raf = pts.length ? requestAnimationFrame(frame) : 0;
    }
    const move = (e) => {
      if (e.pointerType === 'touch') return;
      const hide = !on || blocked();
      penEl.style.opacity = hide ? 0 : 1;
      if (hide) return;
      penEl.style.transform = `translate(${e.clientX - 3}px,${e.clientY - 21}px)`;
      const now = performance.now(), l = pts[pts.length - 1];
      const brk = !l || now - lastT > 140 || Math.hypot(e.clientX - l.x, e.clientY - l.y) > 160;
      pts.push({ x: e.clientX, y: e.clientY, t: now, s: brk });
      lastT = now;
      if (!raf) raf = requestAnimationFrame(frame);
    };
    const key = (e) => {
      if (e.key.toLowerCase() !== 'p' || e.ctrlKey || e.metaKey || e.altKey) return;
      if (e.target.closest && e.target.closest('input,textarea,select,[contenteditable]')) return;
      on = !on;
      if (!on) { pts = []; penEl.style.opacity = 0; }
      try { localStorage.setItem(KEY, on ? '0' : '1'); } catch (_) {}
    };
    const leave = () => (penEl.style.opacity = 0);
    addEventListener('resize', fit);
    addEventListener('pointermove', move, { passive: true });
    addEventListener('keydown', key);
    root.addEventListener('mouseleave', leave);
    return () => {
      cancelAnimationFrame(raf);
      removeEventListener('resize', fit);
      removeEventListener('pointermove', move);
      removeEventListener('keydown', key);
      root.removeEventListener('mouseleave', leave);
    };
  }, []);

  return (
    <>
      <canvas id="pc" ref={cv} aria-hidden="true" />
      <div id="pen" ref={pen} aria-hidden="true">
        <svg viewBox="0 0 24 24">
          <path d="M3 21l1.5-5L16 4.5 19.5 8 8 19.5z" fill="#f5c542" stroke="#111" strokeWidth="1.2" strokeLinejoin="round" />
          <path d="M3 21l1.5-5 3.5 3.5z" fill="#e9d3a8" stroke="#111" strokeWidth="1.2" strokeLinejoin="round" />
          <path d="M16 4.5l1.6-1.6a1.3 1.3 0 0 1 1.8 0l1.2 1.2a1.3 1.3 0 0 1 0 1.8L19.5 8z" fill="#e0675a" stroke="#111" strokeWidth="1.2" strokeLinejoin="round" />
        </svg>
      </div>
    </>
  );
}
