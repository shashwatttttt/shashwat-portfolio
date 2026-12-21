'use client';
import { useEffect } from 'react';

// Things float up gently as you scroll to them. Marks are added by script only, so nothing is ever hidden without JS.
const SEL = '.sec-head, .about-lead, .about-list li, .fact, .proj-grid .card, .tabs, .gh-card, .lc-card, .counter, .note-form, .contact-card, .stack-grid, .ex-list, .quote-card';
export default function Reveal() {
  useEffect(() => {
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const io = new IntersectionObserver((list) => {
      for (const en of list) {
        if (!en.isIntersecting) continue;
        const el = en.target;
        io.unobserve(el);
        el.classList.add('in');
        setTimeout(() => el.classList.remove('rv', 'in'), 900); // clean up so hover effects keep working
      }
    }, { threshold: 0.08, rootMargin: '0px 0px -6% 0px' });
    const t = setTimeout(() => {
      document.querySelectorAll(SEL).forEach((el, i) => {
        if (el.getBoundingClientRect().top < innerHeight * 0.9) return;   // already on screen: leave alone
        el.style.setProperty('--rd', `${(i % 4) * 70}ms`);
        el.classList.add('rv');
        io.observe(el);
      });
    }, 150);
    return () => { clearTimeout(t); io.disconnect(); };
  }, []);
  return null;
}
