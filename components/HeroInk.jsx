'use client';
import { useEffect } from 'react';

// Every time the page opens or reloads, a pencil writes the highlights in your intro: first your name, then the marked phrases.
// (The highlights are drawn as bars behind the text, so the text itself never moves.)
// With "reduce motion" turned on in the system, the highlights simply appear.
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

export default function HeroInk() {
  useEffect(() => {
    const root = document.querySelector('.h2-text');
    if (!root) return;
    const marks = [...root.querySelectorAll('.typed mark, .lead mark')];
    const layer = document.createElement('div'); layer.className = 'ink-layer'; layer.setAttribute('aria-hidden', 'true'); root.prepend(layer);
    const pencil = document.createElement('div'); pencil.className = 'ink-pencil'; pencil.setAttribute('aria-hidden', 'true');
    pencil.innerHTML = '<svg viewBox="0 0 40 40" width="40" height="40"><g transform="translate(3 37) rotate(-45)"><polygon points="0,0 9,-4 9,4" fill="#e8c9a0"/><polygon points="0,0 3,-1.5 3,1.5" fill="#2a2a2a"/><rect x="9" y="-4" width="21" height="8" fill="#f5c542"/><rect x="9" y="-4" width="21" height="2.2" fill="#fff6" /><rect x="30" y="-4" width="3" height="8" fill="#b9bdc4"/><rect x="33" y="-4" width="4" height="8" rx="1.5" fill="#f08a8a"/></g></svg>';
    root.appendChild(pencil);
    const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
    let dead = false, timers = [];
    const anims = [];

    // one bar per line of a mark, positioned inside .h2-text
    const bars = (m) => {
      const base = root.getBoundingClientRect(), name = !!m.closest('.typed');
      const rects = [...m.getClientRects()].filter((r) => r.width > 2);
      const css = name ? 'var(--hl)' : (getComputedStyle(m).getPropertyValue('--ink') || 'var(--hl)');
      return rects.map((r) => {
        const el = document.createElement('div'); el.className = 'ink';
        const top = name ? r.top - base.top + r.height * .5 : r.top - base.top, h = name ? r.height * .4 : r.height;
        el.style.cssText = `left:${r.left - base.left}px;top:${top}px;width:${r.width}px;height:${h}px;background:${css};${name ? 'opacity:.95;border-radius:3px' : 'border-radius:6px'}`;
        layer.appendChild(el);
        return { el, x: r.left - base.left, w: r.width, y: top + h - 3 };
      });
    };
    const settle = () => { layer.innerHTML = ''; marks.forEach((m) => bars(m)); };

    async function run() {
      if (reduce) { settle(); return; }
      try { await document.fonts.ready; } catch (_) {}
      const n = +(root.querySelector('.typed')?.style.getPropertyValue('--n') || 20);
      await sleep(n * 55 + 450);   // wait until the name has been typed
      let first = true, px = 0, py = 0;
      for (const m of marks) {
        if (dead) return;
        for (const b of bars(m)) {
          if (dead) return;
          b.el.style.transform = 'scaleX(0)';
          const dur = Math.max(320, Math.min(950, b.w * 2.4));
          const tip = (x, y) => `translate(${x - 3}px, ${y - 37}px)`;
          if (first) { pencil.style.opacity = 1; pencil.animate([{ transform: tip(b.x - 30, b.y - 30), opacity: 0 }, { transform: tip(b.x, b.y), opacity: 1 }], { duration: 260, easing: 'ease-out', fill: 'forwards' }); await sleep(260); first = false; }
          else { const a = pencil.animate([{ transform: tip(px, py) }, { transform: tip(b.x, b.y - 14) }, { transform: tip(b.x, b.y) }], { duration: 300, easing: 'ease-in-out', fill: 'forwards' }); anims.push(a); await sleep(300); }
          const steps = 6, kf = [];
          for (let i = 0; i <= steps; i++) kf.push({ transform: tip(b.x + (b.w * i) / steps, b.y + (i % 2 ? -3 : 2)) });
          anims.push(pencil.animate(kf, { duration: dur, easing: 'linear', fill: 'forwards' }));
          const bar = b.el.animate([{ transform: 'scaleX(0)' }, { transform: 'scaleX(1)' }], { duration: dur, easing: 'cubic-bezier(.4,.1,.5,1)', fill: 'forwards' });
          anims.push(bar);
          await sleep(dur);
          px = b.x + b.w; py = b.y;
        }
      }
      if (dead) return;
      pencil.animate([{ transform: `translate(${px - 3}px, ${py - 37}px)`, opacity: 1 }, { transform: `translate(${px + 20}px, ${py - 60}px) rotate(18deg)`, opacity: 0 }], { duration: 450, easing: 'ease-in', fill: 'forwards' });
    }
    run();

    // if the window is resized, just show the finished highlights in their new places
    let rt;
    const onResize = () => { clearTimeout(rt); rt = setTimeout(() => { dead = true; anims.forEach((a) => { try { a.cancel(); } catch (_) {} }); pencil.style.opacity = 0; pencil.getAnimations().forEach((a) => a.cancel()); settle(); }, 150); };
    addEventListener('resize', onResize);
    return () => { dead = true; clearTimeout(rt); removeEventListener('resize', onResize); anims.forEach((a) => { try { a.cancel(); } catch (_) {} }); layer.remove(); pencil.remove(); };
  }, []);
  return null;
}
