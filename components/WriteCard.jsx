'use client';
import Link from 'next/link';
import { useEffect, useRef, useState } from 'react';

const MON = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
const when = (d) => { const x = new Date(d + 'T00:00:00Z'); return `${MON[x.getUTCMonth()]} ${x.getUTCFullYear()}`; };

// The cover stays invisible until it has really loaded, so a missing picture never shows a broken-image icon.
function Cover({ src, letter }) {
  const [ok, setOk] = useState(false);
  const ref = useRef(null);
  useEffect(() => { const i = ref.current; if (i && i.complete && i.naturalWidth > 0) setOk(true); }, []);
  return (
    <div className="wl-pic">
      <span className="head wl-letter" aria-hidden="true">{letter}</span>
      {src ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img ref={ref} src={src} alt="" loading="lazy" onLoad={(e) => setOk(e.currentTarget.naturalWidth > 0)} onError={() => setOk(false)} style={{ opacity: ok ? 1 : 0 }} />
      ) : null}
    </div>
  );
}

export default function WriteCard({ a }) {
  return (
    <Link href={`/writeups/${a.slug}`} className="wl-card">
      <i className="wl-clip" aria-hidden="true" />
      <Cover src={a.cover} letter={(a.title.match(/[A-Za-z0-9]/) || ['W'])[0].toUpperCase()} />
      {a.tags[0] ? <span className="mono wl-badge">{a.tags[0].toLowerCase()}</span> : null}
      <h3 className="head wl-t">{a.title}</h3>
      <p className="mono wl-meta">{when(a.date)} · {a.minutes} min read</p>
      <p className="wl-s">{a.summary}</p>
      <div className="wl-foot"><span className="mono">ARTICLE</span><span className="mono wl-go">read <b aria-hidden="true">↗</b></span></div>
    </Link>
  );
}
