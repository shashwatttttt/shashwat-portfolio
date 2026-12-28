import Avatar from './Avatar';

function Doodles() {
  return (
    <div className="doodles" aria-hidden="true">
      <svg className="dd d1" viewBox="0 0 40 40"><path d="M20 3l4.6 12.4L38 16l-10.6 8.2L31 37l-11-7.4L9 37l3.6-12.8L2 16l13.4-.6z" /></svg>
      <svg className="dd d2" viewBox="0 0 120 30"><path d="M3 18q9-16 18 0t18 0 18 0 18 0 18 0 18 0" /></svg>
      <svg className="dd d3" viewBox="0 0 60 60"><path d="M30 30m0-4a4 4 0 1 1-4 4a9 9 0 1 1 9 9a15 15 0 1 1-15-15a21 21 0 1 1 21 21" /></svg>
      <svg className="dd d4" viewBox="0 0 40 40"><path d="M6 20h28M22 8l12 12-12 12" /></svg>
      <span className="dd-note head">that’s me!</span>
    </div>
  );
}
import './hero.css';
import RoleLine from './RoleLine';
import HireStatus from './HireStatus';
import HeroWrite from './HeroWrite';
import { ROLES } from '../data/roles';
import { ME } from '../data/content';

// Words from the intro that get a coloured highlighter. Edit the list to taste.
const KEYS = ['LLM applications', 'attack them', 'hold up'];
function Marked({ text }) {
  const re = new RegExp('(' + KEYS.map((k) => k.replace(/[.*+?^${}()|[\]\\]/g, '\$&')).join('|') + ')', 'g');
  return text.split(re).map((s, i) => (KEYS.includes(s) ? <mark key={i} className={'k' + (KEYS.indexOf(s) % 3)}>{s}</mark> : s));
}

const ICONS = {
  GitHub: <svg viewBox="0 0 24 24" fill="currentColor"><path d="M12 .5a11.5 11.5 0 0 0-3.64 22.41c.58.1.79-.25.79-.56v-2c-3.2.7-3.88-1.37-3.88-1.37-.52-1.33-1.28-1.69-1.28-1.69-1.05-.72.08-.7.08-.7 1.15.08 1.76 1.19 1.76 1.19 1.03 1.76 2.69 1.25 3.35.96.1-.75.4-1.25.73-1.54-2.55-.29-5.24-1.28-5.24-5.69 0-1.26.45-2.28 1.18-3.09-.12-.29-.51-1.46.11-3.04 0 0 .97-.31 3.17 1.18a11 11 0 0 1 5.78 0c2.2-1.49 3.17-1.18 3.17-1.18.62 1.58.23 2.75.11 3.04.74.81 1.18 1.83 1.18 3.09 0 4.42-2.69 5.39-5.25 5.68.41.36.78 1.06.78 2.14v3.17c0 .31.21.67.8.56A11.5 11.5 0 0 0 12 .5z"/></svg>,
  LeetCode: <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round"><path d="M8 6 2.5 12 8 18M16 6l5.5 6L16 18M13.5 4l-3 16"/></svg>,
  LinkedIn: <svg viewBox="0 0 24 24" fill="currentColor"><path d="M4.98 3.5a2.5 2.5 0 1 1 0 5 2.5 2.5 0 0 1 0-5zM3 9.75h4V21H3zM9.5 9.75h3.8v1.6h.06c.53-1 1.82-2.05 3.75-2.05 4 0 4.74 2.63 4.74 6.05V21h-4v-5.1c0-1.22-.02-2.78-1.7-2.78-1.7 0-1.96 1.33-1.96 2.69V21h-4z"/></svg>,
  Email: <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round"><rect x="3" y="5" width="18" height="14" rx="2.5"/><path d="m3.5 7 8.5 6.5L20.5 7"/></svg>,
  'Résumé': <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round"><path d="M6 3h8l4 4v14H6z"/><path d="M14 3v4h4M9 12h6M9 16h6"/></svg>,
};

function Link({ href, children }) {
  if (!href) return <span className="chip off" title="coming soon">{children}</span>;
  const ext = href.startsWith('http');
  return (
    <a className="chip" href={href} {...(ext ? { target: '_blank', rel: 'noopener noreferrer' } : {})}>
      <span className="pop" aria-hidden="true">{ICONS[children]}</span>{children} <span aria-hidden="true">↗</span>
    </a>
  );
}

// "hey, i’m Shashwat Tiwari" typed out letter by letter (pure CSS, so the full text is there for search engines and screen readers).
function Typed({ parts }) {
  let i = 0;
  const label = parts.map((p) => p.t).join('');
  return (
    <h1 className="head big typed" aria-label={label} style={{ '--n': label.length }}>
      {parts.map((p, k) => {
        const words = p.t.split(' ').map((w, wi, arr) => [
          <span key={'w' + wi} className="tw" aria-hidden="true">
            {[...w].map((c) => <span key={i} className="ch" style={{ '--i': i++ }}>{c}</span>)}
          </span>,
          wi < arr.length - 1 ? (i++, ' ') : null,
        ]);
        return p.mark ? <mark key={k}>{words}</mark> : <span key={k}>{words}</span>;
      })}
    </h1>
  );
}

// Two columns: a big taped photo on the left; status, name, role, intro and your links on the right.
export default function Hero() {
  const L = ME.links;
  const initials = ME.name.split(' ').map((w) => w[0]).join('').slice(0, 2).toUpperCase();
  return (
    <section className="hero hero2" id="top">
      {/* with JavaScript a pencil writes this intro out (HeroWrite); without it, everything is simply shown */}
      <noscript><style>{`.hero2 .wr,.hero2 .typed .ch{opacity:1!important;animation:none!important}.hero2 mark{background:color-mix(in srgb,var(--hl) 60%,transparent)!important}`}</style></noscript>
      <HeroWrite />
      <Doodles />
      <div className="h2-grid">
        <div className="h2-photo">
          <Avatar initials={initials} />
          <span className="h2-stamp head" aria-hidden="true">based in<br />{ME.location.split(',')[0]}</span>
        </div>
        <div className="h2-text">
          <HireStatus />
          <Typed parts={[{ t: 'hey, i’m ' }, { t: ME.name, mark: true }]} />
          <div className="wr h2-role"><RoleLine roles={ROLES} location={ME.location} /></div>
          <p className="hand head wr">{ME.tagline}</p>
          <p className="lead wr"><Marked text={ME.intro} /></p>
          <div className="chips wr">
            <Link href={L.github}>GitHub</Link>
            <Link href={L.leetcode}>LeetCode</Link>
            <Link href={L.linkedin}>LinkedIn</Link>
            <Link href={L.email ? `mailto:${L.email}` : ''}>Email</Link>
            <Link href={L.resume}>Résumé</Link>
          </div>
        </div>
      </div>
      <p className="mono tip">psst: hold the left mouse button and move to draw. press P to put the pencil away.</p>
      <a className="cue mono" href="#about" aria-label="Scroll to About">scroll ↓</a>
    </section>
  );
}
