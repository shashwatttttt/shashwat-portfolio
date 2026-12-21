'use client';
import './experiments.css';
import { useState } from 'react';
import { EXPERIMENTS } from '../data/experiments';

const hue = (t) => [...t].reduce((h, c) => (h * 31 + c.charCodeAt(0)) % 360, 11);

function Thumb({ e }) {
  const [bad, setBad] = useState(false);
  return (
    <span className="ex-thumb" style={{ '--h': hue(e.title) }}>
      {!bad ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={e.image || `/experiments/${e.slug}.webp`} alt="" onError={() => setBad(true)} />
      ) : (
        <b className="head" aria-hidden="true">{e.title[0]}</b>
      )}
    </span>
  );
}

function Row({ e }) {
  const body = (
    <>
      <Thumb e={e} />
      <span className="ex-main">
        <b className="ex-t">{e.title}</b>
        <span className="ex-d">{e.desc}</span>
      </span>
      <span className="ex-tag mono">{e.tag}</span>
      <span className="ex-go" aria-hidden="true">↗</span>
    </>
  );
  if (e.action === 'memories') {
    return <button type="button" className="ex-row" onClick={() => window.dispatchEvent(new Event('open-memories'))}>{body}</button>;
  }
  if (e.href) return <a className="ex-row" href={e.href} target="_blank" rel="noopener noreferrer">{body}</a>;
  if (e.page) return <a className="ex-row" href={`/lab/${e.slug}`}>{body}</a>;
  return <div className="ex-row off">{body}</div>;
}

export default function Experiments({ n = 4 }) {
  return (
    <section className="wrap sec" id="lab">
      <div className="sec-head">
        <span className="mono num">{String(n).padStart(2, '0')}</span>
        <h2 className="head">Experiments</h2>
        <span className="mono aside">side projects · playground</span>
      </div>
      <p className="ex-lead">Small things I build to understand how stuff works. New ones land here as I finish them.</p>
      <ul className="ex-list">
        {EXPERIMENTS.map((e) => <li key={e.slug}><Row e={e} /></li>)}
        <li>
          <div className="ex-row off next">
            <span className="ex-thumb"><b className="head" aria-hidden="true">?</b></span>
            <span className="ex-main"><b className="ex-t">Next experiment</b><span className="ex-d">cooking<i className="dots" aria-hidden="true"><s /><s /><s /></i></span></span>
            <span className="ex-tag mono">soon</span>
          </div>
        </li>
      </ul>
    </section>
  );
}
