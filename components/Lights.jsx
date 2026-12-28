// A sagging string of coloured bulbs (pure CSS, no client JS)
const COLORS = ['#ff5d7a', '#38bdf8', '#a855f7', '#fb923c', '#34d399', '#fbbf24'];
export default function Lights({ n = 26 }) {
  return (
    <div className="wl-lights" aria-hidden="true">
      {Array.from({ length: n }, (_, i) => {
        const sag = Math.sin((Math.PI * i) / (n - 1)) * 16;
        return <i key={i} style={{ '--c': COLORS[i % COLORS.length], '--y': `${sag.toFixed(1)}px`, '--d': `${(i % 6) * 0.45}s` }} />;
      })}
    </div>
  );
}
