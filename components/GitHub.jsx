'use client';
import './github.css';
import { useEffect, useState } from 'react';
import { ME } from '../data/content';
import Heatmap from './Heatmap';

const KEY = 'gh-cache-v1';
const ago = (iso) => {
  const m = Math.max(0, Math.floor((Date.now() - Date.parse(iso)) / 60000));
  return m < 1 ? 'just now' : m < 60 ? `${m}m ago` : m < 1440 ? `${Math.floor(m / 60)}h ago` : `${Math.floor(m / 1440)}d ago`;
};
const ICON = { push: '↑', create: '+', pr: '⑂' };

function Row({ x }) {
  const name = String(x.repo).split('/').pop();
  const what =
    x.k === 'create' ? ' created a new repository'
    : x.k === 'pr' ? ' pull request'
    : ' ' + (x.n > 1 ? `pushed ${x.n} commits` : 'pushed') + (x.msg ? `: “${x.msg}”` : '');
  const inner = (
    <>
      <i aria-hidden="true">{ICON[x.k] || '•'}</i>
      <span className="tx"><b>{name}</b>{what}</span>
      <time dateTime={x.at}>{ago(x.at)}</time>
    </>
  );
  // only link to github.com, never to anything else
  return /^https:\/\/github\.com\//.test(x.url) ? (
    <a className="gh-row" href={x.url} target="_blank" rel="noopener noreferrer">{inner}</a>
  ) : (
    <div className="gh-row">{inner}</div>
  );
}

export default function GitHub({ n = 4 }) {
  const [d, setD] = useState(null);
  const [state, setState] = useState('loading'); // loading | live | stale | error
  const [why, setWhy] = useState('');
  const [again, setAgain] = useState(0);
  const [, tick] = useState(0);

  useEffect(() => {
    let alive = true;
    try {
      const c = JSON.parse(localStorage.getItem(KEY) || 'null');
      if (c && c.days) { setD(c); setState('stale'); }
    } catch (_) {}
    const pull = () =>
      fetch('/api/github')
        .then((r) => (r.ok ? r.json() : r.json().catch(() => ({})).then((j) => Promise.reject(j.detail || 'HTTP ' + r.status))))
        .then((j) => {
          if (!alive || !j.days) return;
          setD(j); setState('live');
          try { localStorage.setItem(KEY, JSON.stringify(j)); } catch (_) {}
        })
        .catch((e) => { if (!alive) return; setWhy(String(e || 'network error')); setState((s) => (s === 'stale' ? 'stale' : 'error')); });
    pull();
    const t = setInterval(() => !document.hidden && pull(), 60 * 1000);   // refresh every minute while open
    const clock = setInterval(() => tick((v) => v + 1), 30 * 1000);       // keep "x min ago" fresh
    const vis = () => !document.hidden && pull();
    document.addEventListener('visibilitychange', vis);
    return () => { alive = false; clearInterval(t); clearInterval(clock); document.removeEventListener('visibilitychange', vis); };
  }, [again]);

  const profile = ME.links.github;
  return (
    <section className="wrap sec" id="github">
      <div className="sec-head">
        <span className="mono num">{String(n).padStart(2, '0')}</span>
        <h2 className="head">GitHub</h2>
        <a className="mono aside" href={profile} target="_blank" rel="noopener noreferrer">@{ME.github} ↗</a>
      </div>

      <div className="gh-card">
        {!d && state === 'loading' ? <p className="mono soon">loading activity…</p> : null}
        {!d && state === 'error' ? (
          <p className="mono soon">
            Couldn’t load GitHub activity ({why}).{' '}
            <button type="button" className="retry" onClick={() => { setState('loading'); setAgain((v) => v + 1); }}>Try again</button>{' '}
            <a href={profile} target="_blank" rel="noopener noreferrer">Open the profile ↗</a>
          </p>
        ) : null}

        {d ? (
          <>
            <div className="gh-stats">
              <div className="big"><b>{d.total}</b><span className="mono">contributions in the last year</span></div>
              <div><b>{d.streak}</b><span className="mono">day streak</span></div>
              <div><b>{d.bestStreak}</b><span className="mono">best streak</span></div>
              {d.busiest && d.busiest.n ? <div><b>{d.busiest.n}</b><span className="mono">busiest day</span></div> : null}
            </div>

            <Heatmap days={d.days} unit="contribution" />
            <div className="gh-foot mono">
              <span>
                {state === 'live' ? <><i className="dot" /> synced {ago(d.at)}</> : `last saved ${ago(d.at)} · refreshing…`}
              </span>
              <span className="legend">
                less <i className="gd l0" /><i className="gd l1" /><i className="gd l2" /><i className="gd l3" /><i className="gd l4" /> more
              </span>
            </div>

            {d.recent && d.recent.length ? (
              <div className="gh-recent">
                <p className="mono k">latest activity</p>
                {d.recent.slice(0, 5).map((x) => <Row key={x.at + x.url} x={x} />)}
              </div>
            ) : null}
          </>
        ) : null}
      </div>
    </section>
  );
}
