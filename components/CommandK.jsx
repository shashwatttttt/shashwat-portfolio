'use client';
import './commandk.css';
import { useEffect, useMemo, useRef, useState } from 'react';
import { buildIndex, search } from '../data/searchIndex';
import { QUIZ } from '../data/quiz';

const CHIPS = ['Give me a 10-second intro', 'Explain prompt injection', 'Quiz me', 'Tell me a joke', 'What is XploitArena?', 'How can I hire him?'];
const GO_LABEL = { '#work': 'See his work', '#about': 'See About', '#stack': 'See the tech stack', '#lab': 'See Experiments', '#contact': 'Contact him', '#leetcode': 'See LeetCode', 'action:memories': 'Open the Memory Box' };
const shuffle = (a) => { const b = [...a]; for (let i = b.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [b[i], b[j]] = [b[j], b[i]]; } return b; };
const calm = () => typeof matchMedia !== 'undefined' && matchMedia('(prefers-reduced-motion: reduce)').matches;

// Types an answer out, a couple of characters at a time (instant with reduced motion or for older messages).
function Typed({ text, fresh, onTick, onDone }) {
  const [n, setN] = useState(fresh && !calm() ? 0 : text.length);
  useEffect(() => {
    if (!fresh) return;
    if (calm()) { onDone(); return; }
    let i = 0;
    const id = setInterval(() => { i += 2; setN(i); onTick(); if (i >= text.length) { clearInterval(id); onDone(); } }, 16);
    return () => clearInterval(id);
  }, []); // eslint-disable-line react-hooks/exhaustive-deps
  return n >= text.length ? text : text.slice(0, n);
}
const KIND = { section: '§', project: '▣', work: '◆', writeup: '✎', experiment: '✦', link: '↗', action: '▶' };

// ⌘K / Ctrl+K (or "/") opens one box: search the site, or ask a question about me.
export default function CommandK() {
  const [open, setOpen] = useState(false);
  const [mode, setMode] = useState('search'); // search | chat
  const [q, setQ] = useState('');
  const [sel, setSel] = useState(0);
  const [msgs, setMsgs] = useState([]);
  const [busy, setBusy] = useState(false);
  const [quiz, setQuiz] = useState(null);
  const input = useRef(null), log = useRef(null), last = useRef(null);
  const index = useMemo(buildIndex, []);
  const hits = useMemo(() => search(index, q), [index, q]);
  // the last row is always "ask the assistant"
  const rows = useMemo(() => [...hits.map((h) => ({ ...h, type: 'hit' })), { type: 'ask', title: q.trim() ? `Ask: “${q.trim()}”` : 'Ask me anything about Shashwat', sub: 'assistant' }], [hits, q]);

  const show = (m) => { last.current = document.activeElement; setMode(m || 'search'); setOpen(true); };
  const hide = () => { setOpen(false); setQ(''); setSel(0); if (last.current && last.current.focus) try { last.current.focus(); } catch (_) {} };

  useEffect(() => {
    const onKey = (e) => {
      const typing = /^(INPUT|TEXTAREA|SELECT)$/.test((e.target && e.target.tagName) || '') || (e.target && e.target.isContentEditable);
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') { e.preventDefault(); open ? hide() : show('search'); return; }
      if (e.key === '/' && !typing && !open && !e.metaKey && !e.ctrlKey && !e.altKey) { e.preventDefault(); show('search'); return; }
      if (e.key === 'Escape' && open) { e.preventDefault(); mode === 'chat' && msgs.length === 0 ? setMode('search') : hide(); }
    };
    const onOpen = () => show('search');
    window.addEventListener('keydown', onKey);
    window.addEventListener('open-palette', onOpen);
    return () => { window.removeEventListener('keydown', onKey); window.removeEventListener('open-palette', onOpen); };
  });

  useEffect(() => {
    if (!open) return;
    document.body.setAttribute('data-modal', 'palette');
    const prev = document.body.style.overflow; document.body.style.overflow = 'hidden';
    const id = setTimeout(() => input.current && input.current.focus(), 30);
    return () => { clearTimeout(id); document.body.removeAttribute('data-modal'); document.body.style.overflow = prev; };
  }, [open, mode]);

  useEffect(() => { setSel(0); }, [q, mode]);
  useEffect(() => { if (log.current) log.current.scrollTop = log.current.scrollHeight; }, [msgs, busy, quiz]);
  const toEnd = () => { if (log.current) log.current.scrollTop = log.current.scrollHeight; };

  function go(h) {
    const g = h.go;
    hide();
    if (g === 'action:memories') { window.dispatchEvent(new Event('open-memories')); return; }
    if (g.startsWith('#')) {
      const el = document.getElementById(g.slice(1));
      if (el) { el.scrollIntoView({ behavior: 'smooth', block: 'start' }); try { history.replaceState(null, '', g); } catch (_) {} } else location.href = '/' + g;
      return;
    }
    if (g.startsWith('/')) { location.href = g; return; }
    if (g.startsWith('mailto:')) { location.href = g; return; }
    window.open(g, '_blank', 'noopener,noreferrer');
  }

  function startQuiz() {
    const order = shuffle(QUIZ.map((_, i) => i)).slice(0, 5);
    const first = QUIZ[order[0]];
    setQuiz({ order, i: 0, score: 0, picked: null, opts: shuffle(first[1].map((_, k) => k)) });
  }
  function pick(k) {
    setQuiz((z) => {
      if (!z || z.picked != null) return z;
      const right = z.opts[k] === QUIZ[z.order[z.i]][2];
      return { ...z, picked: k, score: z.score + (right ? 1 : 0) };
    });
  }
  function nextQ() {
    setQuiz((z) => {
      if (!z) return z;
      if (z.i + 1 >= z.order.length) return { ...z, done: true };
      const q = QUIZ[z.order[z.i + 1]];
      return { ...z, i: z.i + 1, picked: null, opts: shuffle(q[1].map((_, k) => k)) };
    });
  }

  async function ask(text) {
    const t = text.trim().slice(0, 300);
    if (!t || busy) return;
    if (/\bquiz\b|\btest me\b|play (a )?game/i.test(t)) {
      setMode('chat'); setQ('');
      setMsgs((m) => [...m.map((x) => ({ ...x, fresh: false })), { role: 'user', content: t }, { role: 'assistant', content: 'Five quick security questions. No pressure, and no one is watching your score.', fresh: true, suggest: [] }]);
      startQuiz();
      return;
    }
    setQuiz(null);
    const next = [...msgs.map((x) => ({ ...x, fresh: false })), { role: 'user', content: t }];
    setMsgs(next); setQ(''); setMode('chat'); setBusy(true);
    const send = next.map(({ role, content }) => ({ role, content })).slice(-7);
    try {
      const r = await fetch('/api/assistant', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ messages: send }) });
      const j = await r.json().catch(() => ({}));
      setMsgs([...next, { role: 'assistant', content: j.reply || 'Something went wrong. Please try again, or use the search.', mode: j.mode, suggest: j.suggest || [], go: j.go || null, fresh: true }]);
    } catch (_) {
      setMsgs([...next, { role: 'assistant', content: 'I could not reach the server. Please try again, or use the search.', suggest: [], fresh: true }]);
    } finally { setBusy(false); setTimeout(() => input.current && input.current.focus(), 30); }
  }
  const settle = (i) => setMsgs((m) => m.map((x, j) => (j === i ? { ...x, fresh: false } : x)));
  const fresh = () => { setMsgs([]); setQuiz(null); setQ(''); setTimeout(() => input.current && input.current.focus(), 30); };

  function onInputKey(e) {
    if (mode === 'chat') { if (e.key === 'Enter') { e.preventDefault(); ask(q); } return; }
    if (e.key === 'ArrowDown') { e.preventDefault(); setSel((s) => (s + 1) % rows.length); }
    else if (e.key === 'ArrowUp') { e.preventDefault(); setSel((s) => (s - 1 + rows.length) % rows.length); }
    else if (e.key === 'Enter') { e.preventDefault(); const r = rows[sel]; if (!r) return; r.type === 'ask' ? (q.trim() ? ask(q) : setMode('chat')) : go(r); }
  }

  if (!open) return null;
  return (
    <div className="ck-back" onMouseDown={(e) => { if (e.target === e.currentTarget) hide(); }}>
      <div className="ck" role="dialog" aria-modal="true" aria-label={mode === 'chat' ? 'Ask about Shashwat' : 'Search the site'}>
        <div className="ck-top">
          <div className="ck-tabs" role="tablist">
            <button role="tab" aria-selected={mode === 'search'} className={mode === 'search' ? 'on' : ''} onClick={() => setMode('search')}>Search</button>
            <button role="tab" aria-selected={mode === 'chat'} className={mode === 'chat' ? 'on' : ''} onClick={() => setMode('chat')}>Ask</button>
          </div>
          <span className="ck-acts">{mode === 'chat' && (msgs.length > 0 || quiz) && <button className="ck-x" onClick={fresh}>new chat</button>}<button className="ck-x" onClick={hide} aria-label="Close">esc</button></span>
        </div>

        {mode === 'chat' && (
          <div className="ck-log" ref={log} aria-live="polite">
            {msgs.length === 0 && !quiz && (
              <div className="ck-hello">
                <b className="head">Hi, I’m Graphite.</b>
                <p>Ask me about Shashwat, or about security, AI and code. Or play a quick quiz.</p>
                <div className="ck-chips">{CHIPS.map((c) => <button key={c} onClick={() => ask(c)}>{c}</button>)}</div>
              </div>
            )}
            {msgs.map((m, i) => (
              <div key={i} className={`ck-row ${m.role}`}>
                <p className={`ck-m ${m.role}`}>
                  {m.role === 'assistant' ? <Typed text={m.content} fresh={!!m.fresh} onTick={toEnd} onDone={() => settle(i)} /> : m.content}
                </p>
                {m.role === 'assistant' && i === msgs.length - 1 && !m.fresh && !busy && !quiz && (
                  <div className="ck-chips ck-after">
                    {m.go && GO_LABEL[m.go] && <button className="go" onClick={() => go({ go: m.go })}>{GO_LABEL[m.go]} →</button>}
                    {(m.suggest || []).map((c) => <button key={c} onClick={() => ask(c)}>{c}</button>)}
                  </div>
                )}
              </div>
            ))}
            {busy && <p className="ck-m assistant ck-dots" aria-label="Thinking"><i /><i /><i /></p>}
            {quiz && !msgs[msgs.length - 1]?.fresh && (
              <div className="ck-quiz">
                {!quiz.done ? (() => {
                  const [qq, , right, why] = QUIZ[quiz.order[quiz.i]];
                  return (
                    <>
                      <div className="ck-qh mono">question {quiz.i + 1} of {quiz.order.length} · score {quiz.score}</div>
                      <p className="ck-qq">{qq}</p>
                      <div className="ck-opts">
                        {quiz.opts.map((o, k) => {
                          const state = quiz.picked == null ? '' : o === right ? 'right' : k === quiz.picked ? 'wrong' : 'dim';
                          return <button key={o} className={state} disabled={quiz.picked != null} onClick={() => pick(k)}>{QUIZ[quiz.order[quiz.i]][1][o]}</button>;
                        })}
                      </div>
                      {quiz.picked != null && (
                        <div className="ck-why">
                          <p>{quiz.opts[quiz.picked] === right ? 'Correct. ' : 'Not quite. '}{why}</p>
                          <button className="ck-next" onClick={nextQ} autoFocus>{quiz.i + 1 >= quiz.order.length ? 'See my score' : 'Next question →'}</button>
                        </div>
                      )}
                    </>
                  );
                })() : (
                  <div className="ck-done">
                    <b className="head">{quiz.score} / {quiz.order.length}</b>
                    <p>{quiz.score === quiz.order.length ? 'Perfect. Shashwat would hire you for the red team.' : quiz.score >= 3 ? 'Solid. You would survive a code review.' : 'Good start. Every pentester began by getting these wrong.'}</p>
                    <div className="ck-chips">
                      <button onClick={startQuiz}>Play again</button>
                      <button onClick={() => { setQuiz(null); ask('Give me a 10-second intro'); }}>About Shashwat</button>
                      <button onClick={() => setQuiz(null)}>Done</button>
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>
        )}

        <div className="ck-in">
          <span aria-hidden="true">{mode === 'chat' ? '✎' : '⌕'}</span>
          <input ref={input} value={q} onChange={(e) => setQ(e.target.value.slice(0, 300))} onKeyDown={onInputKey}
            placeholder={mode === 'chat' ? 'Ask about Shashwat, security, AI, code…' : 'Search projects, sections, links…'} aria-label={mode === 'chat' ? 'Your question' : 'Search'} autoComplete="off" spellCheck="false" />
          {mode === 'chat' && <button className="ck-send" onClick={() => ask(q)} disabled={busy || !q.trim()}>send</button>}
        </div>

        {mode === 'search' && (
          <ul className="ck-list" role="listbox">
            {rows.map((r, i) => (
              <li key={r.type + r.title + i} role="option" aria-selected={i === sel}>
                <button className={i === sel ? 'on' : ''} onMouseEnter={() => setSel(i)} onClick={() => (r.type === 'ask' ? (q.trim() ? ask(q) : setMode('chat')) : go(r))}>
                  <span className="ck-k" aria-hidden="true">{r.type === 'ask' ? '✦' : KIND[r.kind]}</span>
                  <span className="ck-t">{r.title}</span>
                  <span className="ck-s">{r.sub}</span>
                </button>
              </li>
            ))}
          </ul>
        )}
        <div className="ck-foot mono">{mode === 'chat' ? 'AI can be wrong. Facts about Shashwat come only from this site.' : '↑↓ move · enter open · esc close'}</div>
      </div>
    </div>
  );
}
