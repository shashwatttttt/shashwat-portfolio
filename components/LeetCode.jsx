'use client';
import './leetcode.css';
import './board.css';
import { useEffect, useState } from 'react';
import { ME } from '../data/content';
import Heatmap from './Heatmap';

const KEY = 'lc-cache-v1';
const ago = (iso) => {
  const m = Math.max(0, Math.floor((Date.now() - Date.parse(iso)) / 60000));
  return m < 1 ? 'just now' : m < 60 ? `${m}m ago` : m < 1440 ? `${Math.floor(m / 60)}h ago` : `${Math.floor(m / 1440)}d ago`;
};

const MON = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];
const dt = (t) => { const d = new Date(t); return `${MON[d.getMonth()]} ${String(d.getFullYear()).slice(2)}`; };

// Rating-after-each-contest line chart, drawn by hand as SVG (no library)
function Chart({ h }) {
  const W = 640, H = 190, L = 44, R = 12, T = 14, B = 26;
  const lo = Math.floor(Math.min(...h.map((x) => x.r)) / 100) * 100, hi = Math.ceil(Math.max(...h.map((x) => x.r)) / 100) * 100 || lo + 100;
  const span = Math.max(100, hi - lo), t0 = h[0].t, t1 = h[h.length - 1].t || t0 + 1;
  const X = (t) => L + ((t - t0) / Math.max(1, t1 - t0)) * (W - L - R), Y = (r) => T + (1 - (r - lo) / span) * (H - T - B);
  const pts = h.map((x) => [X(x.t), Y(x.r)]);
  const grid = [lo, lo + span / 2, lo + span];
  return (
    <svg className="bd-chart" viewBox={`0 0 ${W} ${H}`} role="img" aria-label={`Contest rating over ${h.length} contests`}>
      {grid.map((g) => <g key={g}><line x1={L} x2={W - R} y1={Y(g)} y2={Y(g)} /><text x={L - 8} y={Y(g) + 4} textAnchor="end">{Math.round(g)}</text></g>)}
      <polyline points={pts.map((p) => p.join(',')).join(' ')} fill="none" />
      {pts.map((p, i) => <circle key={i} cx={p[0]} cy={p[1]} r="3.6"><title>{`${h[i].n || 'contest'}: ${h[i].r}`}</title></circle>)}
      <text x={L} y={H - 6} textAnchor="start">{dt(t0)}</text>
      <text x={W - R} y={H - 6} textAnchor="end">{dt(t1)} · {h.length} contests logged</text>
    </svg>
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
      <div className="board lc-board" style={{ '--hx': '#ffa116' }}>
        <i className="tape l" /><i className="tape r" />
        <header className="bd-head">
          <div>
            <h2 className="head bd-title">leetcode problem-solving log</h2>
            <p className="head bd-sub">a little record of problems and contests</p>
          </div>
          <a className="mono bd-chip" href={profile} target="_blank" rel="noopener noreferrer">u/{ME.leetcode} <span aria-hidden="true">↗</span></a>
        </header>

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
            <div className="bd-tiles">
              <div className="bd-tile"><span className="head k">solved</span><b className="head">{d.solved.all}</b><span className="head sub">problems</span></div>
              <div className="bd-tile easy"><span className="head k">easy</span><b className="head">{d.solved.easy}</b></div>
              <div className="bd-tile med"><span className="head k">medium</span><b className="head">{d.solved.medium}</b></div>
              <div className="bd-tile hard"><span className="head k">hard</span><b className="head">{d.solved.hard}</b></div>
            </div>

            <div className="bd-panel">
              <div className="bd-ph">
                <div><h3 className="head">submission history</h3><p className="head sub">last 12 months · {d.submissions.toLocaleString()} submissions</p></div>
                <p className="head bd-meta"><span aria-hidden="true">🔥</span> {d.activeDays} active days <b>·</b> {d.streak} day streak</p>
              </div>
              <Heatmap days={d.days} unit="submission" />
              <div className="bd-leg head">
                <span>Less <i className="gd l0" /><i className="gd l1" /><i className="gd l2" /><i className="gd l3" /><i className="gd l4" /> More</span>
              </div>
            </div>

            {d.contest ? (
              <div className="bd-panel">
                <div className="bd-ph">
                  <div><h3 className="head"><span aria-hidden="true">🏆</span> contest rating</h3><p className="head sub">rating after each attended contest</p></div>
                  <p className="head bd-meta right"><b className="big">{d.contest.rating.toLocaleString()}</b><span>current rating</span></p>
                </div>
                {d.contestHistory && d.contestHistory.length > 1 ? <Chart h={d.contestHistory} /> : <p className="head sub">{d.contest.attended} contests attended{d.contest.top ? ` · top ${d.contest.top.toFixed(1)}%` : ''}</p>}
              </div>
            ) : null}

            <p className="head bd-note">// {state === 'live' ? `synced ${ago(d.at)}` : `last saved ${ago(d.at)} · refreshing…`} · stats straight from leetcode</p>
          </>
        ) : null}
      </div>
    </section>
  );
}
