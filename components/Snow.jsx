'use client';
import { useEffect, useRef, useState } from 'react';

// A snowflake button (bottom right). On: falling snow, snow caps on cards, posters and boards, and a few snowballs rolling along the boards.
const CAP_SEL = '.wl-card, .board, .poster.pic';
const BALL_SEL = '.board';

export default function Snow() {
  const [on, setOn] = useState(false);
  const [ready, setReady] = useState(false);
  const cv = useRef(null);

  // saved choice wins; otherwise snow is on in December and January
  useEffect(() => {
    let v = null;
    try { v = localStorage.getItem('snow'); } catch (_) {}
    const m = new Date().getMonth();
    setOn(v === null ? (m === 11 || m === 0) && !matchMedia('(prefers-reduced-motion: reduce)').matches : v === '1');
    setReady(true);
  }, []);
  useEffect(() => { if (ready) try { localStorage.setItem('snow', on ? '1' : '0'); } catch (_) {} }, [on, ready]);

  // falling flakes
  useEffect(() => {
    if (on) document.documentElement.dataset.snow = '1'; else delete document.documentElement.dataset.snow;
    const c = cv.current;
    if (!on || !c) return;
    const g = c.getContext('2d');
    let W = 0, H = 0, raf = 0, last = 0, dead = false;
    const dpr = Math.min(2, devicePixelRatio || 1);
    const size = () => { W = innerWidth; H = innerHeight; c.width = W * dpr; c.height = H * dpr; g.setTransform(dpr, 0, 0, dpr, 0, 0); };
    size();
    const N = Math.round(Math.min(130, Math.max(36, W / 13)));
    const fl = Array.from({ length: N }, () => mk(true));
    function mk(any) {
      const z = Math.random();                       // depth: small and slow = far away
      return { x: Math.random() * W, y: any ? Math.random() * H : -10, r: 0.8 + z * z * 3.2, v: 18 + z * 62, ph: Math.random() * 6.28, sw: 10 + Math.random() * 24, a: 0.35 + z * 0.55 };
    }
    const onR = () => size();
    addEventListener('resize', onR);
    const frame = (t) => {
      if (dead) return;
      raf = requestAnimationFrame(frame);
      const dt = Math.min(0.05, (t - last) / 1000 || 0.016); last = t;
      const sv = parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--sv')) || 0;   // flakes lean when you scroll fast
      g.clearRect(0, 0, W, H);
      g.fillStyle = '#fff';
      for (const f of fl) {
        f.y += (f.v - sv * 9) * dt; f.ph += dt * 0.9;
        const x = f.x + Math.sin(f.ph) * f.sw;
        if (f.y > H + 8 || f.y < -40) { Object.assign(f, mk(false)); if (sv < 0) f.y = H + 6; }
        g.globalAlpha = f.a;
        g.beginPath(); g.arc(x, f.y, f.r, 0, 6.283); g.fill();
      }
      g.globalAlpha = 1;
    };
    const vis = () => { if (document.hidden) { cancelAnimationFrame(raf); } else { last = performance.now(); raf = requestAnimationFrame(frame); } };
    document.addEventListener('visibilitychange', vis);
    raf = requestAnimationFrame(frame);
    return () => { dead = true; cancelAnimationFrame(raf); removeEventListener('resize', onR); document.removeEventListener('visibilitychange', vis); g.clearRect(0, 0, W, H); };
  }, [on]);

  // snow caps and snowballs (small elements added on top of cards; removed when snow is switched off)
  useEffect(() => {
    if (!on) { document.querySelectorAll('.snowcap, .snowball').forEach((n) => n.remove()); return; }
    const scan = () => {
      document.querySelectorAll(CAP_SEL).forEach((el) => {
        if (el.querySelector(':scope > .snowcap')) return;
        if (getComputedStyle(el).position === 'static') return;
        const i = document.createElement('i'); i.className = 'snowcap'; i.setAttribute('aria-hidden', 'true'); el.appendChild(i);
      });
      document.querySelectorAll(BALL_SEL).forEach((el) => {
        if (el.querySelector(':scope > .snowball')) return;
        [[26, '5%', '19s', '-3s'], [17, '40%', '14s', '-9s'], [22, '70%', '23s', '-1s']].forEach(([s, l, t, d]) => {
          const b = document.createElement('i'); b.className = 'snowball'; b.setAttribute('aria-hidden', 'true');
          b.style.cssText = `--s:${s}px;--l:${l};--t:${t};animation-delay:${d}`; el.appendChild(b);
        });
      });
    };
    scan();
    let tm = 0;
    const mo = new MutationObserver(() => { clearTimeout(tm); tm = setTimeout(scan, 350); });
    mo.observe(document.body, { childList: true, subtree: true });
    return () => { clearTimeout(tm); mo.disconnect(); document.querySelectorAll('.snowcap, .snowball').forEach((n) => n.remove()); };
  }, [on]);

  return (
    <>
      <canvas ref={cv} className="snow-cv" aria-hidden="true" style={{ display: on ? 'block' : 'none' }} />
      <button type="button" className="snow-btn" aria-pressed={on} aria-label={on ? 'Turn the snow off' : 'Let it snow'} title={on ? 'snow: on' : 'snow: off'} onClick={() => setOn((v) => !v)}>
        <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2v20M4.2 7l15.6 10M19.8 7 4.2 17M9 3.6l3 2.4 3-2.4M9 20.4l3-2.4 3 2.4M2.7 10.6l3.4 1-1 3.4M21.3 13.4l-3.4-1 1-3.4M2.7 13.4l3.4-1-1-3.4M21.3 10.6l-3.4 1 1 3.4" /></svg>
      </button>
    </>
  );
}
