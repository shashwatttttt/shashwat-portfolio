'use client';
import { useEffect } from 'react';

// Every time the page opens or reloads, your intro is written out by a pencil, with the sound of pencil on paper:
// status line, "hey, i'm ..." (the name gets its marker highlight as it is written), role, tagline, the paragraph
// (its highlights are drawn as the pencil passes over them), then your links.
// Nothing here changes the text itself. If "reduce motion" is on, everything just appears. Sound follows the
// "sound on/off" button at the bottom right.

const IDX = { gap: 55, space: 22, tagline: 26, lead: 11 };   // milliseconds per character

function makeScratch() {
  const AC = window.AudioContext || window.webkitAudioContext;
  if (!AC) return null;
  const ctx = new AC();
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

// wrap every letter of the text inside `el` in its own span (words stay together so lines still wrap normally)
function splitChars(el) {
  if (el.dataset.split) return [...el.querySelectorAll('.wc')];
  const walker = document.createTreeWalker(el, NodeFilter.SHOW_TEXT), nodes = [];
  while (walker.nextNode()) nodes.push(walker.currentNode);
  nodes.forEach((n) => {
    if (!n.nodeValue.trim() && !/\s/.test(n.nodeValue)) return;
    const f = document.createDocumentFragment();
    n.nodeValue.split(/(\s+)/).forEach((tok) => {
      if (!tok) return;
      if (/^\s+$/.test(tok)) { f.appendChild(document.createTextNode(tok)); return; }
      const w = document.createElement('span'); w.className = 'tw';
      [...tok].forEach((c) => { const s = document.createElement('span'); s.className = 'wc'; s.textContent = c; s.style.opacity = 0; w.appendChild(s); });
      f.appendChild(w);
    });
    n.parentNode.replaceChild(f, n);
  });
  el.dataset.split = '1';
  return [...el.querySelectorAll('.wc')];
}

export default function HeroWrite() {
  useEffect(() => {
    const hero = document.querySelector('.hero2');
    const root = hero && hero.querySelector('.h2-text');
    if (!root) return;
    const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
    let dead = false, raf = 0, snd = null, wake = null;
    const base = () => root.getBoundingClientRect();
    const $ = (s) => root.querySelector(s);

    const status = $('.status'), h1 = $('.typed'), role = $('.h2-role'), tag = $('.hand'), lead = $('.lead'), chips = $('.chips');
    const nameChars = h1 ? [...h1.querySelectorAll('.ch')] : [];
    const showAll = () => {
      hero.classList.add('wr-ctl');
      [status, role, tag, lead, chips].forEach((e) => e && (e.style.opacity = 1));
      root.querySelectorAll('.wc, .typed .ch').forEach((c) => (c.style.opacity = 1));
      if (chips) [...chips.children].forEach((c) => { c.style.opacity = 1; c.style.clipPath = 'none'; });
    };

    // ---- highlight bars (drawn behind the text, they grow as the pencil passes) ----
    const layer = document.createElement('div'); layer.className = 'ink-layer'; layer.setAttribute('aria-hidden', 'true'); root.prepend(layer);
    const pencil = document.createElement('div'); pencil.className = 'ink-pencil'; pencil.setAttribute('aria-hidden', 'true');
    pencil.innerHTML = '<svg viewBox="0 0 40 40" width="40" height="40"><g transform="translate(3 37) rotate(-45)"><polygon points="0,0 9,-4 9,4" fill="#e8c9a0"/><polygon points="0,0 3,-1.5 3,1.5" fill="#2a2a2a"/><rect x="9" y="-4" width="21" height="8" fill="#f5c542"/><rect x="9" y="-4" width="21" height="2.2" fill="#fff6"/><rect x="30" y="-4" width="3" height="8" fill="#b9bdc4"/><rect x="33" y="-4" width="4" height="8" rx="1.5" fill="#f08a8a"/></g></svg>';
    root.appendChild(pencil);

    const marks = [...root.querySelectorAll('.typed mark, .lead mark')];
    const markBars = new Map();   // mark -> {sig, list:[{el,left,right,top,bottom,p}]}
    // (Re)draw the bars of one mark where it is RIGHT NOW. The page can shift while it is being written
    // (for example when the visitor counter arrives), so this runs again whenever something moves.
    const mk = (m, full) => {
      const b = base(), name = !!m.closest('.typed');
      const rects = [...m.getClientRects()].filter((r) => r.width > 2);
      const sig = rects.map((r) => [r.left, r.top, r.width, r.height].map(Math.round).join(',')).join('|') + '@' + Math.round(b.left) + ',' + Math.round(b.top);
      const old = markBars.get(m);
      if (old && old.sig === sig && !full) return old.list;
      const prog = old ? old.list.map((x) => x.p) : [];
      if (old) old.list.forEach((x) => x.el.remove());
      const css = name ? 'var(--hl)' : (getComputedStyle(m).getPropertyValue('--ink') || 'var(--hl)');
      const list = rects.map((r, k) => {
        const el = document.createElement('div'); el.className = 'ink';
        const top = name ? r.top - b.top + r.height * .5 : r.top - b.top, h = name ? r.height * .4 : r.height;
        const p = full ? 1 : (prog[k] || 0);
        el.style.cssText = `left:${r.left - b.left}px;top:${top}px;width:${r.width}px;height:${h}px;background:${css};border-radius:${name ? 3 : 6}px;${name ? 'opacity:.95;' : ''}transform:scaleX(${p})`;
        layer.appendChild(el);
        return { el, left: r.left - b.left, right: r.left - b.left + r.width, top: r.top - b.top, bottom: r.bottom - b.top, p };
      });
      markBars.set(m, { sig, list });
      return list;
    };
    const buildBars = (full) => { layer.innerHTML = ''; markBars.clear(); marks.forEach((m) => mk(m, full)); };
    const setBar = (bar, p) => { bar.p = p; bar.el.style.transform = `scaleX(${p})`; };
    const ro = typeof ResizeObserver === 'function' ? new ResizeObserver(() => marks.forEach((m) => mk(m))) : null;
    if (ro) ro.observe(root);

    
    // ---- sound ----
    const muted = () => { try { return localStorage.getItem('pencil-mute') === '1'; } catch (_) { return false; } };
    const hush = () => { if (snd) snd.g.gain.setTargetAtTime(0, snd.ctx.currentTime, 0.04); };
    const scratch = (lvl) => {
      if (!snd || muted()) return;
      const t = snd.ctx.currentTime;
      snd.g.gain.setTargetAtTime(lvl * (0.7 + Math.random() * 0.5), t, 0.02);
      snd.bp.frequency.setTargetAtTime(3000 + Math.random() * 2200, t, 0.03);
    };
    try { snd = reduce ? null : makeScratch(); if (snd && snd.ctx.state === 'suspended') snd.ctx.resume().catch(() => {}); } catch (_) { snd = null; }
    // browsers only allow sound after a click or key press: if you do one while it is still writing, the sound starts
    wake = () => { if (snd && snd.ctx.state === 'suspended') snd.ctx.resume().catch(() => {}); };
    ['pointerdown', 'keydown', 'touchstart'].forEach((e) => addEventListener(e, wake, { passive: true }));

    // ---- start: hide everything that will be written ----
    hero.classList.add('wr-ctl');
    [status, role, tag, lead, chips].forEach((e) => e && (e.style.opacity = 0));
    nameChars.forEach((c) => (c.style.opacity = 0));
    const tagChars = tag ? splitChars(tag) : [], leadChars = lead ? splitChars(lead) : [];
    [tag, lead].forEach((e) => e && (e.style.opacity = 1));        // the letters themselves are still hidden
    if (chips) [...chips.children].forEach((c) => { c.style.opacity = 0; });
    if (chips) chips.style.opacity = 1;

    // ---- the timeline: a list of {at, run} executed in order by one animation-frame loop ----
    let T = 0; const tasks = [];
    const K = reduce ? 0.55 : 1;   // if the system says "reduce motion" the intro still plays, just quicker and without sound
    const at = (ms, fn) => { T += ms * K; tasks.push({ at: T, fn }); };
    let first = true, last = null;
    const tipAt = (x, y, instant) => {
      pencil.style.transition = instant || first ? 'none' : 'transform .06s linear, opacity .25s';
      pencil.style.transform = `translate(${x - 3}px, ${y - 37}px)`;
      pencil.style.opacity = 1; first = false;
    };
    const charStep = (c, ms, lvl) => at(ms, () => {
      c.style.opacity = 1;
      const b = base(), r = c.getBoundingClientRect();
      if (!r.width && !r.height) return;
      const x = r.right - b.left, y = r.bottom - b.top - r.height * .12;
      tipAt(x, y, last && Math.abs(y - last) > r.height * .6);   // jump straight to the next line
      last = y;
      scratch(lvl);
      const m = c.closest('mark');
      if (m && markBars.has(m)) mk(m).forEach((bar) => { if (y > bar.top - 4 && y < bar.bottom + 8) setBar(bar, Math.max(0, Math.min(1, (r.right - b.left - bar.left) / (bar.right - bar.left)))); });
    });
    const blockStep = (el, ms, sweep) => {
      at(0, () => {
        el.style.opacity = 1;
        const b = base(), r = el.getBoundingClientRect();
        el.animate([{ clipPath: 'inset(0 100% 0 0)' }, { clipPath: 'inset(0 0 0 0)' }], { duration: ms, easing: 'linear', fill: 'both' });
        const y = r.bottom - b.top - r.height * .25, x0 = r.left - b.left, x1 = r.right - b.left;
        tipAt(x0, y, true); last = y; scratch(.07);
        if (sweep) { const a = pencil.animate([{ transform: `translate(${x0 - 3}px, ${y - 37}px)` }, { transform: `translate(${x1 - 3}px, ${y - 37}px)` }], { duration: ms, easing: 'linear' }); a.onfinish = () => { pencil.style.transition = 'none'; pencil.style.transform = `translate(${x1 - 3}px, ${y - 37}px)`; }; }
      });
      at(ms, () => { hush(); });
    };

    const finishBars = (sel) => marks.forEach((m) => { if (m.closest(sel)) mk(m).forEach((bar) => setBar(bar, 1)); });
    buildBars(false);
    at(350, () => {});                                                                 // a short pause first
    if (status) { at(0, () => { status.style.transition = 'opacity .3s'; status.style.opacity = 1; }); at(250, () => {}); }
    nameChars.forEach((c, i) => charStep(c, /\s/.test(c.textContent) ? IDX.space : IDX.gap, .08));
    at(120, () => { hush(); finishBars('.typed'); });
    if (role) blockStep(role, 520, true);
    tagChars.forEach((c) => charStep(c, /\s/.test(c.textContent) ? IDX.space / 2 : IDX.tagline, .07));
    at(100, hush);
    leadChars.forEach((c) => charStep(c, IDX.lead, .06));
    at(100, () => { hush(); finishBars('.lead'); });
    if (chips) [...chips.children].forEach((c) => {
      at(120, () => {
        c.style.opacity = 1;
        const b = base(), r = c.getBoundingClientRect(), y = r.bottom - b.top - 6;
        c.animate([{ clipPath: 'inset(0 100% 0 0)' }, { clipPath: 'inset(0 0 0 0)' }], { duration: 200 * K, easing: 'linear', fill: 'backwards' });
        tipAt(r.left - b.left, y, true);
        const a = pencil.animate([{ transform: `translate(${r.left - b.left - 3}px, ${y - 37}px)` }, { transform: `translate(${r.right - b.left - 3}px, ${y - 37}px)` }], { duration: 200 * K }); a.onfinish = () => { pencil.style.transition = 'none'; pencil.style.transform = `translate(${r.right - b.left - 3}px, ${y - 37}px)`; };
        scratch(.06);
      });
      at(200, hush);
    });
    at(150, () => {
      const b = base(); const r = (chips && chips.lastElementChild) ? chips.lastElementChild.getBoundingClientRect() : null;
      const x = r ? r.right - b.left : 40, y = r ? r.bottom - b.top : 40;
      pencil.animate([{ transform: `translate(${x - 3}px, ${y - 43}px)`, opacity: 1 }, { transform: `translate(${x + 30}px, ${y - 80}px) rotate(20deg)`, opacity: 0 }], { duration: 450, easing: 'ease-in', fill: 'forwards' });
      hush();
    });

    let start = 0, i = 0;
    const loop = (t) => {
      if (dead) return;
      if (!start) start = t;
      const el = t - start;
      while (i < tasks.length && tasks[i].at <= el) { try { tasks[i].fn(); } catch (_) {} i++; }
      if (i < tasks.length) raf = requestAnimationFrame(loop);
      else setTimeout(() => { if (snd && !dead) { try { snd.ctx.close(); } catch (_) {} snd = null; } }, 900);
    };
    (document.fonts && document.fonts.ready ? document.fonts.ready : Promise.resolve()).then(() => { if (!dead) { buildBars(false); raf = requestAnimationFrame(loop); } });

    // resizing mid-write: just show the finished page
    let rt;
    const onResize = () => { clearTimeout(rt); rt = setTimeout(() => { dead = true; cancelAnimationFrame(raf); hush(); pencil.getAnimations().forEach((a) => a.cancel()); pencil.style.opacity = 0; showAll(); buildBars(true); }, 150); };
    addEventListener('resize', onResize);

    return () => {
      dead = true; cancelAnimationFrame(raf); clearTimeout(rt); removeEventListener('resize', onResize); if (ro) ro.disconnect();
      ['pointerdown', 'keydown', 'touchstart'].forEach((e) => removeEventListener(e, wake));
      if (snd) { try { snd.ctx.close(); } catch (_) {} }
      showAll(); layer.remove(); pencil.remove();
    };
  }, []);
  return null;
}
