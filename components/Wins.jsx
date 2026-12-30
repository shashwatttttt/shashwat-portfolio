import { WINS } from '../data/wins';
import Lights from './Lights';
import './articles.css';

export default function Wins() {
  return (
    <div className="wl-hang wl-wins">
      <Lights n={WINS.length > 1 ? 26 : 12} />
      <div className="wl-row">
        {WINS.map((w) => (
          <article key={w.slug} className="wl-card">
            <i className="wl-clip" aria-hidden="true" />
            <span className="mono wl-medal">{w.badge}</span>
            <a className="wl-win-pic" href={w.img} target="_blank" rel="noopener noreferrer" aria-label={`Open the ${w.title} certificate`}>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={w.img} alt={`Certificate: ${w.title}, ${w.badge}`} loading="lazy" />
              <span className="mono">view certificate</span>
            </a>
            <h3 className="head wl-t">{w.title}</h3>
            <p className="mono wl-meta">{w.event} · {w.date}</p>
            <p className="wl-s">{w.text}</p>
            <div className="wl-win-links">
              <a className="mono" href={w.img} target="_blank" rel="noopener noreferrer">full image ↗</a>
              {w.link ? <a className="mono" href={w.link} target="_blank" rel="noopener noreferrer">certificate on Drive ↗</a> : null}
            </div>
          </article>
        ))}
      </div>
    </div>
  );
}
