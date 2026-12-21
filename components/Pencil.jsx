'use client';
import { useEffect, useRef, useState } from 'react';

// Hold the left mouse button and move to draw. It scratches like a pencil on paper (the sound is made
// in the browser, no audio file). Strokes stay a while, then fade. P toggles the pencil, the buttons toggle pencil and sound.
// The canvas sits ABOVE the page (but never blocks clicks), so lines show over text and cards too.

function makeScratch() {
  const AC = window.AudioContext || window.webkitAudioContext;
  if (!AC) return null;
  const ctx = new AC();
  // two seconds of white noise, looped
  const buf = ctx.createBuffer(1, ctx.sampleRate * 2, ctx.sampleRate), d = buf.getChannelData(0);
  for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
  const src = ctx.createBufferSource(); src.buffer = buf; src.loop = true;
  const hp = ctx.createBiquadFilter(); hp.type = 'highpass'; hp.frequency.value = 1500;
  const bp = ctx.createBiquadFilter(); bp.type = 'bandpass'; bp.frequency.value = 3800; bp.Q.value = 0.8;
  const lp = ctx.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 9000;
  const g = ctx.createGain(); g.gain.value = 0;
  src.connect(hp); hp.connect(bp); bp.connect(lp); lp.connect(g); g.connect(ctx.destination); src.start();
  return { ctx, g, bp };
}

export default function Pencil() {
  const cv = useRef(null);
  const pen = useRef(null);
  const api = useRef({});
  const [on, setOn] = useState(true);
  const [sound, setSound] = useState(true);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    const canvas = cv.current, penEl = pen.current, g = canvas.getContext('2d');
    const root = document.documentElement, LIFE = 9000, KEY = 'pencil-off', SKEY = 'pencil-mute';
    let enabled = true, soundOn = true, pts = [], dust = [], raf = 0, lastT = 0, down = false, snd = null, lastX = 0, lastY = 0, lastMove = 0;
    try { enabled = localStorage.getItem(KEY) !== '1'; soundOn = localStorage.getItem(SKEY) !== '1'; } catch (_) {}
    setOn(enabled); setSound(soundOn); setReady(true);

    const fit = () => {
      const dpr = Math.min(2, devicePixelRatio || 1);
      canvas.width = Math.round(innerWidth * dpr);
      canvas.height = Math.round(innerHeight * dpr);
      g.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    fit();
    const mid = (a, b) => [(a.x + b.x) / 2, (a.y + b.y) / 2];
    const blocked = () => document.body.hasAttribute('data-modal');

    function frame(now) {
      g.clearRect(0, 0, innerWidth, innerHeight);
      pts = pts.filter((p) => now - p.t < LIFE);
      dust = dust.filter((q) => now - q.t < 700);
      const ink = getComputedStyle(root).getPropertyValue('--accent').trim() || '#d64933';
      g.strokeStyle = ink; g.fillStyle = ink;
      g.lineCap = g.lineJoin = 'round';
      for (let i = 1; i < pts.length; i++) {
        const p = pts[i];
        // a single click leaves a dot
        if (p.s && (i === pts.length - 1 || pts[i + 1].s)) {
          g.globalAlpha = 0.85 * Math.min(1, (LIFE - (now - p.t)) / 2500);
          g.beginPath(); g.arc(p.x, p.y, 2.2, 0, 7); g.fill();
          continue;
        }
        if (i < 2 || p.s || pts[i - 1].s) continue;
        const a = mid(pts[i - 2], pts[i - 1]), b = mid(pts[i - 1], p);
        // the line stays solid for a while, then fades over the last 2.5 seconds
        g.globalAlpha = 0.85 * Math.min(1, (LIFE - (now - p.t)) / 2500);
        g.lineWidth = 2.2 + Math.sin(i * 0.9) * 0.35;   // slightly uneven, like graphite
        g.beginPath();
        g.moveTo(a[0], a[1]);
        g.quadraticCurveTo(pts[i - 1].x, pts[i - 1].y, b[0], b[1]);
        g.stroke();
      }
      for (const q of dust) { // graphite dust
        const k = (now - q.t) / 700;
        g.globalAlpha = 0.6 * (1 - k);
        g.beginPath(); g.arc(q.x + q.vx * k * 18, q.y + q.vy * k * 18 + k * k * 10, 1.3, 0, 7); g.fill();
      }
      g.globalAlpha = 1;
      raf = pts.length || dust.length ? requestAnimationFrame(frame) : 0;
    }

    const scratch = (speed) => {
      if (!snd || !soundOn) return;
      const t = snd.ctx.currentTime;
      const target = Math.min(0.2, speed * 0.1) * (0.65 + Math.random() * 0.35);   // louder when you draw faster
      snd.g.gain.setTargetAtTime(target, t, 0.02);
      snd.bp.frequency.setTargetAtTime(2800 + Math.min(2600, speed * 1800) + Math.random() * 700, t, 0.03);
    };
    const hush = () => { if (snd) snd.g.gain.setTargetAtTime(0, snd.ctx.currentTime, 0.035); };

    const move = (e) => {
      if (e.pointerType === 'touch') return;
      const hide = !enabled || blocked();
      penEl.style.opacity = hide ? 0 : 1;
      if (hide) return;
      penEl.style.transform = `translate(${e.clientX - 3}px,${e.clientY - 21}px)`;
      if (!down) return;
      const now = performance.now(), l = pts[pts.length - 1];
      const dist = Math.hypot(e.clientX - lastX, e.clientY - lastY), dt = Math.max(1, now - lastMove);
      lastX = e.clientX; lastY = e.clientY; lastMove = now;
      pts.push({ x: e.clientX, y: e.clientY, t: now, s: false });
      lastT = now;
      scratch(dist / dt);
      if (dist > 2 && Math.random() < 0.5) dust.push({ x: e.clientX, y: e.clientY, t: now, vx: Math.random() * 2 - 1, vy: Math.random() * 1.2 - 0.4 });
      if (!raf) raf = requestAnimationFrame(frame);
    };
    const SKIP = 'a,button,input,textarea,select,summary,label,[role=button],[role=switch],[role=dialog],[contenteditable]';
    const press = (e) => {
      if (e.pointerType === 'touch' || e.button !== 0 || !enabled || blocked()) return;
      if (e.target.closest && e.target.closest(SKIP)) return;
      down = true;
      root.classList.add('drawing');
      lastX = e.clientX; lastY = e.clientY; lastMove = performance.now();
      pts.push({ x: e.clientX, y: e.clientY, t: lastMove, s: true });
      if (soundOn) {
        try {
          if (!snd) snd = makeScratch();
          if (snd) {
            if (snd.ctx.state === 'suspended') snd.ctx.resume();
            const t = snd.ctx.currentTime;                  // a little "tap" as the pencil lands
            snd.g.gain.cancelScheduledValues(t);
            snd.g.gain.setValueAtTime(0.16, t);
            snd.g.gain.setTargetAtTime(0, t + 0.012, 0.02);
          }
        } catch (_) {}
      }
      if (!raf) raf = requestAnimationFrame(frame);
    };
    const release = () => { down = false; root.classList.remove('drawing'); hush(); };
    const noDrag = (e) => down && e.preventDefault();

    api.current.set = (v) => {
      enabled = v;
      if (!v) { release(); pts = []; dust = []; g.clearRect(0, 0, innerWidth, innerHeight); penEl.style.opacity = 0; }
      setOn(v);
      try { localStorage.setItem(KEY, v ? '0' : '1'); } catch (_) {}
    };
    api.current.get = () => enabled;
    api.current.setSound = (v) => {
      soundOn = v; setSound(v); if (!v) hush();
      try { localStorage.setItem(SKEY, v ? '0' : '1'); } catch (_) {}
    };
    api.current.getSound = () => soundOn;

    const key = (e) => {
      if (e.key.toLowerCase() !== 'p' || e.ctrlKey || e.metaKey || e.altKey) return;
      if (e.target.closest && e.target.closest('input,textarea,select,[contenteditable]')) return;
      api.current.set(!enabled);
    };
    const leave = () => (penEl.style.opacity = 0);
    addEventListener('resize', fit);
    addEventListener('pointermove', move, { passive: true });
    addEventListener('keydown', key);
    addEventListener('pointerdown', press);
    addEventListener('pointerup', release);
    addEventListener('pointercancel', release);
    addEventListener('blur', release);
    addEventListener('dragstart', noDrag);
    root.addEventListener('mouseleave', leave);
    return () => {
      cancelAnimationFrame(raf);
      removeEventListener('resize', fit);
      removeEventListener('pointermove', move);
      removeEventListener('keydown', key);
      removeEventListener('pointerdown', press);
      removeEventListener('pointerup', release);
      removeEventListener('pointercancel', release);
      removeEventListener('blur', release);
      removeEventListener('dragstart', noDrag);
      root.removeEventListener('mouseleave', leave);
      root.classList.remove('drawing');
      try { snd && snd.ctx.close(); } catch (_) {}
    };
  }, []);

  return (
    <>
      <canvas id="pc" ref={cv} aria-hidden="true" />
      <div id="pen" ref={pen} aria-hidden="true">
        <svg viewBox="0 0 24 24">
          <path d="M3 21l1.5-5L16 4.5 19.5 8 8 19.5z" fill="#f5c542" stroke="#111" strokeWidth="1.2" strokeLinejoin="round" />
          <path d="M3 21l1.5-5 3.5 3.5z" fill="#e9d3a8" stroke="#111" strokeWidth="1.2" strokeLinejoin="round" />
          <path d="M16 4.5l1.6-1.6a1.3 1.3 0 0 1 1.8 0l1.2 1.2a1.3 1.3 0 0 1 0 1.8L19.5 8z" fill="#e0675a" stroke="#111" strokeWidth="1.2" strokeLinejoin="round" />
        </svg>
      </div>
      {ready ? (
        <div className="pen-ctl">
          <button className={`pen-btn mono${sound ? ' on' : ''}`} type="button" onClick={() => api.current.setSound(!api.current.getSound())} aria-pressed={sound} title="Pencil sound">
            ♪ sound {sound ? 'on' : 'off'}
          </button>
          <button className={`pen-btn mono${on ? ' on' : ''}`} type="button" onClick={() => api.current.set(!api.current.get())} aria-pressed={on} title="Hold the left mouse button and move to draw. Press P to toggle.">
            ✎ pencil {on ? 'on' : 'off'} <kbd>P</kbd>
          </button>
        </div>
      ) : null}
    </>
  );
}
