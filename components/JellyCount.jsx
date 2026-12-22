'use client';
import './jelly.css';
import { useEffect, useRef, useState } from 'react';

// The visitor counter as a blob of jelly. Hover and it squishes away from your cursor, click or tap and it boings, drag to stretch it.
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const N = 18;               // points around the edge
const CX = 110, CY = 60;    // centre of the 220 x 120 drawing
const RX = 84, RY = 40;     // resting radii

function pathFrom(pts) {
  // closed Catmull-Rom spline through the points, as cubic Beziers
  const n = pts.length; let d = `M${pts[0][0].toFixed(1)},${pts[0][1].toFixed(1)}`;
  for (let i = 0; i < n; i++) {
    const p0 = pts[(i - 1 + n) % n], p1 = pts[i], p2 = pts[(i + 1) % n], p3 = pts[(i + 2) % n];
    const c1 = [p1[0] + (p2[0] - p0[0]) / 6, p1[1] + (p2[1] - p0[1]) / 6];
    const c2 = [p2[0] - (p3[0] - p1[0]) / 6, p2[1] - (p3[1] - p1[1]) / 6];
    d += `C${c1[0].toFixed(1)},${c1[1].toFixed(1)} ${c2[0].toFixed(1)},${c2[1].toFixed(1)} ${p2[0].toFixed(1)},${p2[1].toFixed(1)}`;
  }
  return d + 'Z';
}

export default function JellyCount({ count, label = 'visitors' }) {
  const svg = useRef(null), blob = useRef(null), shine = useRef(null), txt = useRef(null);
  const sim = useRef(null);
  const [shown, setShown] = useState(0);

  // count up once
  useEffect(() => {
    const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (calm || count < 2) { setShown(count); return; }
    let raf, t0 = 0;
    const tick = (t) => { if (!t0) t0 = t; const k = Math.min(1, (t - t0) / 1100); setShown(Math.round(count * (1 - Math.pow(1 - k, 3)))); if (k < 1) raf = requestAnimationFrame(tick); };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [count]);

  useEffect(() => {
    const S = {
      r: new Array(N).fill(0), v: new Array(N).fill(0),   // radial offset + speed of each point
      ox: 0, oy: 0, vx: 0, vy: 0,                         // whole-blob wobble
      px: null, py: null, inside: false, run: false, raf: 0, last: 0,
    };
    sim.current = S;
    const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;

    const draw = () => {
      const pts = [];
      for (let i = 0; i < N; i++) {
        const a = (i / N) * Math.PI * 2 - Math.PI / 2;
        pts.push([CX + S.ox + Math.cos(a) * (RX + S.r[i]), CY + S.oy + Math.sin(a) * (RY + S.r[i] * .62)]);
      }
      if (blob.current) blob.current.setAttribute('d', pathFrom(pts));
      if (shine.current) shine.current.setAttribute('transform', `translate(${S.ox * .6} ${S.oy * .6})`);
      if (txt.current) txt.current.setAttribute('transform', `translate(${S.ox * .5} ${S.oy * .5})`);
    };

    // one fixed-size physics tick. Keeping the tick size fixed (never scaled by frame time) is what keeps the jelly stable.
    const tick = () => {
      let energy = 0;
      for (let i = 0; i < N; i++) {
        const a = (i / N) * Math.PI * 2 - Math.PI / 2;
        const bx = CX + Math.cos(a) * RX, by = CY + Math.sin(a) * RY;
        let f = -S.r[i] * .08;                                                  // spring back to rest
        f += ((S.r[(i + 1) % N] + S.r[(i - 1 + N) % N]) / 2 - S.r[i]) * .2;     // neighbours pull each other: it moves as one jelly
        if (S.inside && S.px != null) {                                         // pointer pushes the edge in
          const d = Math.hypot(S.px - bx, S.py - by), R = 70;
          if (d < R) f -= (1 - d / R) * 1.7;
        }
        S.v[i] = clamp((S.v[i] + f) * .86, -9, 9);
        S.r[i] = clamp(S.r[i] + S.v[i], -30, 26);
        energy += Math.abs(S.v[i]) + Math.abs(S.r[i]) * .05;
      }
      // the whole blob leans toward the pointer and springs back
      const tx = S.inside && S.px != null ? (S.px - CX) * .12 : 0, ty = S.inside && S.py != null ? (S.py - CY) * .16 : 0;
      S.vx = clamp((S.vx + (tx - S.ox) * .08) * .86, -6, 6); S.vy = clamp((S.vy + (ty - S.oy) * .08) * .86, -6, 6);
      S.ox += S.vx; S.oy += S.vy;
      energy += Math.abs(S.vx) + Math.abs(S.vy) + Math.abs(S.ox - tx) * .1 + Math.abs(S.oy - ty) * .1;
      return energy;
    };
    const step = (t) => {
      S.acc = Math.min(3, (S.acc || 0) + (t - (S.last || t)) / 16.67); S.last = t;
      let energy = 0;
      while (S.acc >= 1) { energy = tick(); S.acc -= 1; }
      draw();
      if (energy > .5 || S.inside || S.acc > 0 && energy === 0) S.raf = requestAnimationFrame(step);
      else { S.run = false; S.r.fill(0); S.v.fill(0); S.ox = S.oy = S.vx = S.vy = 0; draw(); }
    };
    S.kick = (amp = 1, jitter = true) => {
      for (let i = 0; i < N; i++) S.v[i] += amp * (jitter ? (i % 2 ? 1 : -1) * 2.2 + (Math.random() - .5) * 2 : 2.6);
      S.vy -= amp * 1.5;
      if (!S.run) { S.run = true; S.last = 0; S.raf = requestAnimationFrame(step); }
    };
    S.wake = () => { if (!S.run) { S.run = true; S.last = 0; S.raf = requestAnimationFrame(step); } };
    draw();
    if (!calm) setTimeout(() => S.kick(1.6, false), 500); // a little hello boing
    return () => { cancelAnimationFrame(S.raf); S.run = false; };
  }, []);

  const local = (e) => {
    const b = svg.current.getBoundingClientRect();
    return [((e.clientX - b.left) / b.width) * 220, ((e.clientY - b.top) / b.height) * 120];
  };
  const onMove = (e) => { const S = sim.current; if (!S) return; const [x, y] = local(e); S.px = x; S.py = y; S.inside = true; S.wake(); };
  const onLeave = () => { const S = sim.current; if (!S) return; S.inside = false; S.kick(.9); };
  const onDown = (e) => { const S = sim.current; if (!S) return; const [x, y] = local(e); S.px = x; S.py = y; S.inside = true; S.kick(1.4); };
  const onKey = () => { const S = sim.current; if (S) S.kick(1.4); };

  return (
    <button type="button" className="jelly" onPointerMove={onMove} onPointerEnter={onMove} onPointerLeave={onLeave} onPointerDown={onDown}
      onPointerUp={() => { const S = sim.current; if (S && matchMedia('(pointer: coarse)').matches) { S.inside = false; } }} onClick={(e) => { if (e.detail === 0) onKey(); }}
      aria-label={`${count.toLocaleString('en-IN')} ${label}. Press to make it wobble.`}>
      <svg ref={svg} viewBox="0 0 220 120" aria-hidden="true">
        <defs>
          <radialGradient id="jl-g" cx="38%" cy="28%" r="85%">
            <stop offset="0" style={{ stopColor: 'color-mix(in srgb, var(--accent) 55%, #fff)' }} />
            <stop offset=".55" style={{ stopColor: 'var(--accent)' }} />
            <stop offset="1" style={{ stopColor: 'color-mix(in srgb, var(--accent) 70%, #a14)' }} />
          </radialGradient>
        </defs>
        <ellipse cx="110" cy="112" rx="64" ry="6" className="jl-shadow" />
        <path ref={blob} className="jl-body" fill="url(#jl-g)" />
        <g ref={shine}><ellipse cx="68" cy="34" rx="22" ry="8" className="jl-shine" transform="rotate(-18 68 34)" /><circle cx="150" cy="30" r="3" className="jl-shine" /></g>
        <g ref={txt}>
          <text x="110" y="62" textAnchor="middle" className="jl-num head">{shown.toLocaleString('en-IN')}</text>
          <text x="110" y="82" textAnchor="middle" className="jl-lab mono">{label}</text>
        </g>
      </svg>
    </button>
  );
}
