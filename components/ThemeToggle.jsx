'use client';
import { useEffect, useState } from 'react';

// A small sun / moon switch: the active side is lit.
export default function ThemeToggle() {
  const [dark, setDark] = useState(null);
  useEffect(() => {
    const read = () => { const r = document.documentElement; setDark(r.dataset.theme ? r.dataset.theme === 'dark' : matchMedia('(prefers-color-scheme: dark)').matches); };
    read();
    const mo = new MutationObserver(read);
    mo.observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });
    return () => mo.disconnect();
  }, []);
  const set = (next) => {
    const root = document.documentElement;
    root.classList.add('tx');
    root.dataset.theme = next;
    try { localStorage.setItem('theme', next); } catch (_) {}
    setTimeout(() => root.classList.remove('tx'), 450);
  };
  return (
    <div className="tt" role="group" aria-label="Switch between paper and chalkboard">
      <button type="button" aria-pressed={dark === false} aria-label="Paper (light)" title="paper" onClick={() => set('light')}>
        <svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="4" /><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4" /></svg>
      </button>
      <button type="button" aria-pressed={dark === true} aria-label="Chalkboard (dark)" title="chalkboard" onClick={() => set('dark')}>
        <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M20 14.5A8.5 8.5 0 0 1 9.5 4 8.5 8.5 0 1 0 20 14.5z" /></svg>
      </button>
    </div>
  );
}
