'use client';
import './hireme.css';
import { useEffect, useRef, useState } from 'react';

// A stretchy "HIRE ME" sign on an elastic cord. Grab it anywhere and pull: the cord stretches (and goes red),
// let go and it boings back. A plain click switches it on or off (lit = open to work). Always draggable,
// even with "reduce motion" turned on (that setting only softens the bounce).
export default function HireMe() {
  const zone = useRef(null), sign = useRef(null), cord = useRef(null), knot = useRef(null);
  const toggleRef = useRef(null);
  const [lit, setLit] = useState(true);
  const [touched, setTouched] = useState(false);

  useEffect(() => {
    try { if (localStorage.getItem('hire-lit') === '0') setLit(false); } catch (_) {}
  }, []);

  toggleRef.current = () =>
    setLit((l) => {
      try { localStorage.setItem('hire-lit', l ? '0' : '1'); } catch (_) {}
      if (!l) burst();            // switching ON: little confetti pop
      return !l;
    });

  function burst() {
    const z = zone.current, s = sign.current; if (!z || !s) return;
    const b = s.getBoundingClientRect(), zb = z.getBoundingClientRect();
    const cx = b.left - zb.left + b.width / 2, cy = b.top - zb.top + b.height / 2;
    const cols = ['#f5c542', '#e0675a', '#4c9be8', '#61c554', '#c07be8'];
    for (let i = 0; i < 16; i++) {
      const e = document.createElement('i');
      const a = (i / 16) * Math.PI * 2 + Math.random() * 0.4, d = 50 + Math.random() * 60;
      e.className = 'hm-conf';
      e.style.cssText = `left:${cx}px;top:${cy}px;background:${cols[i % cols.length]};--dx:${Math.cos(a) * d}px;--dy:${Math.sin(a) * d - 20}px;--r:${Math.random() * 540 - 270}deg`;
      z.appendChild(e);
      setTimeout(() => e.remove(), 900);
    }
  }

  useEffect(() => {
    const z = zone.current, s = sign.current, cd = cord.current, kn = knot.current;
    const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
    const p = { x: 0, y: 0 }, v = { x: 0, y: 0 }, tg = { x: 0, y: 0 }, off = { x: 0, y: 0 };
    let drag = false, moved = 0, init = false, raf = 0, visible = true, t0 = 0;

    const rest = () => {
      const w = z.clientWidth, mob = w < 640, half = s.offsetWidth / 2 + 8;
      return { x: Math.max(half, Math.min(mob ? w - 70 : w - 92, w - half)), y: mob ? 96 : 112 };
    };
    const anchor = () => ({ x: rest().x, y: -10 });
    const rel = (e) => { const b = z.getBoundingClientRect(); return { x: e.clientX - b.left, y: e.clientY - b.top }; };

    function paint() {
      const a = anchor(), r = rest();
      const dx = p.x - a.x, dy = p.y - a.y, d = Math.hypot(dx, dy), L0 = r.y - a.y;
      const stretch = Math.max(0, d - L0);
      const swing = -Math.atan2(dx, Math.max(40, dy)) * 57.3;
      const rot = Math.max(-38, Math.min(38, swing * 0.9 + v.x * 0.6));
      const sy = 1 + Math.min(0.28, stretch / 520), sx = 1 - Math.min(0.14, stretch / 900);
      s.style.transform = `translate(${p.x}px,${p.y}px) translate(-50%,-50%) rotate(${rot}deg) scale(${sx},${sy})`;
      // the cord: droops when slack, straight and thin (and red) when stretched
      const top = p.y - (s.offsetHeight / 2) * 0.9;
      const slack = Math.max(0, L0 - d) * 0.5;
      cd.setAttribute('d', `M${a.x} ${a.y} Q${(a.x + p.x) / 2 + slack * 0.4} ${(a.y + top) / 2 + slack} ${p.x} ${top}`);
      cd.style.strokeWidth = String(Math.max(0.9, 2.6 - stretch / 90));
      cd.style.stroke = stretch > 30 ? 'var(--accent)' : '';
      kn.setAttribute('cx', a.x); kn.setAttribute('cy', a.y + 10);
    }

    function tick(ts) {
      if (!visible) { raf = 0; return; }
      const w = z.clientWidth, h = z.clientHeight, r = rest();
      if (!init && w) { p.x = r.x; p.y = r.y; init = true; s.style.visibility = 'visible'; }
      if (drag) {
        const half = s.offsetWidth / 2 + 2;
        const nx = Math.max(half, Math.min(w - half, tg.x - off.x));
        const ny = Math.max(24, Math.min(h + 160, tg.y - off.y));
        v.x = (nx - p.x) * 0.5; v.y = (ny - p.y) * 0.5;
        p.x += (nx - p.x) * 0.5; p.y += (ny - p.y) * 0.5;
      } else {
        const k = reduce ? 0.12 : 0.055, damp = reduce ? 0.6 : 0.9;   // reduce-motion: no bouncing, still moves
        v.x += (r.x + (reduce ? 0 : Math.sin(ts / 1500) * 2) - p.x) * k;
        v.y += (r.y - p.y) * k;
        v.x *= damp; v.y *= damp;
        p.x += v.x; p.y += v.y;
      }
      paint();
      raf = requestAnimationFrame(tick);
    }
    const start = () => { if (!raf) raf = requestAnimationFrame(tick); };

    const down = (e) => {
      if (e.button != null && e.button !== 0) return;
      const q = rel(e);
      drag = true; moved = 0;
      try { s.setPointerCapture(e.pointerId); } catch (_) {}
      off.x = q.x - p.x; off.y = q.y - p.y; tg.x = q.x; tg.y = q.y;
      s.classList.add('grab');
      start();
    };
    const move = (e) => {
      if (!drag) return;
      const q = rel(e);
      moved += Math.hypot(q.x - tg.x, q.y - tg.y);
      tg.x = q.x; tg.y = q.y;
      if (moved > 6) setTouched(true);
    };
    const up = () => {
      if (!drag) return;
      drag = false; s.classList.remove('grab');
      if (moved < 6) toggleRef.current();
    };
    const cancel = () => { drag = false; s.classList.remove('grab'); };
    s.addEventListener('pointerdown', down);
    s.addEventListener('pointermove', move);
    s.addEventListener('pointerup', up);
    s.addEventListener('pointercancel', cancel);
    const io = new IntersectionObserver(([en]) => { visible = en.isIntersecting; if (visible) start(); }, { threshold: 0 });
    io.observe(z);
    const onR = () => start();
    addEventListener('resize', onR);
    start();
    return () => {
      cancelAnimationFrame(raf); io.disconnect(); removeEventListener('resize', onR);
      s.removeEventListener('pointerdown', down); s.removeEventListener('pointermove', move);
      s.removeEventListener('pointerup', up); s.removeEventListener('pointercancel', cancel);
    };
  }, []);

  return (
    <div className="hm-zone" ref={zone}>
      <svg className="hm-thread" aria-hidden="true"><path ref={cord} /><circle ref={knot} r="5" /></svg>
      <div
        ref={sign}
        className={`hm-sign${lit ? ' on' : ''}`}
        role="switch"
        aria-checked={lit}
        aria-label="Open to work. Drag to stretch, click to switch."
        tabIndex={0}
        onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); toggleRef.current(); } }}
      >
        <span className="hm-text head">HIRE ME</span>
        <small className="mono">{lit ? 'open to work' : 'currently busy'}</small>
      </div>
      {!touched ? <span className="hm-hint head" aria-hidden="true">pull me!</span> : null}
    </div>
  );
}
