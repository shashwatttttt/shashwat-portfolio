import "./articles.css";
import Link from 'next/link';
import { WRITEUPS } from '../data/content';
import { ARTICLES } from '../data/articles';

const fmt = (d) => new Date(d + 'T00:00:00Z').toLocaleDateString('en-GB', { month: 'short', year: 'numeric', timeZone: 'UTC' });

export default function Writeups() {
  return (
    <>
      <div className="wr-list">
        {ARTICLES.slice(0, 4).map((a) => (
          <Link key={a.slug} className="wr" href={`/writeups/${a.slug}`}>
            <div>
              <h4 className="head">{a.title}</h4>
              <p>{a.summary}</p>
            </div>
            <span className="mono badge">{fmt(a.date)}</span>
          </Link>
        ))}
        {WRITEUPS.map((w) => (
          <div key={w.title} className="wr">
            <div>
              <h4 className="head">{w.title}</h4>
              <p>{w.text}</p>
            </div>
            <span className="mono badge wip">coming soon</span>
          </div>
        ))}
      </div>
      <Link className="mono ar-more" href="/writeups">all {ARTICLES.length} writeups →</Link>
    </>
  );
}
