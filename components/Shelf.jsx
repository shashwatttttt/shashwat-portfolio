'use client';
import { useState } from 'react';
import { SHELF } from '../data/shelf';

const hue = (t) => [...t].reduce((h, c) => (h * 31 + c.charCodeAt(0)) % 360, 5);

function Cover({ b }) {
  const [bad, setBad] = useState(false);
  // Picture at public/shelf/<slug>.webp if you add one, otherwise a drawn book cover.
  return (
    <div className="bk-cover" style={{ '--h': hue(b.title) }}>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <div className="bk-art" aria-hidden="true"><b className="head">{b.title}</b><span className="mono">{b.by.split(' ').slice(-1)[0]}</span></div>
      {!bad ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={`/shelf/${b.slug}.webp`} alt={`Cover of ${b.title}`} onError={() => setBad(true)} />
      ) : null}
    </div>
  );
}

export default function Shelf() {
  return (
    <section className="wrap sec shelf">
      <a className="mono back" href="/">← back to portfolio</a>
      <p className="mono kicker"><i /> personal library · on my desk</p>
      <h1 className="head big">currently reading</h1>
      <div className="win">
        <div className="win-bar mono"><i /><i /><i /><span>/shelf · {SHELF.length} active book{SHELF.length === 1 ? '' : 's'}</span></div>
        <ul className="bk-list">
          {SHELF.map((b) => (
            <li key={b.slug} className="bk">
              <Cover b={b} />
              <div className="bk-body">
                <h2 className="bk-t">{b.title}</h2>
                <p className="mono bk-by">by {b.by}</p>
                <p className="bk-tags">{b.tags.map((t) => <span key={t} className="mono">{t}</span>)}</p>
                {b.link ? <a className="chip" href={b.link} target="_blank" rel="noopener noreferrer">Goodreads <span aria-hidden="true">↗</span></a> : null}
              </div>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
