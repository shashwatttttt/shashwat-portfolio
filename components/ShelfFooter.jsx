'use client';
import './shelffooter.css';
import { useEffect, useState } from 'react';
import { ME } from '../data/content';
import { QUOTES } from '../data/quotes';

// The big closing card on /shelf: a quote, a short "get in touch", your links, and the footer line.
// A "Book a call" button appears if you add  call: 'https://cal.com/you'  to ME.links in data/content.js.
function Out({ href, children }) {
  if (!href) return <span className="sf-chip off mono" title="add this in data/content.js">{children}</span>;
  return <a className="sf-chip mono" href={href} target="_blank" rel="noopener noreferrer">{children} <span aria-hidden="true">↗</span></a>;
}

export default function ShelfFooter() {
  const L = ME.links;
  const [q, setQ] = useState(QUOTES[4] || QUOTES[0]);
  useEffect(() => { setQ(QUOTES[Math.floor(Math.random() * QUOTES.length)]); }, []);
  return (
    <section className="sf-wrap shelf-end" aria-label="Contact and footer">
      <div className="sf-card">
        <figure className="sf-quote">
          <svg className="sf-qm" viewBox="0 0 40 32" aria-hidden="true"><path d="M2 30V17C2 8 7 2 16 1v6c-4 1-6 4-6 8h6v15zM24 30V17c0-9 5-15 14-16v6c-4 1-6 4-6 8h6v15z" /></svg>
          <blockquote className="head">“{q.q}”</blockquote>
          <figcaption className="head">– {q.by} <i aria-hidden="true" /></figcaption>
        </figure>

        <div className="sf-touch">
          <div>
            <p className="mono sf-kick">get in touch · collaboration</p>
            <h2 className="head sf-h">let’s build something great.</h2>
            <p className="sf-p">Open to conversations about AI and application security, CTFs and open-source, or just talking tech. Drop a line{L.call ? ' or book a quick intro chat' : ''}.</p>
          </div>
          <div className="sf-cta">
            {L.call ? <a className="sf-btn solid" href={L.call} target="_blank" rel="noopener noreferrer"><svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="5" width="18" height="16" rx="2" /><path d="M3 10h18M8 3v4M16 3v4" /></svg>Book a 30m call <span aria-hidden="true">↗</span></a> : null}
            {L.email
              ? <a className="sf-btn" href={`mailto:${L.email}`}><svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="5" width="18" height="14" rx="2" /><path d="m3 7 9 6 9-6" /></svg>{L.email}</a>
              : <span className="sf-btn off" title="add your email in data/content.js"><svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="5" width="18" height="14" rx="2" /><path d="m3 7 9 6 9-6" /></svg>email · add in data/content.js</span>}
          </div>
        </div>

        <div className="sf-find">
          <span className="head sf-fl">find me online →</span>
          <Out href={L.github}>GitHub</Out>
          <Out href={L.linkedin}>LinkedIn</Out>
          <Out href={L.leetcode}>LeetCode</Out>
          {L.twitter ? <Out href={L.twitter}>Twitter / X</Out> : null}
          {L.resume ? <Out href={L.resume}>Résumé</Out> : null}
        </div>

        <div className="sf-base">
          <p className="mono"><b className="head">{ME.name}</b> · © 2026 · crafted with ink &amp; code</p>
          <button type="button" className="sf-top mono" onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}>back to top <span aria-hidden="true">↑</span></button>
        </div>
      </div>
    </section>
  );
}
