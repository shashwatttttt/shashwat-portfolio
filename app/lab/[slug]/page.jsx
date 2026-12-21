import { notFound } from 'next/navigation';
import { EXPERIMENTS } from '../../../data/experiments';
import '../../../components/experiments.css';

// /lab/<slug> shows public/lab/<slug>/index.html in a frame. Only slugs listed in data/experiments.js (with page: true) work.
const find = (slug) => EXPERIMENTS.find((e) => e.slug === slug && e.page && /^[a-z0-9-]+$/.test(slug));

export async function generateMetadata({ params }) {
  const { slug } = await params;
  const e = find(slug);
  return { title: e ? `${e.title} · Experiments` : 'Experiment' };
}

export default async function Lab({ params }) {
  const { slug } = await params;
  const e = find(slug);
  if (!e) notFound();
  return (
    <section className="wrap sec" style={{ width: 'min(1100px, 100% - 40px)', paddingTop: 96 }}>
      <div className="lab-top">
        <a className="mono" href="/#lab">← back to experiments</a>
        <a className="mono" href={`/lab/${slug}/index.html`} target="_blank" rel="noopener noreferrer">open full screen ↗</a>
      </div>
      <h1 className="head" style={{ fontSize: '2rem', marginBottom: 4 }}>{e.title}</h1>
      <p style={{ color: 'var(--mut)', marginBottom: 16 }}>{e.desc}</p>
      <iframe className="lab-frame" title={e.title} src={`/lab/${slug}/index.html`} allow="fullscreen; autoplay; clipboard-write" />
    </section>
  );
}
