'use client';
import { useEffect, useRef, useState } from 'react';

// A "HIRE ME" sign hanging on a thread. Drag it and it swings back on a spring.
// Click it (or press Enter) to switch it on/off: lit = open to work. Remembers your choice.
export default function HireMe() {
  const zone = useRef(null);
  const sign = useRef(null);
  const thread = useRef(null);
  const toggleRef = useRef(null);
  const [lit, setLit] = useState(true);

  useEffect(() => {
    try { if (localStorage.getItem('hire-lit') === '0') setLit(false); } catch (_) {}
  }, []);

  toggleRef.current = () =>
    setLit((l) => {
      try { localStorage.setItem('hire-lit', l ? '0' : '1'); } catch (_) {}
      return !l;
    });

  useEffect(() => {
    const z = zone.current, s = sign.current, th = thread.current;
    const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
    const p = { x: 0, y: 0 }, v = { x: 0, y: 0 }, tg = { x: 0, y: 0 }, off = { x: 0, y: 0 };
    let drag = false, moved = 0, init = false, raf = 0, visible = true;

    const rest = () => {
      const w = z.clientWidth, mob = w < 640;
      const half = s.offsetWidth / 2 + 10; // keep the whole sign on screen
      return { x: Math.min(mob ? w - 78 : w - 120, w - half), y: mob ? 72 : 130 };
    };
    const rel = (e) => {
      const b = z.getBoundingClientRect();
      return { x: e.clientX - b.left, y: e.clientY - b.top };
    };
    function place(rx) {
      const rot = Math.max(-25, Math.min(25, -Math.atan2(p.x - rx, Math.max(60, p.y)) * 57.3 * 0.9));
      const top = p.y - s.offsetHeight / 2;
      s.style.transform = `translate(${p.x}px,${p.y}px) translate(-50%,-50%) rotate(${rot}deg)`;
      th.setAttribute('d', `M${rx} -6 C${rx} ${top * 0.6} ${p.x} ${top * 0.35} ${p.x} ${top}`);
    }
    function tick(ts) {
      if (!visible) { raf = 0; return; }
      const w = z.clientWidth, h = z.clientHeight, r = rest();
      if (!init && w) { p.x = r.x; p.y = r.y; init = true; s.style.visibility = 'visible'; }
      if (drag) {
        const half = s.offsetWidth / 2 + 4;
        const nx = Math.max(half, Math.min(w - half, tg.x - off.x));
        const ny = Math.max(40, Math.min(h - s.offsetHeight / 2 - 10, tg.y - off.y));
        v.x = nx - p.x; v.y = ny - p.y;
        p.x += (nx - p.x) * 0.4; p.y += (ny - p.y) * 0.4;
      } else {
        v.x += (r.x + Math.sin(ts / 1500) * 2 - p.x) * 0.05;
        v.y += (r.y - p.y) * 0.05;
        v.x *= 0.9; v.y *= 0.9;
        p.x += v.x; p.y += v.y;
      }
      place(r.x);
      raf = requestAnimationFrame(tick);
    }
    const start = () => { if (!raf) raf = requestAnimationFrame(tick); };

    if (reduce) {
      // no motion: sit at rest, no dragging
      const r = rest(); p.x = r.x; p.y = r.y; s.style.visibility = 'visible'; place(r.x);
      const onR = () => { const q = rest(); p.x = q.x; p.y = q.y; place(q.x); };
      addEventListener('resize', onR);
      return () => removeEventListener('resize', onR);
    }

    const down = (e) => {
      const q = rel(e);
      drag = true; moved = 0;
      try { s.setPointerCapture(e.pointerId); } catch (_) {}
      off.x = q.x - p.x; off.y = q.y - p.y; tg.x = q.x; tg.y = q.y;
      start();
    };
    const move = (e) => {
      if (!drag) return;
      const q = rel(e);
      moved += Math.hypot(q.x - tg.x, q.y - tg.y);
      tg.x = q.x; tg.y = q.y;
    };
    const up = () => {
      if (!drag) return;
      drag = false;
      if (moved < 6) toggleRef.current();
    };
    s.addEventListener('pointerdown', down);
    s.addEventListener('pointermove', move);
    s.addEventListener('pointerup', up);
    s.addEventListener('pointercancel', () => (drag = false));
    const io = new IntersectionObserver(([en]) => { visible = en.isIntersecting; if (visible) start(); }, { threshold: 0 });
    io.observe(z);
    start();
    return () => {
      cancelAnimationFrame(raf); io.disconnect();
      s.removeEventListener('pointerdown', down);
      s.removeEventListener('pointermove', move);
      s.removeEventListener('pointerup', up);
    };
  }, []);

  return (
    <div className="hm-zone" ref={zone}>
      <svg className="hm-thread" aria-hidden="true"><path ref={thread} /></svg>
      <div
        ref={sign}
        className={`hm-sign${lit ? ' on' : ''}`}
        role="switch"
        aria-checked={lit}
        aria-label="Open to work"
        tabIndex={0}
        onKeyDown={(e) => {
          if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); toggleRef.current(); }
        }}
      >
        <span className="hm-text head">HIRE ME</span>
        <small className="mono">{lit ? 'open to work' : 'currently busy'}</small>
      </div>
    </div>
  );
}
