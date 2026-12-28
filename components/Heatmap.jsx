import './heatmap.css';

const MO = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
const byCount = (n) => (n <= 0 ? 0 : n < 3 ? 1 : n < 6 ? 2 : n < 10 ? 3 : 4);

// One-year calendar grid shared by LeetCode and GitHub.
// days: [{ d: 'YYYY-MM-DD', n: count, l?: 0-4 }] oldest first. Colour comes from the CSS variable --hx.
export default function Heatmap({ days, unit = 'contribution' }) {
  const first = new Date(days[0].d + 'T00:00:00Z');
  const off = first.getUTCDay(); // grid starts on Sunday
  const weeks = Math.ceil((days.length + off) / 7);
  const labels = [];
  let prev = -1;
  days.forEach((x, i) => {
    const d = new Date(x.d + 'T00:00:00Z');
    const idx = i + off;
    if ((idx % 7 === 0 || i === 0) && d.getUTCMonth() !== prev) {
      prev = d.getUTCMonth();
      labels.push([MO[prev], Math.floor(idx / 7)]);
    }
  });
  // drop a month label that would collide with the next one (a partial first month)
  const shown = labels.filter((l, i) => !(labels[i + 1] && labels[i + 1][1] - l[1] < 3));
  return (
    <div className="hx-scroll">
      <div className="hx-heat">
        <div className="hx-months mono">
          {shown.map(([m, w]) => <span key={m + w} style={{ left: `${(w / weeks) * 100}%` }}>{m}</span>)}
        </div>
        <div className="hx-grid">
          {Array.from({ length: off }, (_, i) => <i key={'p' + i} className="gd pad" />)}
          {days.map((x) => {
            const d = new Date(x.d + 'T00:00:00Z');
            const lv = typeof x.l === 'number' ? Math.max(0, Math.min(4, x.l)) : byCount(x.n);
            const tip = `${x.n ? x.n + ' ' + unit + (x.n > 1 ? 's' : '') : 'No ' + unit + 's'} on ${MO[d.getUTCMonth()]} ${d.getUTCDate()}`;
            return <i key={x.d} className={`gd l${lv}`} title={tip} />;
          })}
        </div>
      </div>
    </div>
  );
}
