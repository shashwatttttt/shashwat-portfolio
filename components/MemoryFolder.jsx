'use client';
import './memoryfolder.css';
import { useEffect, useRef, useState } from 'react';
import { MEMORY } from '../data/memories';

const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
// where photos start on the board (fractions of its width/height) and how they are tilted / sized
const SCATTER = [
  { x: .14, y: .26, r: -4, s: 1.05 }, { x: .82, y: .2, r: 4, s: 1.15 }, { x: .9, y: .58, r: -3, s: 1.0 }, { x: .16, y: .66, r: 3, s: 1.1 },
  { x: .3, y: .87, r: -4, s: .95 }, { x: .72, y: .86, r: 5, s: 1.05 }, { x: .31, y: .1, r: 5, s: .9 }, { x: .9, y: .36, r: -5, s: .9 },
  { x: .08, y: .44, r: 4, s: .9 }, { x: .55, y: .91, r: -3, s: .9 },
];

// One folder, fixed on the left edge. It slides in while you are in About -> Experience and slides away after.
export default function MemoryFolder() {
  const [show, setShow] = useState(false);
  const [open, setOpen] = useState(false);
  const btn = useRef(null);

  useEffect(() => {
    let raf = 0;
    const calc = () => {
      raf = 0;
      const a = document.getElementById('about'), e = document.getElementById('writeups');
      if (!a || !e) return setShow(false);
      setShow(a.getBoundingClientRect().top < innerHeight * 0.5 && e.getBoundingClientRect().top > innerHeight * 0.3);
    };
    const req = () => { if (!raf) raf = requestAnimationFrame(calc); };
    calc();
    addEventListener('scroll', req, { passive: true });
    addEventListener('resize', req);
    return () => { cancelAnimationFrame(raf); removeEventListener('scroll', req); removeEventListener('resize', req); };
  }, []);

  useEffect(() => {
    const openIt = () => setOpen(true);
    addEventListener('open-memories', openIt);
    return () => removeEventListener('open-memories', openIt);
  }, []);

  const close = () => { setOpen(false); setTimeout(() => btn.current && btn.current.focus(), 0); };

  const [bad, setBad] = useState({});
  const [going, setGoing] = useState(false);
  const peek = MEMORY.photos.slice(0, 3);

  // tilt the folder toward the pointer and keep the "click to view" tag next to it
  const move = (e) => {
    const el = btn.current; if (!el) return;
    const r = el.getBoundingClientRect();
    const nx = clamp((e.clientX - r.left) / r.width * 2 - 1, -1, 1), ny = clamp((e.clientY - r.top) / r.height * 2 - 1, -1, 1);
    el.style.setProperty('--rx', (-ny * 9).toFixed(2) + 'deg');
    el.style.setProperty('--ry', (nx * 12).toFixed(2) + 'deg');
    el.style.setProperty('--tx', (e.clientX - r.left + 16) + 'px');
    el.style.setProperty('--ty', (e.clientY - r.top + 18) + 'px');
  };
  const rest = () => { const el = btn.current; if (!el) return; el.style.setProperty('--rx', '0deg'); el.style.setProperty('--ry', '0deg'); };
  const go = () => {
    if (going) return;
    setGoing(true); // flap swings fully open and the photos jump out, then the board opens
    setTimeout(() => { setOpen(true); setGoing(false); }, matchMedia('(prefers-reduced-motion: reduce)').matches ? 0 : 320);
  };

  return (
    <>
      <button ref={btn} type="button" className={`mf-btn${show ? ' show' : ''}${going ? ' go' : ''}`} onClick={go} onPointerMove={move} onPointerLeave={rest}
        aria-label={`Open memories, ${MEMORY.photos.length} photos`} tabIndex={show ? 0 : -1}>
        <span className="mf-fold" aria-hidden="true">
          <span className="mf-back"><i className="mf-tab" /></span>
          {peek.map((p, i) => (
            <span key={p.src} className={`mf-ph p${i + 1}`}>
              {!bad[i] && <img src={p.src} alt="" draggable="false" onError={() => setBad((s) => ({ ...s, [i]: true }))} />}
            </span>
          ))}
          <span className="mf-front"><i className="mf-shine" /></span>
        </span>
        <span className="mf-label"><b className="head">memories</b><em className="mono">{MEMORY.photos.length} photos · songs inside</em></span>
        <span className="mf-tip mono" aria-hidden="true">click to view memories</span>
      </button>
      {open ? <Board onClose={close} /> : null}
    </>
  );
}

function Board({ onClose }) {
  const photos = MEMORY.photos;
  const box = useRef(null), audio = useRef(null), closeBtn = useRef(null), st = useRef(null), you = useRef(null);
  const [sz, setSz] = useState({ w: 0, h: 0 });
  const [fr, setFr] = useState(() => photos.map((_, i) => ({ x: SCATTER[i % SCATTER.length].x, y: SCATTER[i % SCATTER.length].y })));
  const [z, setZ] = useState(() => photos.map((_, i) => i));
  const [seat, setSeat] = useState(null);       // index of the photo sitting in the middle slot
  const [grab, setGrab] = useState(null);       // index being dragged
  const [playing, setPlaying] = useState(false);
  const zTop = useRef(photos.length);

  useEffect(() => {
    document.body.setAttribute('data-modal', '');
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    closeBtn.current && closeBtn.current.focus();
    const el = box.current;
    const fit = () => setSz({ w: el.clientWidth, h: el.clientHeight });
    const ro = new ResizeObserver(fit);
    ro.observe(el); fit();
    return () => { ro.disconnect(); document.body.removeAttribute('data-modal'); document.body.style.overflow = prev; };
  }, []);

  useEffect(() => {
    const key = (e) => {
      if (e.key === 'Escape') onClose();
      else if (e.key === 'ArrowRight') step(1);
      else if (e.key === 'ArrowLeft') step(-1);
    };
    addEventListener('keydown', key);
    return () => removeEventListener('keydown', key);
  });

  useEffect(() => {
    const a = audio.current;
    if (seat == null) { a.pause(); return; }
    a.src = photos[seat].song.src;
    a.loop = true; a.currentTime = 0;
    a.play().catch(() => setPlaying(false));
  }, [seat, photos]);

  const { w, h } = sz, small = Math.min(w, h);
  const ss = clamp(small * 0.36, 150, 300);                     // the slot (a square) in the middle
  const slot = { l: w / 2 - ss / 2, t: h / 2 - ss / 2, r: w / 2 + ss / 2, b: h / 2 + ss / 2 };
  const baseW = clamp(small * 0.2, 66, 150);
  const widthOf = (i) => (seat === i ? ss : baseW * SCATTER[i % SCATTER.length].s);
  const centreOf = (i) => (seat === i ? { x: w / 2, y: h / 2 } : { x: fr[i].x * w, y: fr[i].y * h });

  const surprise = () => setSeat((a) => { let k; do { k = Math.floor(Math.random() * photos.length); } while (photos.length > 1 && k === a); return k; });
  const step = (d) => setSeat((a) => (a == null ? (d > 0 ? 0 : photos.length - 1) : (a + d + photos.length) % photos.length));
  const bump = (i) => { zTop.current += 1; setZ((q) => q.map((v, k) => (k === i ? zTop.current : v))); };
  const toggle = () => { const a = audio.current; a.paused ? a.play().catch(() => {}) : a.pause(); };

  const rel = (e) => { const b = box.current.getBoundingClientRect(); return { x: e.clientX - b.left, y: e.clientY - b.top }; };
  const down = (e, i) => {
    if (e.button != null && e.button !== 0) return;
    try { e.currentTarget.setPointerCapture(e.pointerId); } catch (_) {}
    const q = rel(e), c = centreOf(i);
    st.current = { i, sx: q.x, sy: q.y, ox: q.x - c.x, oy: q.y - c.y, go: false, wasSeat: seat === i };
    bump(i);
  };
  const move = (e) => {
    const q = rel(e);
    if (you.current) { you.current.style.opacity = 1; you.current.style.transform = `translate(${q.x + 14}px, ${q.y + 18}px)`; }
    const s = st.current; if (!s) return;
    if (!s.go && Math.hypot(q.x - s.sx, q.y - s.sy) > 6) { s.go = true; setGrab(s.i); if (s.wasSeat) setSeat(null); }
    if (s.go) setFr((f) => f.map((p, k) => (k === s.i ? { x: clamp((q.x - s.ox) / w, 0.02, 0.98), y: clamp((q.y - s.oy) / h, 0.04, 0.96) } : p)));
  };
  const up = () => {
    const s = st.current; if (!s) return;
    st.current = null; setGrab(null);
    if (!s.go) { s.wasSeat ? toggle() : setSeat(s.i); return; }
    const c = { x: fr[s.i].x * w, y: fr[s.i].y * h }, pad = 24;
    if (c.x > slot.l - pad && c.x < slot.r + pad && c.y > slot.t - pad && c.y < slot.b + pad) setSeat(s.i);
  };

  // string from a photo to the nearest point on the slot
  const stringFor = (i) => {
    const c = centreOf(i);
    const ex = clamp(c.x, slot.l, slot.r), ey = clamp(c.y, slot.t, slot.b);
    const dx = ex - c.x, dy = ey - c.y;
    const inside = c.x > slot.l && c.x < slot.r && c.y > slot.t && c.y < slot.b;
    const tx = inside ? w / 2 : ex, ty = inside ? slot.t : ey;
    return `M${c.x} ${c.y} C${c.x + dx * 0.55 + (i % 2 ? 30 : -30)} ${c.y + dy * 0.1} ${tx - dx * 0.35} ${ty - dy * 0.35 + 20} ${tx} ${ty}`;
  };

  const cur = seat != null ? photos[seat] : null;
  return (
    <div className="mb" role="dialog" aria-modal="true" aria-label="Memory Box">
      <header className="mb-top">
        <div>
          <h2 className="head">{MEMORY.title}</h2>
          <p className="mono">photos on strings · drag one into the middle to hear it</p>
        </div>
        <button ref={closeBtn} type="button" className="ic" onClick={onClose} aria-label="Close Memory Box"><svg viewBox="0 0 24 24"><path d="M6 6l12 12M18 6L6 18" /></svg></button>
      </header>

      <div className="mb-board" ref={box} onPointerMove={move} onPointerLeave={() => you.current && (you.current.style.opacity = 0)}>
        {w ? (
          <>
            <svg className="mb-threads" width={w} height={h} aria-hidden="true">
              {photos.map((_, i) => (seat === i ? null : <path key={i} d={stringFor(i)} />))}
            </svg>

            <div className={`mb-slot${seat != null ? ' full' : ''}${playing ? ' play' : ''}`} style={{ left: slot.l, top: slot.t, width: ss, height: ss }}>
              {seat == null ? <p className="mono">drop a photo here<br />hear what it sounds like</p> : null}
            </div>

            {photos.map((ph, i) => {
              const c = centreOf(i), isSeat = seat === i, wd = widthOf(i), sc = SCATTER[i % SCATTER.length];
              return (
                <div key={ph.src + i} className={`mb-ph${isSeat ? ' seat' : ''}${grab === i ? ' d' : ''}`} role="button" tabIndex={0}
                  title={ph.caption} aria-label={`${ph.caption}. ${isSeat ? 'Playing in the middle. Press to pause.' : 'Press to put it in the middle and play its song.'}`}
                  style={{ width: wd, transform: `translate(${c.x - wd / 2}px, ${c.y - wd / 2}px) rotate(${isSeat || grab === i ? 0 : sc.r}deg) scale(${grab === i ? 1.06 : 1})`,
                    transition: grab === i ? 'none' : 'transform .55s cubic-bezier(.2,.9,.25,1.05), width .55s cubic-bezier(.2,.9,.25,1.05)', zIndex: grab === i ? 3000 : isSeat ? 2000 : 4 + z[i] }}
                  onPointerDown={(e) => down(e, i)} onPointerMove={move} onPointerUp={up} onPointerCancel={() => { st.current = null; setGrab(null); }}
                  onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); isSeat ? toggle() : setSeat(i); } }}>
                  <div className="mb-in">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={ph.src} alt={ph.alt} draggable={false} onError={(e) => (e.currentTarget.style.visibility = 'hidden')} />
                    {isSeat ? (
                      <div className="mb-bar">
                        <b className="head">{ph.caption}</b>
                        <i className={`eq${playing ? ' on' : ''}`} aria-hidden="true"><s /><s /><s /></i>
                        <button type="button" className="mb-x" aria-label="Take it out of the middle" onPointerDown={(e) => e.stopPropagation()} onClick={(e) => { e.stopPropagation(); setSeat(null); }}>×</button>
                      </div>
                    ) : null}
                  </div>
                  {!isSeat ? <span className="mb-cap mono">{ph.caption}</span> : null}
                </div>
              );
            })}
            <span className="you mono" ref={you} aria-hidden="true">YOU</span>
          </>
        ) : null}
      </div>

      <footer className="mb-foot">
        <span className="mb-nav">
          <button type="button" className="ic" onClick={() => step(-1)} aria-label="Previous memory"><svg viewBox="0 0 24 24"><path d="M15 5l-7 7 7 7" /></svg></button>
          <button type="button" className="mb-rand mono" onClick={surprise}>surprise me ✦</button>
          <button type="button" className="ic" onClick={() => step(1)} aria-label="Next memory"><svg viewBox="0 0 24 24"><path d="M9 5l7 7-7 7" /></svg></button>
        </span>
        <span className="mono mb-song">{cur ? '♪ ' + [cur.song.title, cur.song.artist, cur.song.license].filter(Boolean).join(' · ') : 'nothing playing yet'}</span>
      </footer>
      <audio ref={audio} preload="none" onPlay={() => setPlaying(true)} onPause={() => setPlaying(false)} />
    </div>
  );
}
