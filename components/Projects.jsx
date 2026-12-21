'use client';
import { useEffect, useRef, useState } from 'react';
import { PROJECTS } from '../data/content';

const LABEL = { security: 'Security', ai: 'AI', fullstack: 'Full-stack', frontend: 'Frontend', backend: 'Backend' };
// "ffuf-GUI" -> "ffuf-gui". Drop a picture at public/projects/<slug>.webp and it shows up by itself.
const slug = (t) => t.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
const hash = (t) => [...t].reduce((h, c) => (h * 31 + c.charCodeAt(0)) % 360, 7);

function Cover({ p }) {
  const [bad, setBad] = useState(false);
  const img = useRef(null);
  useEffect(() => {
    const i = img.current;
    if (i && i.complete && i.naturalWidth === 0) setBad(true); // failed before React attached onError
  }, []);
  const src = p.image || `/projects/${slug(p.title)}.webp`;
  return (
    <>
    <div className="chrome mono" aria-hidden="true"><i /><i /><i /><span>{slug(p.title)}.app</span><s /></div>
    <div className="cover">
      {!bad ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img ref={img} src={src} alt={`${p.title} preview`} onLoad={(e) => e.currentTarget.naturalWidth === 0 && setBad(true)} onError={() => setBad(true)} />
      ) : (
        <div className="cover-art head" style={{ '--a': `${hash(p.title)}deg` }} aria-hidden="true">
          <span>{p.title[0]}</span>
        </div>
      )}
      <div className="badges">
        {p.live ? <span className="badge live">● live</span> : null}
        {p.wip ? <span className="badge wip">in progress</span> : null}
        {p.featured ? <span className="badge feat">featured</span> : null}
      </div>
    </div>
    </>
  );
}

export default function Projects() {
  const tags = ['all', ...new Set(PROJECTS.flatMap((p) => p.tags))];
  const [f, setF] = useState('all');
  const list = PROJECTS.filter((p) => f === 'all' || p.tags.includes(f));
  return (
    <div>
      <div className="tabs" role="group" aria-label="Filter projects">
        {tags.map((t) => (
          <button key={t} className={f === t ? 'on' : ''} aria-pressed={f === t} onClick={() => setF(t)}>
            {t === 'all' ? 'All' : LABEL[t] || t}
          </button>
        ))}
      </div>
      <div className="proj-grid">
        {list.map((p) => (
          <article key={p.title} className={`card${p.featured ? ' featured' : ''}`}>
            {p.featured ? <span className="tape" aria-hidden="true" /> : null}
            <Cover p={p} />
            <div className="card-body">
              <h4 className="head">{p.title}</h4>
              <p>{p.text}</p>
              <div className="stack mono">
                {p.stack.map((s) => <span key={s}>{s}</span>)}
              </div>
              {p.live || p.github ? (
                <div className="card-links">
                  {p.live ? <a href={p.live} target="_blank" rel="noopener noreferrer">Live site ↗</a> : null}
                  {p.github ? <a href={p.github} target="_blank" rel="noopener noreferrer">Code ↗</a> : null}
                </div>
              ) : null}
            </div>
          </article>
        ))}
      </div>
    </div>
  );
}
