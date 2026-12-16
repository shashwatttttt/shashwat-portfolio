import { ME } from '../data/content';

function Link({ href, children }) {
  if (!href) return <span className="chip off" title="coming soon">{children}</span>;
  const ext = href.startsWith('http');
  return (
    <a className="chip" href={href} {...(ext ? { target: '_blank', rel: 'noopener noreferrer' } : {})}>
      {children} <span aria-hidden="true">↗</span>
    </a>
  );
}

export default function Hero() {
  const L = ME.links;
  return (
    <section className="wrap hero" id="top">
      <div className="hero-text">
        <p className="mono status"><i /> open to AI security roles</p>
        <h1 className="head big">
          hey, i’m <mark>{ME.name}</mark>
        </h1>
        <p className="role mono">{ME.role} · {ME.location}</p>
        <p className="lead">{ME.intro}</p>
        <div className="chips">
          <Link href={L.github}>GitHub</Link>
          <Link href={L.leetcode}>LeetCode</Link>
          <Link href={L.linkedin}>LinkedIn</Link>
          <Link href={L.email ? `mailto:${L.email}` : ''}>Email</Link>
          <Link href={L.resume}>Résumé</Link>
        </div>
        <p className="mono tip">psst: move your mouse and draw. press P to put the pencil away.</p>
      </div>
      <figure className="polaroid" aria-label="Profile card">
        <span className="tape" aria-hidden="true" />
        {/* Put your photo at /public/me.jpg and swap this block for <img src="/me.jpg" alt="Shashwat" /> */}
        <div className="photo head" aria-hidden="true">ST</div>
        <figcaption className="head">{ME.tagline}</figcaption>
        <p className="mono sub">{ME.school}</p>
      </figure>
    </section>
  );
}
