import { EXPERIENCE } from '../data/content';

// Native <details> rows: no JavaScript needed, keyboard friendly.
export default function Experience() {
  return (
    <div className="xp-list">
      {EXPERIENCE.map((x, i) => (
        <details key={x.org} className="xp" open={i === 0}>
          <summary>
            <span className="logo-dot head" aria-hidden="true">{x.org[0]}</span>
            <span className="xp-main">
              <b>{x.role}</b>
              <span className="mono">{x.org}</span>
            </span>
            <span className="mono xp-when">{x.when || 'dates soon'}</span>
            <span className="chev" aria-hidden="true">⌄</span>
          </summary>
          <ul>
            {x.points.map((pt) => <li key={pt}>{pt}</li>)}
          </ul>
          {x.url ? (
            <a className="xp-link mono" href={x.url} target="_blank" rel="noopener noreferrer">visit {x.org} ↗</a>
          ) : null}
        </details>
      ))}
    </div>
  );
}
