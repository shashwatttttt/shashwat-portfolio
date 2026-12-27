'use client';
import './quotes.css';
import { useEffect, useRef, useState } from 'react';
import { QUOTES } from '../data/quotes';

const EVERY = 5500;

// A quote that changes by itself every few seconds. It only waits while someone is moving through it with the KEYBOARD (clicking the arrows or dots with a mouse or finger never pauses it). A little "YOU" pill follows your cursor around the card.
export default function Quotes({ n = 7 }) {
  const [i, setI] = useState(0);
  const [paused, setPaused] = useState(false);
  const you = useRef(null);
  const go = (d) => setI((v) => (v + d + QUOTES.length) % QUOTES.length);

  useEffect(() => {
    if (paused) return;
    const t = setInterval(() => go(1), EVERY);
    return () => clearInterval(t);
  }, [paused, i]);

  const track = (e) => {
    if (e.pointerType !== 'mouse' || !you.current) return;
    const b = e.currentTarget.getBoundingClientRect();
    you.current.style.opacity = 1;
    you.current.style.transform = `translate(${e.clientX - b.left + 16}px, ${e.clientY - b.top + 20}px)`;
  };
  const q = QUOTES[i];
  return (
    <section className="wrap sec" id="words">
      <div className="sec-head">
        <span className="mono num">{String(n).padStart(2, '0')}</span>
        <h2 className="head">Words</h2>
        <span className="mono aside">lines I keep coming back to</span>
      </div>

      <div className="quote-card" onPointerMove={track} onPointerLeave={() => { you.current && (you.current.style.opacity = 0); }}
        onFocus={(e) => { try { if (e.target.matches(':focus-visible')) setPaused(true); } catch (_) {} }} onBlur={() => setPaused(false)}
        tabIndex={0} onKeyDown={(e) => { if (e.key === 'ArrowRight') go(1); if (e.key === 'ArrowLeft') go(-1); }} aria-roledescription="carousel" aria-label="Quotes">
        <span className="qmark head" aria-hidden="true">“</span>
        <figure key={i} className="q-fig" aria-live={paused ? 'polite' : 'off'}>
          <blockquote className="q-text">{q.q}</blockquote>
          <figcaption className="mono">— {q.by}</figcaption>
        </figure>
        <div className="q-ctl">
          <button type="button" className="ic" onClick={() => go(-1)} aria-label="Previous quote"><svg viewBox="0 0 24 24"><path d="M15 5l-7 7 7 7" /></svg></button>
          <div className="q-dots" role="tablist" aria-label="Choose a quote">
            {QUOTES.map((_, k) => (
              <button key={k} type="button" role="tab" aria-selected={k === i} aria-label={`Quote ${k + 1}`} className={k === i ? 'on' : ''} onClick={() => setI(k)}>
                {k === i ? <s key={`${i}-${paused}`} className={paused ? 'hold' : ''} /> : null}
              </button>
            ))}
          </div>
          <button type="button" className="ic" onClick={() => go(1)} aria-label="Next quote"><svg viewBox="0 0 24 24"><path d="M9 5l7 7-7 7" /></svg></button>
        </div>
        <span className="you mono" ref={you} aria-hidden="true">YOU</span>
      </div>
    </section>
  );
}
