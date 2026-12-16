import ThemeToggle from './ThemeToggle';
import { ME } from '../data/content';

const LINKS = [
  ['About', '#about'],
  ['Work', '#work'],
  ['LeetCode', '#leetcode'],
  ['GitHub', '#github'],
  ['Contact', '#contact'],
];

export default function Header() {
  return (
    <header className="hd">
      <div className="wrap bar">
        <a className="logo head" href="#top">{ME.first}</a>
        <nav className="nav" aria-label="Sections">
          {LINKS.map(([t, h]) => (
            <a key={h} href={h}>{t}</a>
          ))}
        </nav>
        <ThemeToggle />
      </div>
    </header>
  );
}
