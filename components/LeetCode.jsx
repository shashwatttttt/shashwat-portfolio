'use client';
import './leetcode.css';
import { useEffect, useState } from 'react';
import { ME } from '../data/content';
import Heatmap from './Heatmap';

const KEY = 'lc-cache-v1';
const ago = (iso) => {
  const m = Math.max(0, Math.floor((Date.now() - Date.parse(iso)) / 60000));
  return m < 1 ? 'just now' : m < 60 ? `${m}m ago` : m < 1440 ? `${Math.floor(m / 60)}h ago` : `${Math.floor(m / 1440)}d ago`;
};

function Bar({ label, n, of, cls }) {
  const pct = of ? Math.min(100, (n / of) * 100) : 0;
  return (
    <div className={`lc-tile ${cls}`}>
      <span className="mono k">{label}</span>
      <b>{n}<small> / {of || '–'}</small></b>
      <i className="bar"><s style={{ width: `${pct}%` }} /></i>
    </div>
  );
}

export default function LeetCode({ n = 3 }) {
  const [d, setD] = useState(null);
  const [state, setState] = useState('loading'); // loading | live | stale | error
  const [why, setWhy] = useState('');
  const [again, setAgain] = useState(0);

  useEffect(() => {
    let alive = true;
    try {
      const c = JSON.parse(localStorage.getItem(KEY) || 'null');
      if (c && c.days) { setD(c); setState('stale'); }
    } catch (_) {}
    const pull = () =>
      fetch('/api/leetcode')
        .then((r) => (r.ok ? r.json() : r.json().catch(() => ({})).then((j) => Promise.reject(j.detail || 'HTTP ' + r.status))))
        .then((j) => {
          if (!alive || !j.days) return;
          setD(j); setState('live');
          try { localStorage.setItem(KEY, JSON.stringify(j)); } catch (_) {}
        })
        .catch((e) => { if (!alive) return; setWhy(String(e || 'network error')); setState((s) => (s === 'stale' ? 'stale' : 'error')); });
    pull();
    const t = setInterval(() => !document.hidden && pull(), 5 * 60 * 1000);
    return () => { alive = false; clearInterval(t); };
  }, [again]);

  const profile = ME.links.leetcode;
  return (
    <section className="wrap sec" id="leetcode">
      <div className="sec-head">
        <span className="mono num">{String(n).padStart(2, '0')}</span>
        <h2 className="head">LeetCode</h2>
        <a className="mono aside" href={profile} target="_blank" rel="noopener noreferrer">u/{ME.leetcode} ↗</a>
      </div>

      <div className="lc-card">
        {!d && state === 'loading' ? <p className="mono soon">loading your problem-solving log…</p> : null}
        {!d && state === 'error' ? (
          <p className="mono soon">
            Couldn’t load LeetCode stats ({why}). Make sure your profile is public.{' '}
            <button type="button" className="retry" onClick={() => { setState('loading'); setAgain((v) => v + 1); }}>Try again</button>{' '}
            <a href={profile} target="_blank" rel="noopener noreferrer">Open it directly ↗</a>
          </p>
        ) : null}

        {d ? (
          <>
            <div className="lc-tiles">
              <div className="lc-tile big">
                <span className="mono k">solved</span>
                <b>{d.solved.all}<small> / {d.total.all || '–'}</small></b>
                <span className="mono sub2">{d.submissions} submissions in the last year</span>
              </div>
              <Bar label="easy" n={d.solved.easy} of={d.total.easy} cls="easy" />
              <Bar label="medium" n={d.solved.medium} of={d.total.medium} cls="med" />
              <Bar label="hard" n={d.solved.hard} of={d.total.hard} cls="hard" />
            </div>

            <div className="lc-stats">
              <div><b>{d.streak}</b><span className="mono">day streak</span></div>
              <div><b>{d.bestStreak}</b><span className="mono">best streak</span></div>
              <div><b>{d.activeDays}</b><span className="mono">active days</span></div>
              {d.contest ? <div><b>{d.contest.rating}</b><span className="mono">contest rating</span></div> : null}
              {d.ranking ? <div><b>{Number(d.ranking).toLocaleString()}</b><span className="mono">global rank</span></div> : null}
            </div>

            <Heatmap days={d.days} unit="submission" />
            <div className="lc-foot mono">
              <span>
                {state === 'live' ? <><i className="dot" /> synced {ago(d.at)}</> : `last saved ${ago(d.at)} · refreshing…`}
              </span>
              <span className="legend">
                less <i className="gd l0" /><i className="gd l1" /><i className="gd l2" /><i className="gd l3" /><i className="gd l4" /> more
              </span>
            </div>
          </>
        ) : null}
      </div>
    </section>
  );
}
