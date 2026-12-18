'use client';
import './notes.css';
import { useEffect, useRef, useState } from 'react';

const DAY = 864e5;

function useCounter() {
  const [n, setN] = useState(null);       // real number from the server
  const [shown, setShown] = useState(0);  // number on the odometer (counts up)
  const [state, setState] = useState('loading'); // loading | live | off

  useEffect(() => {
    let alive = true;
    let last = 0;
    try { last = Number(localStorage.getItem('visited-at') || 0); } catch (_) {}
    const fresh = Date.now() - last > DAY;      // count this browser once a day
    fetch('/api/visit', { method: fresh ? 'POST' : 'GET' })
      .then((r) => (r.ok ? r.json() : Promise.reject(r.status)))
      .then((j) => {
        if (!alive) return;
        setN(j.count); setState('live');
        if (fresh) { try { localStorage.setItem('visited-at', String(Date.now())); } catch (_) {} }
      })
      .catch(() => alive && setState('off'));
    return () => { alive = false; };
  }, []);

  useEffect(() => {
    if (n == null) return;
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) { setShown(n); return; }
    let raf; const t0 = performance.now(), D = 1200;
    const step = (t) => {
      const p = Math.min(1, (t - t0) / D);
      setShown(Math.round(n * (1 - Math.pow(1 - p, 3))));
      if (p < 1) raf = requestAnimationFrame(step);
    };
    raf = requestAnimationFrame(step);
    return () => cancelAnimationFrame(raf);
  }, [n]);

  return { n, shown, state };
}

export default function Notes({ n = 6 }) {
  const { shown, state } = useCounter();
  const [f, setF] = useState({ name: '', email: '', message: '', website: '' });
  const [st, setSt] = useState({ s: 'idle', msg: '' }); // idle | sending | done | error
  const form = useRef(null);
  const set = (k) => (e) => setF((v) => ({ ...v, [k]: e.target.value }));

  async function submit(e) {
    e.preventDefault();
    if (st.s === 'sending') return;
    if (!f.name.trim()) return setSt({ s: 'error', msg: 'Please add your name.' });
    if (f.message.trim().length < 3) return setSt({ s: 'error', msg: 'Please write a short message.' });
    setSt({ s: 'sending', msg: '' });
    try {
      const r = await fetch('/api/impression', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(f) });
      const j = await r.json().catch(() => ({}));
      if (r.status === 503) return setSt({ s: 'error', msg: 'Notes are switched off on this copy of the site (no database connected yet).' });
      if (!r.ok) return setSt({ s: 'error', msg: j.error || 'Something went wrong. Try again.' });
      setF({ name: '', email: '', message: '', website: '' });
      setSt({ s: 'done', msg: 'Thank you! Your note was saved privately.' });
    } catch (_) {
      setSt({ s: 'error', msg: 'Network problem. Try again.' });
    }
  }

  const digits = String(shown).padStart(5, '0').split('');
  return (
    <section className="wrap sec" id="notes">
      <div className="sec-head">
        <span className="mono num">{String(n).padStart(2, '0')}</span>
        <h2 className="head">Leave a note</h2>
        <span className="mono aside">private · only I can read it</span>
      </div>

      <div className="notes-grid">
        <div className="counter">
          <p className="mono k">visitors so far</p>
          <div className={`odo${state === 'live' ? ' on' : ''}`} role="img" aria-label={state === 'live' ? `${shown} visitors` : 'visitor counter'}>
            {digits.map((d, i) => <span key={i} className="mono">{d}</span>)}
          </div>
          <p className="mono sub2">
            {state === 'loading' ? 'counting…' : state === 'off' ? 'counter is in preview mode (no database connected)' : 'each browser counts once a day · no cookies, no IP stored'}
          </p>
        </div>

        <form ref={form} className="note-form" onSubmit={submit} noValidate>
          <label>
            <span className="mono">name</span>
            <input value={f.name} onChange={set('name')} maxLength={60} autoComplete="name" required />
          </label>
          <label>
            <span className="mono">email <i>(optional, only if you want a reply)</i></span>
            <input type="email" value={f.email} onChange={set('email')} maxLength={120} autoComplete="email" />
          </label>
          <label>
            <span className="mono">message</span>
            <textarea value={f.message} onChange={set('message')} maxLength={600} rows={4} required />
          </label>
          {/* honeypot: hidden from people, bots fill it in */}
          <div className="hp" aria-hidden="true">
            <label>Website<input tabIndex={-1} autoComplete="off" value={f.website} onChange={set('website')} /></label>
          </div>
          <div className="nf-row">
            <button className="chip solid" type="submit" disabled={st.s === 'sending'}>{st.s === 'sending' ? 'Sending…' : 'Send note'}</button>
            <span className="mono count">{f.message.length}/600</span>
          </div>
          <p className={`mono nf-msg ${st.s}`} role="status" aria-live="polite">{st.msg}</p>
          <p className="mono priv">Your name, message and email (if given) are stored privately in a database and used only to read and reply. Ask me to delete them any time.</p>
        </form>
      </div>
    </section>
  );
}
