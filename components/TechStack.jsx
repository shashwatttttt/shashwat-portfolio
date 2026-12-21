'use client';
import './techstack.css';
import { useState } from 'react';
import { TABS, SKILLS } from '../data/skills';

export default function TechStack({ n = 3 }) {
  const [f, setF] = useState('all');
  const list = SKILLS.filter(([, tags]) => f === 'all' || tags.split(' ').includes(f));
  return (
    <section className="wrap sec" id="stack">
      <div className="sec-head">
        <span className="mono num">{String(n).padStart(2, '0')}</span>
        <h2 className="head">Tech stack</h2>
        <span className="mono aside">pick a tab to filter</span>
      </div>
      <div className="tabs" role="group" aria-label="Filter tech stack">
        {TABS.map(([k, name]) => (
          <button key={k} className={f === k ? 'on' : ''} aria-pressed={f === k} onClick={() => setF(k)}>{name}</button>
        ))}
      </div>
      <ul className="stack-grid">
        {list.map(([name, , short, bg, fg]) => (
          <li key={name} className="skill">
            <span className="sk-badge mono" style={{ background: bg, color: fg }} aria-hidden="true">{short}</span>
            {name}
          </li>
        ))}
      </ul>
    </section>
  );
}
