'use client';
import { useEffect } from 'react';
import './navfx.css';
import Snow from './Snow';

// 1) Things float up gently as you scroll to them. Marks are added by script only, so nothing is ever hidden without JS.
const SEL = '.sec-head, .about-lead, .about-list li, .fact, .proj-grid .card, .tabs, .gh-card, .lc-card, .counter, .note-form, .contact-card, .stack-grid, .ex-list, .quote-card';
const SEL2 = '.board, .wl-card, .sub-h, .wl-all, .bk';

// 2) Smooth, eased scrolling for a mouse wheel (touch and keyboard stay native), a scroll-progress line,
//    a "scrolled" flag for the nav, and the current section highlighted in the nav.
export default function Reveal() {
  useEffect(() => {
    const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
    const root = document.documentElement;
    const max = () => Math.max(0, root.scrollHeight - innerHeight);

    // ----- progress line + nav state + scroll-spy
    const bar = document.createElement('div'); bar.className = 'fx-progress'; bar.setAttribute('aria-hidden', 'true'); document.body.appendChild(bar);
    let ticking = false;
    const ids = () => [...document.querySelectorAll('.nav a[href*="#"]')].map((a) => [a, document.getElementById(a.getAttribute('href').split('#')[1])]);
    const paint = () => {
      ticking = false;
      const y = scrollY, m = max();
      bar.style.transform = `scaleX(${m ? Math.min(1, y / m) : 0})`;
      if (y > 28) root.dataset.scrolled = '1'; else delete root.dataset.scrolled;
      let cur = null;
      for (const [a, el] of ids()) { a.classList.remove('on'); if (el && el.getBoundingClientRect().top < innerHeight * 0.42) cur = a; }
      if (cur) cur.classList.add('on');
    };
    const onScroll = () => { if (!ticking) { ticking = true; requestAnimationFrame(paint); } };
    addEventListener('scroll', onScroll, { passive: true }); addEventListener('resize', onScroll);
    paint();

    // ----- smooth wheel
    let target = scrollY, cur = scrollY, raf = 0, prev = scrollY, vAvg = 0;
    const smooth = !reduce && !matchMedia('(pointer: coarse)').matches;
    const go = (y) => scrollTo({ top: y, left: 0, behavior: 'instant' });
    const loop = () => {
      cur += (target - cur) * 0.13;
      if (Math.abs(target - cur) < 0.4) cur = target;
      go(cur);
      vAvg += ((cur - prev) - vAvg) * 0.25; prev = cur;
      root.style.setProperty('--sv', Math.max(-22, Math.min(22, -vAvg * 0.9)).toFixed(2));
      if (cur !== target || Math.abs(vAvg) > 0.05) raf = requestAnimationFrame(loop); else { raf = 0; root.style.setProperty('--sv', '0'); }
    };
    const run = () => { if (!raf) { prev = cur; raf = requestAnimationFrame(loop); } };
    const inner = (el, dy) => {            // a scrollable box under the pointer keeps its own scrolling
      for (let n = el; n && n !== document.body && n !== root; n = n.parentElement) {
        const s = getComputedStyle(n);
        if (/(auto|scroll)/.test(s.overflowY) && n.scrollHeight > n.clientHeight + 1) {
          if (dy < 0 ? n.scrollTop > 0 : n.scrollTop + n.clientHeight < n.scrollHeight - 1) return true;
        }
      }
      return false;
    };
    const onWheel = (e) => {
      if (e.ctrlKey || e.defaultPrevented || e.deltaX && Math.abs(e.deltaX) > Math.abs(e.deltaY)) return;
      if (document.body.dataset.modal || document.querySelector('.mb, .ck-back')) return;
      const dy = e.deltaMode === 1 ? e.deltaY * 34 : e.deltaMode === 2 ? e.deltaY * innerHeight : e.deltaY;
      if (inner(e.target, dy)) return;
      e.preventDefault();
      if (!raf) { cur = target = scrollY; }
      target = Math.max(0, Math.min(max(), target + dy));
      run();
    };
    const onNative = () => { if (!raf) cur = target = scrollY; };         // keyboard, scrollbar drag, find-in-page
    const onClick = (e) => {
      const a = e.target.closest && e.target.closest('a[href]');
      if (!a || e.defaultPrevented || e.metaKey || e.ctrlKey || e.shiftKey || a.target === '_blank') return;
      const u = new URL(a.href, location.href);
      if (u.origin !== location.origin || u.pathname !== location.pathname || !u.hash || u.hash === '#') return;
      const el = document.getElementById(decodeURIComponent(u.hash.slice(1)));
      if (!el) return;
      e.preventDefault();
      const to = Math.max(0, Math.min(max(), el.getBoundingClientRect().top + scrollY - 84));
      if (!raf) cur = target = scrollY;
      target = to; run();
      history.replaceState(null, '', u.hash);
    };
    if (smooth) {
      addEventListener('wheel', onWheel, { passive: false });
      addEventListener('scroll', onNative, { passive: true });
      document.addEventListener('click', onClick);
    }

    // ----- reveal on scroll
    let io = null, t = 0;
    if (!reduce) {
      io = new IntersectionObserver((list) => {
        for (const en of list) {
          if (!en.isIntersecting) continue;
          const el = en.target; io.unobserve(el);
          el.classList.add('in', 'fx-in');
          setTimeout(() => el.classList.remove('rv', 'in', 'fx-rv', 'fx-in'), 1100);   // clean up so hover effects keep working
        }
      }, { threshold: 0.08, rootMargin: '0px 0px -6% 0px' });
      const mark = (sel, cls) => document.querySelectorAll(sel).forEach((el, i) => {
        if (el.classList.contains('rv') || el.classList.contains('fx-rv')) return;
        if (el.getBoundingClientRect().top < innerHeight * 0.9) return;   // already on screen: leave alone
        el.style.setProperty('--rd', `${(i % 4) * 70}ms`);
        el.classList.add(cls); io.observe(el);
      });
      const scan = () => { mark(SEL, 'rv'); mark(SEL2, 'fx-rv'); };
      t = setTimeout(scan, 150);
      var t2 = setTimeout(scan, 2200);       // late arrivals: boards that fill in after their data loads
    }
    return () => {
      clearTimeout(t); clearTimeout(t2); if (io) io.disconnect();
      removeEventListener('scroll', onScroll); removeEventListener('resize', onScroll);
      removeEventListener('wheel', onWheel); removeEventListener('scroll', onNative); document.removeEventListener('click', onClick);
      cancelAnimationFrame(raf); bar.remove(); root.style.removeProperty('--sv');
    };
  }, []);
  return <Snow />;
}
