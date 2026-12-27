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

function Link({ href, children }) {
  if (!href) return <span className="chip off" title="coming soon">{children}</span>;
  const ext = href.startsWith('http');
  return (
    <a className="chip" href={href} {...(ext ? { target: '_blank', rel: 'noopener noreferrer' } : {})}>
      {children} <span aria-hidden="true">↗</span>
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
