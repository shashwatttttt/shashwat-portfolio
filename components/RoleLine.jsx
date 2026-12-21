'use client';
import './roleline.css';
import { useEffect, useRef, useState } from 'react';

// The role under your name gets "selected" like text in an editor, then swapped for the next one.
// Underneath: where you are and how many people have visited (read from /api/visit, hidden if unavailable).
export default function RoleLine({ roles, location }) {
  const [i, setI] = useState(0);
  const [sel, setSel] = useState(false);
  const [views, setViews] = useState(null);
  const timers = useRef([]);

  useEffect(() => {
    if (roles.length < 2) return;
    const id = setInterval(() => {
      setSel(true);
      timers.current.push(setTimeout(() => { setI((v) => (v + 1) % roles.length); setSel(false); }, 700));
    }, 3400);
    return () => { clearInterval(id); timers.current.forEach(clearTimeout); timers.current = []; };
  }, [roles.length]);

  useEffect(() => {
    let alive = true;
    fetch('/api/visit').then((r) => (r.ok ? r.json() : null)).then((j) => { if (alive && j && typeof j.count === 'number') setViews(j.count); }).catch(() => {});
    return () => { alive = false; };
  }, []);

  return (
    <div className="roleline">
      <p className="role-now head" aria-live="polite">
        <span className={`rt${sel ? ' sel' : ''}`} key={i}>{roles[i]}</span>
      </p>
      <p className="role-meta mono">
        <span><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 21s-7-6.2-7-11a7 7 0 0 1 14 0c0 4.8-7 11-7 11z" /><circle cx="12" cy="10" r="2.5" /></svg>{location}</span>
        {views != null ? <span><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12z" /><circle cx="12" cy="12" r="3" /></svg>{views.toLocaleString('en-IN')} views</span> : null}
      </p>
    </div>
  );
}
