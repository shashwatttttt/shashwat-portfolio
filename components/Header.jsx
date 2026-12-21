'use client';
import { useEffect, useState } from 'react';
import './commandk.css';
import ThemeToggle from './ThemeToggle';
import { ME } from '../data/content';

const LINKS = [
  ['About', '/#about'],
  ['Work', '/#work'],
  ['Experiments', '/#lab'],
  ['Contact', '/#contact'],
];

// A floating pill: name, links, a live clock (Indian time) and the theme switch.
export default function Header() {
  const [t, setT] = useState('--:--');
  useEffect(() => {
    const f = new Intl.DateTimeFormat('en-GB', { timeZone: 'Asia/Kolkata', hour: '2-digit', minute: '2-digit', hour12: false });
    const tick = () => setT(f.format(new Date()));
    tick();
    const id = setInterval(tick, 10000);
    return () => clearInterval(id);
  }, []);
  return (
    <header className="hd">
      <div className="hd-bar">
        <a className="logo head" href="/#top">{ME.first}</a>
        <nav className="nav" aria-label="Sections">
          {LINKS.map(([name, h]) => <a key={h} href={h}>{name}</a>)}
        </nav>
        <button className="hd-k" onClick={() => window.dispatchEvent(new Event('open-palette'))} aria-label="Search the site or ask a question"><span aria-hidden="true">⌕</span><b>Search</b><kbd>Ctrl K</kbd></button>
        <span className="clock mono" title="Local time in India"><i aria-hidden="true" />{t} IST</span>
        <ThemeToggle />
      </div>
    </header>
  );
}
