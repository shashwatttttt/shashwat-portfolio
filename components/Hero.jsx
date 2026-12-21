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
import RoleLine from './RoleLine';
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

// One centred column: photo, name, role, a short intro and your links.
export default function Hero() {
  const L = ME.links;
  const initials = ME.name.split(' ').map((w) => w[0]).join('').slice(0, 2).toUpperCase();
  return (
    <section className="hero" id="top">
      <Doodles />
      <Avatar initials={initials} />
      <p className="mono status"><i /> open to AI security roles</p>
      <h1 className="head big">
        hey, i’m <mark>{ME.name}</mark>
      </h1>
      <RoleLine roles={ROLES} location={ME.location} />
      <p className="hand head">{ME.tagline}</p>
      <p className="lead"><Marked text={ME.intro} /></p>
      <div className="chips">
        <Link href={L.github}>GitHub</Link>
        <Link href={L.leetcode}>LeetCode</Link>
        <Link href={L.linkedin}>LinkedIn</Link>
        <Link href={L.email ? `mailto:${L.email}` : ''}>Email</Link>
        <Link href={L.resume}>Résumé</Link>
      </div>
      <p className="mono tip">psst: hold the left mouse button and move to draw. press P to put the pencil away.</p>
      <a className="cue mono" href="#about" aria-label="Scroll to About">scroll ↓</a>
    </section>
  );
}
