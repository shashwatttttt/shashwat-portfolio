// Little drawn desk things (ruler, pencil, compass, triangle) used as decoration. Pure SVG, no assets.
const stroke = { strokeLinecap: 'round', strokeLinejoin: 'round' };
export default function Stationery() {
  return (
    <div className="stationery" aria-hidden="true">
      <svg className="st st-ruler" viewBox="0 0 40 150"><rect x="6" y="4" width="28" height="142" rx="3" fill="#e9c98a" stroke="#6b4e1f" strokeWidth="2.5" {...stroke} />
        {Array.from({ length: 14 }, (_, i) => <path key={i} d={`M6 ${14 + i * 10}h${i % 5 === 0 ? 16 : 9}`} stroke="#6b4e1f" strokeWidth="2" {...stroke} />)}</svg>
      <svg className="st st-pencil" viewBox="0 0 150 30"><path d="M8 15 28 4h112v22H28z" fill="#f5c542" stroke="#6b4e00" strokeWidth="2.5" {...stroke} /><path d="M8 15 28 4v22z" fill="#f1d9ae" stroke="#6b4e00" strokeWidth="2.5" {...stroke} />
        <path d="M8 15l6-3v6z" fill="#333" /><path d="M120 4v22" stroke="#6b4e00" strokeWidth="2.5" /><path d="M140 4h4a4 4 0 0 1 4 4v14a4 4 0 0 1-4 4h-4z" fill="#e0675a" stroke="#6b4e00" strokeWidth="2.5" {...stroke} /></svg>
      <svg className="st st-compass" viewBox="0 0 80 120"><circle cx="40" cy="12" r="7" fill="#9aa3b2" stroke="#2f3744" strokeWidth="2.5" /><path d="M40 18 14 112M40 18l26 94" fill="none" stroke="#2f3744" strokeWidth="5" {...stroke} /><path d="M14 112l-2 6M66 112l4 6" stroke="#2f3744" strokeWidth="3" {...stroke} /><path d="M27 66h26" stroke="#2f3744" strokeWidth="3" {...stroke} /></svg>
      <svg className="st st-tri" viewBox="0 0 110 100"><path d="M8 92 8 8l94 84z" fill="#7bc4ff44" stroke="#3f8fd2" strokeWidth="3" {...stroke} /><path d="M24 76V42l40 34z" fill="none" stroke="#3f8fd2" strokeWidth="2.5" {...stroke} /></svg>
    </div>
  );
}
