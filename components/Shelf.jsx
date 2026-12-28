'use client';
import { useState, useRef, useEffect } from 'react';
import { SHELF } from '../data/shelf';

const hue = (t) => [...t].reduce((h, c) => (h * 31 + c.charCodeAt(0)) % 360, 5);
const GROUPS = [['reading', 'reading now'], ['next', 'up next'], ['done', 'finished']];

function Cover({ b }) {
  const [ok, setOk] = useState(false);
  const ref = useRef(null);
  // Picture at public/shelf/<slug>.webp if you add one, otherwise a drawn book cover.
  // The picture stays invisible until it has really loaded, so a missing file never shows a broken-image icon.
  useEffect(() => { const i = ref.current; if (i && i.complete && i.naturalWidth > 0) setOk(true); }, []);
  return (
    <div className="bk-cover" style={{ '--h': hue(b.title) }}>
      <div className="bk-art" aria-hidden="true"><b className="head">{b.title}</b><span className="mono">{b.by.split(' ').slice(-1)[0]}</span></div>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img ref={ref} src={`/shelf/${b.slug}.webp`} alt="" aria-hidden="true" onLoad={(e) => setOk(e.currentTarget.naturalWidth > 0)} onError={() => setOk(false)} style={{ opacity: ok ? 1 : 0 }} />
    </div>
  );
}

function Btn({ href, icon, children }) {
  return (
    <a className="bk-btn mono" href={href} target="_blank" rel="noopener noreferrer">
      <svg viewBox="0 0 24 24" aria-hidden="true">{icon}</svg>{children}<span aria-hidden="true">↗</span>
    </a>
  );
}

export default function Shelf() {
  const active = SHELF.filter((b) => b.status === 'reading').length;
  return (
    <section className="wrap sec shelf">
      <a className="mono back" href="/">← back to portfolio</a>
      <p className="mono kicker"><i /> personal library · on my desk</p>
      <h1 className="head big">currently reading</h1>
      <div className="win">
        <div className="win-bar mono"><i /><i /><i /><span>/shelf · {active} active book{active === 1 ? '' : 's'} · {SHELF.length} on the desk</span></div>
        {GROUPS.map(([st, title]) => {
          const books = SHELF.filter((b) => (b.status || 'reading') === st);
          if (!books.length) return null;
          return (
            <div key={st} className="bk-group">
              <h2 className="mono bk-gh"><span>{title}</span><em>{books.length}</em></h2>
              <ul className="bk-list">
                {books.map((b) => (
                  <li key={b.slug} className={`bk ${st}`}>
                    <Cover b={b} />
                    <div className="bk-body">
                      <h3 className="bk-t">{b.title}</h3>
                      <p className="mono bk-by">by {b.by}</p>
                      <p className="bk-tags">{b.tags.map((t) => <span key={t} className="mono">{t}</span>)}</p>
                      <div className="bk-btns">
                        {b.goodreads ? <Btn href={b.goodreads} icon={<path d="M5 4h6a3 3 0 0 1 3 3v13a2 2 0 0 0-2-2H5zM19 4h-5v14h5z" />}>Goodreads</Btn> : null}
                        {b.amazon ? <Btn href={b.amazon} icon={<><path d="M6 6h14l-2 9H8z" /><path d="M6 6 5 3H2" /><circle cx="9" cy="19" r="1.4" /><circle cx="17" cy="19" r="1.4" /></>}>Buy on Amazon</Btn> : null}
                      </div>
                    </div>
                    {st === 'done' ? <span className="bk-stamp head" aria-hidden="true">read ✓</span> : null}
                  </li>
                ))}
              </ul>
            </div>
          );
        })}
      </div>
      <p className="mono bk-foot">more on the way. the list changes whenever I finish something.</p>
    </section>
  );
}
