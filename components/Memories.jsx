'use client';
import './memories.css';
import { useEffect, useRef, useState } from 'react';
import { MEMORIES } from '../data/memories';

const fmt = (s) => (Number.isFinite(s) ? `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}` : '0:00');

function Viewer({ m, onClose }) {
  const [k, setK] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [t, setT] = useState(0);
  const [dur, setDur] = useState(0);
  const [muted, setMuted] = useState(false);
  const audio = useRef(null);
  const closeBtn = useRef(null);
  const drag = useRef(null);
  const n = m.images.length;
  const go = (d) => setK((i) => Math.max(0, Math.min(n - 1, i + d)));

  useEffect(() => {
    document.body.setAttribute('data-modal', '');   // pauses the pencil
    document.body.style.overflow = 'hidden';
    closeBtn.current && closeBtn.current.focus();
    const a = audio.current;
    if (a) a.play().catch(() => {});                // the click that opened this counts as permission to play
    const key = (e) => {
      if (e.key === 'Escape') onClose();
      else if (e.key === 'ArrowRight') go(1);
      else if (e.key === 'ArrowLeft') go(-1);
    };
    addEventListener('keydown', key);
    return () => {
      removeEventListener('keydown', key);
      document.body.removeAttribute('data-modal');
      document.body.style.overflow = '';
      if (a) a.pause();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const toggle = () => {
    const a = audio.current;
    if (!a) return;
    if (a.paused) a.play().catch(() => {}); else a.pause();
  };

  const onDown = (e) => { drag.current = { x: e.clientX, moved: 0 }; };
  const onMove = (e) => { if (drag.current) drag.current.moved = e.clientX - drag.current.x; };
  const onUp = () => {
    const d = drag.current; drag.current = null;
    if (!d) return;
    if (d.moved < -45) go(1);
    else if (d.moved > 45) go(-1);
    else if (Math.abs(d.moved) < 6) setK((i) => (i + 1) % n);   // a tap shows the next photo
  };

  return (
    <div className="mv" role="dialog" aria-modal="true" aria-label={m.title} onPointerDown={(e) => e.target === e.currentTarget && onClose()}>
      <div className="mv-card">
        <button ref={closeBtn} className="mv-x" onClick={onClose} aria-label="Close memories">✕</button>

        <div className="mv-stage" onPointerDown={onDown} onPointerMove={onMove} onPointerUp={onUp} onPointerCancel={() => (drag.current = null)}>
          {m.images.map((im, i) => {
            const off = i - k;
            const style =
              off === 0 ? { zIndex: n, transform: 'none' }
              : off > 0 ? { zIndex: n - off, transform: `translate(${off * 20}px, ${off * 12}px) rotate(${off * 4}deg) scale(${1 - off * 0.05})`, opacity: off > 2 ? 0 : 1 }
              : { zIndex: 0, transform: 'translateX(-115%) rotate(-14deg)', opacity: 0 };
            return (
              <figure key={im.src} className="mv-photo" style={style} aria-hidden={off !== 0}>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={im.src} alt={im.alt || ''} draggable="false" />
                <figcaption className="head">{im.caption}</figcaption>
              </figure>
            );
          })}
        </div>

        <div className="mv-info">
          <p className="mono mv-date">{m.date}</p>
          <h3 className="head">{m.title}</h3>
          <p className="mv-note">{m.note}</p>

          <div className="mv-nav">
            <button onClick={() => go(-1)} disabled={k === 0} aria-label="Previous photo">←</button>
            <span className="mono">{k + 1} / {n}</span>
            <button onClick={() => go(1)} disabled={k === n - 1} aria-label="Next photo">→</button>
          </div>

          {m.song ? (
            <div className="mv-player">
              <audio
                ref={audio}
                src={m.song.src}
                loop
                preload="auto"
                muted={muted}
                onPlay={() => setPlaying(true)}
                onPause={() => setPlaying(false)}
                onTimeUpdate={(e) => setT(e.currentTarget.currentTime)}
                onLoadedMetadata={(e) => setDur(e.currentTarget.duration)}
              />
              <div className="mv-row">
                <button className="mv-play" onClick={toggle} aria-label={playing ? 'Pause song' : 'Play song'}>{playing ? '❚❚' : '▶'}</button>
                <input
                  type="range" min="0" max={dur || 0} step="0.1" value={Math.min(t, dur || 0)}
                  onChange={(e) => { if (audio.current) audio.current.currentTime = Number(e.target.value); }}
                  aria-label="Song position"
                />
                <span className="mono mv-time">{fmt(t)} / {fmt(dur)}</span>
                <button className="mv-mute" onClick={() => setMuted((v) => !v)} aria-pressed={muted} aria-label="Mute">{muted ? '🔇' : '🔊'}</button>
              </div>
              <p className="mono mv-song">
                <span className={`eq${playing ? ' on' : ''}`} aria-hidden="true"><s /><s /><s /></span>
                {m.song.title} · {m.song.artist} · {m.song.license}
              </p>
            </div>
          ) : null}
        </div>
      </div>
    </div>
  );
}

export default function Memories({ n = 5 }) {
  const [open, setOpen] = useState(null);
  const from = useRef(null);
  const close = () => {
    setOpen(null);
    if (from.current) from.current.focus();   // give focus back to the folder you opened
  };
  return (
    <section className="wrap sec" id="memories">
      <div className="sec-head">
        <span className="mono num">{String(n).padStart(2, '0')}</span>
        <h2 className="head">Memories</h2>
        <span className="mono aside">open a folder · each one plays its own song</span>
      </div>

      <div className="folders">
        {MEMORIES.map((m, i) => (
          <div key={m.id} className="folder-wrap">
            <button className="folder" onClick={(e) => { from.current = e.currentTarget; setOpen(i); }} aria-label={`Open ${m.title}: ${m.images.length} photos${m.song ? ' and a song' : ''}`}>
              <span className="f-back" />
              {m.images.slice(0, 3).map((im, j) => (
                // eslint-disable-next-line @next/next/no-img-element
                <img key={im.src} className={`fp fp${j}`} src={im.src} alt="" loading="lazy" draggable="false" />
              ))}
              <span className="f-front" />
            </button>
            <p className="f-title head">{m.title}</p>
            <p className="f-meta mono">{m.images.length} photos{m.song ? ' · ♪' : ''}</p>
          </div>
        ))}
      </div>

      <p className="mono tip mem-tip">add your own: drop photos and a song in public/memories/&lt;name&gt;/ and list it in data/memories.js</p>

      {open !== null ? <Viewer key={MEMORIES[open].id} m={MEMORIES[open]} onClose={close} /> : null}
    </section>
  );
}
