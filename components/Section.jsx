export default function Section({ id, n, title, aside, children }) {
  return (
    <section className="wrap sec" id={id}>
      <div className="sec-head">
        <span className="mono num">{String(n).padStart(2, '0')}</span>
        <h2 className="head">{title}</h2>
        {aside ? <span className="mono aside">{aside}</span> : null}
      </div>
      {children}
    </section>
  );
}
