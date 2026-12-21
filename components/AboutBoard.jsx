'use client';
import './aboutboard.css';
import { useEffect, useRef, useState } from 'react';

// A little terminal that fills the space under the HIRE ME sign. It types itself out when scrolled into view.
const LINES = [
  ['cmd', 'whoami'],
  ['out', 'ai-security-engineer'],
  ['cmd', 'cat now.txt'],
  ['out', 'building   AI Security Lab'],
  ['out', 'running    XploitArena'],
  ['out', 'studying   BS in AI & ML, IIT Madras'],
  ['cmd', 'ls certs/'],
  ['out', 'PenTest+  TCM-PSE  THM-Jr-PT'],
  ['cmd', 'curl -I /admin'],
  ['out', '403 Forbidden  (as intended)'],
];
const units = ([t, s]) => (t === 'cmd' ? s.length + 5 : 7);
const TOTAL = LINES.reduce((a, l) => a + units(l), 0);

export default function AboutBoard() {
  const box = useRef(null);
  const [k, setK] = useState(null); // null = show everything (server render / reduced motion)

  useEffect(() => {
    const el = box.current;
    if (!el || typeof IntersectionObserver === 'undefined') return;
    let timer = null;
    const io = new IntersectionObserver((es) => {
      if (!es[0].isIntersecting) return;
      io.disconnect();
      let n = 0; setK(0);
      timer = setInterval(() => { n += 1; setK(n); if (n >= TOTAL) clearInterval(timer); }, 34);
    }, { threshold: 0.35 });
    io.observe(el);
    return () => { io.disconnect(); clearInterval(timer); };
  }, []);

  let left = k == null ? Infinity : k;
  const rows = [];
  let cursorAt = -1;
  for (let i = 0; i < LINES.length; i++) {
    const [t, s] = LINES[i];
    if (left <= 0) break;
    const u = units(LINES[i]);
    if (t === 'cmd') rows.push(<p key={i} className="ab-cmd"><span className="ab-ps">$</span> {s.slice(0, Math.min(s.length, left))}</p>);
    else rows.push(<p key={i} className={`ab-out${s.startsWith('403') ? ' hot' : ''}`}>{s}</p>);
    if (left < u) cursorAt = i;
    left -= u;
  }
  const done = k == null || k >= TOTAL;

  return (
    <aside className="ab-board" ref={box} aria-label="A few quick facts about me">
      <div className="ab-bar"><i /><i /><i /><span className="mono">~/shashwat — zsh</span></div>
      <div className="ab-body mono">
        {rows}
        <span className={`ab-caret${done ? ' idle' : ''}`} aria-hidden="true" />
      </div>
    </aside>
  );
}
