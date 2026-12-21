'use client';
import './stickers.css';
import { useEffect, useRef, useState } from 'react';

// ---- a draggable thing. Stays where you drop it. (spring = swings back, like on a string)
function Drag({ className = '', style, spring = false, href, label, children, anchor }) {
  const [o, setO] = useState({ x: 0, y: 0 });
  const [dragging, setDragging] = useState(false);
  const st = useRef(null), raf = useRef(0), moved = useRef(false);

  useEffect(() => () => cancelAnimationFrame(raf.current), []);

  const down = (e) => {
    if (e.button !== 0) return;
    cancelAnimationFrame(raf.current);
    e.currentTarget.setPointerCapture(e.pointerId);
    st.current = { sx: e.clientX - o.x, sy: e.clientY - o.y, x0: e.clientX, y0: e.clientY };
    moved.current = false;
    setDragging(true);
  };
  const move = (e) => {
    const s = st.current; if (!s) return;
    if (Math.hypot(e.clientX - s.x0, e.clientY - s.y0) > 5) moved.current = true;
    setO({ x: e.clientX - s.sx, y: spring ? Math.max(-30, e.clientY - s.sy) : e.clientY - s.sy });
  };
  const up = () => {
    if (!st.current) return;
    st.current = null; setDragging(false);
    if (!spring) return;
    let x = o.x, y = o.y, vx = 0, vy = 0; // wobble back to rest
    const tick = () => {
      vx += -x * 0.075; vy += -y * 0.075; vx *= 0.9; vy *= 0.9; x += vx; y += vy;
      if (Math.abs(x) + Math.abs(y) + Math.abs(vx) + Math.abs(vy) < 0.15) return setO({ x: 0, y: 0 });
      setO({ x, y }); raf.current = requestAnimationFrame(tick);
    };
    raf.current = requestAnimationFrame(tick);
  };
  const Tag = href ? 'a' : 'div';
  return (
    <Tag className={`stk ${className}${dragging ? ' grab' : ''}`} href={href} aria-label={label} draggable={false}
      style={{ ...style, translate: `${o.x}px ${o.y}px` }}
      onPointerDown={down} onPointerMove={move} onPointerUp={up} onPointerCancel={up}
      onClick={(e) => { if (moved.current) e.preventDefault(); }} onDragStart={(e) => e.preventDefault()}>
      {anchor ? <i className="string" style={{ height: `calc(${anchor} + ${o.y}px)` }} /> : null}
      {children}
    </Tag>
  );
}

const Tape = () => <i className="tape" aria-hidden="true" />;

export default function Stickers() {
  return (
    <div className="stickers" aria-hidden="false">
      {/* shield + keyhole */}
      <Drag className="s-art" style={{ left: '5%', top: '16%', rotate: '-8deg', width: 104 }} label="Shield sticker. Drag me.">
        <svg viewBox="0 0 100 100"><path d="M50 6 88 20v30c0 24-18 40-38 46C30 90 12 74 12 50V20z" fill="#4c9be8" stroke="#16314d" strokeWidth="3.5" strokeLinejoin="round" />
          <path d="M50 14 80 25v25c0 18-13 31-30 37" fill="none" stroke="#ffffff55" strokeWidth="5" strokeLinecap="round" />
          <circle cx="50" cy="44" r="9" fill="#ffe08a" stroke="#16314d" strokeWidth="3" /><path d="M50 50v18" stroke="#16314d" strokeWidth="6" strokeLinecap="round" /></svg>
      </Drag>
      {/* bug */}
      <Drag className="s-art" style={{ left: '12%', top: '46%', rotate: '12deg', width: 96 }} label="Bug sticker. Drag me.">
        <svg viewBox="0 0 100 100"><g stroke="#2b1a14" strokeWidth="3.5" strokeLinecap="round" fill="none"><path d="M28 36 12 26M26 52H8M28 68 12 78M72 36l16-10M74 52h18M72 68l16 10M42 18l-8-10M58 18l8-10" /></g>
          <ellipse cx="50" cy="58" rx="24" ry="30" fill="#e0675a" stroke="#2b1a14" strokeWidth="3.5" /><circle cx="50" cy="26" r="13" fill="#2b1a14" /><path d="M50 32v52" stroke="#2b1a14" strokeWidth="3" />
          <circle cx="40" cy="52" r="4.5" fill="#2b1a14" /><circle cx="60" cy="52" r="4.5" fill="#2b1a14" /><circle cx="42" cy="70" r="4" fill="#2b1a14" /><circle cx="58" cy="70" r="4" fill="#2b1a14" /></svg>
      </Drag>
      {/* my shelf (links to /shelf) */}
      <Drag className="s-art s-book" style={{ left: '4%', top: '72%', rotate: '-5deg', width: 118 }} href="/shelf" label="My shelf: books I am reading">
        <svg viewBox="0 0 100 80"><path d="M50 14C38 6 18 6 6 12v56c12-6 32-6 44 2 12-8 32-8 44-2V12C82 6 62 6 50 14z" fill="#fff6dc" stroke="#3b2a1a" strokeWidth="3.5" strokeLinejoin="round" />
          <path d="M50 14v56" stroke="#3b2a1a" strokeWidth="3" /><g stroke="#3b2a1a55" strokeWidth="2.5" strokeLinecap="round"><path d="M14 26c10-3 22-3 30 1M14 36c10-3 22-3 30 1M14 46c10-3 22-3 30 1M56 27c8-4 20-4 30-1M56 37c8-4 20-4 30-1M56 47c8-4 20-4 30-1" /></g></svg>
        <span className="s-label head">my shelf ↗</span>
      </Drag>
      {/* padlock on a string: pull it, it swings back */}
      <Drag className="s-art s-lock" spring anchor="150px" style={{ left: '19%', top: 0, width: 84 }} label="Padlock hanging on a string. Pull it.">
        <svg viewBox="0 0 100 110" style={{ marginTop: 150 }}><path d="M30 48V34a20 20 0 0 1 40 0v14" fill="none" stroke="#8a8f98" strokeWidth="9" strokeLinecap="round" />
          <rect x="16" y="46" width="68" height="54" rx="10" fill="#f5c542" stroke="#4a3500" strokeWidth="3.5" /><circle cx="50" cy="68" r="7" fill="#4a3500" /><path d="M50 70v14" stroke="#4a3500" strokeWidth="6" strokeLinecap="round" /></svg>
      </Drag>
      {/* terminal */}
      <Drag className="s-art" style={{ right: '19%', top: '78%', rotate: '6deg', width: 124 }} label="Terminal sticker. Drag me.">
        <svg viewBox="0 0 120 84"><rect x="4" y="6" width="112" height="72" rx="10" fill="#14181f" stroke="#0a0c10" strokeWidth="3.5" /><rect x="4" y="6" width="112" height="16" rx="10" fill="#2a3140" />
          <circle cx="16" cy="14" r="3.5" fill="#ef6a5e" /><circle cx="28" cy="14" r="3.5" fill="#f5be4f" /><circle cx="40" cy="14" r="3.5" fill="#61c554" />
          <path d="M18 40l12 10-12 10" fill="none" stroke="#61c554" strokeWidth="5" strokeLinecap="round" strokeLinejoin="round" /><path d="M38 62h26" stroke="#e6e6e6" strokeWidth="5" strokeLinecap="round" /></svg>
      </Drag>

      {/* taped posters on the right */}
      <Drag className="poster p1" style={{ right: '3.5%', top: '12%', rotate: '4deg' }} label="Poster. Drag me."><Tape /><b className="head">trust no input.</b></Drag>
      <Drag className="poster p2" style={{ right: '9%', top: '37%', rotate: '-5deg' }} label="Poster. Drag me."><Tape /><b className="head">ship it,<br />then break it.</b></Drag>
      <Drag className="poster p3" style={{ right: '2.5%', top: '60%', rotate: '3deg' }} label="Poster. Drag me."><Tape /><span className="mono">curl -I /admin</span><b className="head">403 &gt; 200.</b></Drag>
    </div>
  );
}
