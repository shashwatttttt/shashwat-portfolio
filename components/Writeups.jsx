import { WRITEUPS } from '../data/content';

export default function Writeups() {
  return (
    <div className="wr-list">
      {WRITEUPS.map((w) => {
        const inner = (
          <>
            <div>
              <h4 className="head">{w.title}</h4>
              <p>{w.text}</p>
            </div>
            {w.url ? <span className="wr-go" aria-hidden="true">↗</span> : <span className="mono badge wip">coming soon</span>}
          </>
        );
        return w.url ? (
          <a key={w.title} className="wr" href={w.url} target="_blank" rel="noopener noreferrer">{inner}</a>
        ) : (
          <div key={w.title} className="wr">{inner}</div>
        );
      })}
    </div>
  );
}
