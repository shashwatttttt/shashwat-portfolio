import Link from 'next/link';
import { notFound } from 'next/navigation';
import { ARTICLES } from '../../../data/articles';
import '../../../components/articles.css';
import CopyCode from '../../../components/CopyCode';

const find = (slug) => ARTICLES.find((a) => a.slug === slug);
const fmt = (d) => new Date(d + 'T00:00:00Z').toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' });

export function generateStaticParams() { return ARTICLES.map((a) => ({ slug: a.slug })); }
export const dynamicParams = false;

export async function generateMetadata({ params }) {
  const { slug } = await params;
  const a = find(slug);
  if (!a) return { title: 'Writeup' };
  return { title: `${a.title} · Shashwat Tiwari`, description: a.summary, openGraph: { title: a.title, description: a.summary, type: 'article', ...(a.cover ? { images: [a.cover] } : {}) } };
}

export default async function Article({ params }) {
  const { slug } = await params;
  const i = ARTICLES.findIndex((a) => a.slug === slug);
  if (i < 0) notFound();
  const a = ARTICLES[i], next = ARTICLES[i + 1] || ARTICLES[0];
  return (
    <article className="wrap sec ar-wrap ar-read">
      <Link className="mono ar-back" href="/writeups">← all writeups</Link>
      <header>
        <p className="mono ar-meta">{fmt(a.date)} · {a.minutes} min read</p>
        <h1 className="head ar-h1">{a.title}</h1>
        <p className="ar-tags">{a.tags.map((t) => <span key={t} className="mono">{t}</span>)}<button type="button" className="ar-sharelink mono">copy link</button></p>
      </header>
      <CopyCode />
      <div className="ar-body" dangerouslySetInnerHTML={{ __html: a.html }} />
      <footer className="ar-foot">
        <p className="mono">Originally published on <a href={a.medium} target="_blank" rel="noopener noreferrer">Medium ↗</a></p>
        {next && next.slug !== a.slug ? <Link className="ar-next" href={`/writeups/${next.slug}`}><span className="mono">read next →</span><b className="head">{next.title}</b></Link> : null}
      </footer>
    </article>
  );
}
