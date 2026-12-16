import './about.css';
import { ME } from '../data/content';

function Item({ href, label, ext = true }) {
  if (!href) return <span className="chip off" title="add this in data/content.js">{label}</span>;
  return (
    <a className="chip" href={href} {...(ext ? { target: '_blank', rel: 'noopener noreferrer' } : {})}>
      {label} <span aria-hidden="true">↗</span>
    </a>
  );
}

export default function Contact({ n = 6 }) {
  const L = ME.links;
  return (
    <section className="wrap sec" id="contact">
      <div className="sec-head">
        <span className="mono num">{String(n).padStart(2, '0')}</span>
        <h2 className="head">Contact</h2>
      </div>
      <div className="contact-card">
        <p className="contact-lead head">let’s build something that holds up.</p>
        <p className="lead">
          Hiring for AI or application security, or building something that has to survive an attack? Say hello.
        </p>
        <div className="chips">
          {L.email ? (
            <a className="chip solid" href={`mailto:${L.email}`}>{L.email}</a>
          ) : (
            <span className="chip off" title="add your email in data/content.js">email · add in data/content.js</span>
          )}
          <Item href={L.github} label="GitHub" />
          <Item href={L.linkedin} label="LinkedIn" />
          <Item href={L.leetcode} label="LeetCode" />
          <Item href={L.resume} label="Résumé" ext={false} />
        </div>
        <p className="mono tip">a private “leave your impression” note form arrives in Step 7.</p>
      </div>
    </section>
  );
}
