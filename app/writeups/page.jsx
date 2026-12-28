import Link from 'next/link';
import { ARTICLES } from '../../data/articles';
import '../../components/articles.css';

export const metadata = { title: 'Writeups · Shashwat Tiwari', description: 'Articles on security, hacking tools and secure development.' };

const fmt = (d) => new Date(d + 'T00:00:00Z').toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric', timeZone: 'UTC' });

export default function WriteupsPage() {
  return (
    <section className="wrap sec ar-wrap">
      <Link className="mono ar-back" href="/#work">← back home</Link>
      <h1 className="head ar-h1">Writeups</h1>
      <p className="ar-sub">Notes on security, hacking tools and secure development. First published on Medium.</p>
      <div className="ar-grid">
        {ARTICLES.map((a) => (
          <Link key={a.slug} href={`/writeups/${a.slug}`} className="ar-card">
            {a.cover ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={a.cover} alt="" loading="lazy" referrerPolicy="no-referrer" />
            ) : <div className="ar-noimg head">{a.title.slice(0, 1)}</div>}
            <div className="ar-card-b">
              <span className="mono ar-meta">{fmt(a.date)} · {a.minutes} min read</span>
              <h2 className="head">{a.title}</h2>
              <p>{a.summary}</p>
            </div>
          </Link>
        ))}
      </div>
    </section>
  );
}
