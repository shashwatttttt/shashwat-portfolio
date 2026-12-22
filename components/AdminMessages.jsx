'use client';
import './notes.css';
import { useState } from 'react';

// Private page. Enter your ADMIN_KEY to (1) switch the HIRE ME sign between "HIRE ME" and "BUSY" and (2) read the notes people left.
// Only someone with the key can change the sign: the server checks it on every change. The key is only held in memory.
export default function AdminMessages() {
  const [key, setKey] = useState('');
  const [items, setItems] = useState(null);
  const [hire, setHire] = useState(null);
  const [note, setNote] = useState('');
  const [err, setErr] = useState('');
  const [msg, setMsg] = useState('');
  const [busy, setBusy] = useState(false);

  const unlock = async (e) => {
    e.preventDefault();
    setErr(''); setMsg(''); setItems(null);
    try {
      const r = await fetch('/api/impression', { headers: { 'x-admin-key': key } });
      const j = await r.json().catch(() => ({}));
      if (!r.ok) throw new Error(j.error || 'failed');
      setItems(j.items);
      const s = await fetch('/api/status', { cache: 'no-store' }).then((x) => x.json()).catch(() => ({ open: true, note: '' }));
      setHire(s.open !== false); setNote(s.note || '');
    } catch (e2) { setErr(e2.message === 'unauthorized' ? 'Wrong key.' : 'Could not load: ' + e2.message); }
  };

  const save = async (open) => {
    setBusy(true); setErr(''); setMsg('');
    try {
      const r = await fetch('/api/status', { method: 'POST', headers: { 'x-admin-key': key, 'Content-Type': 'application/json' }, body: JSON.stringify({ open, note: open ? '' : note }) });
      const j = await r.json().catch(() => ({}));
      if (!r.ok) throw new Error(j.error || 'failed');
      setHire(j.open); setNote(j.note || '');
      setMsg(j.open ? 'The sign now says HIRE ME.' : 'The sign now says BUSY.');
    } catch (e2) { setErr(e2.message === 'unauthorized' ? 'Wrong key.' : 'Could not save: ' + e2.message); }
    setBusy(false);
  };

  return (
    <div>
      <form className="adm-form" onSubmit={unlock}>
        <input type="password" placeholder="ADMIN_KEY" value={key} onChange={(e) => setKey(e.target.value)} autoComplete="off" />
        <button className="chip solid" type="submit">Unlock</button>
      </form>
      {err ? <p className="mono soon" role="alert">{err}</p> : null}

      {hire !== null ? (
        <div className="adm-status">
          <h3 className="head">The sign</h3>
          <p className="mono">Right now it says <b className={hire ? 'on' : 'off'}>{hire ? 'HIRE ME' : 'BUSY'}</b>. Visitors can drag it but cannot change it.</p>
          {hire ? <input className="adm-note" maxLength={60} placeholder="optional note under BUSY, e.g. back in March" value={note} onChange={(e) => setNote(e.target.value)} /> : null}
          <div className="adm-btns">
            <button className="chip solid" type="button" disabled={busy} onClick={() => save(!hire)}>{hire ? 'Set to BUSY' : 'Set to HIRE ME'}</button>
            {!hire ? <input className="adm-note" maxLength={60} placeholder="note under BUSY" value={note} onChange={(e) => setNote(e.target.value)} /> : null}
            {!hire ? <button className="chip" type="button" disabled={busy} onClick={() => save(false)}>Save note</button> : null}
          </div>
          {msg ? <p className="mono" role="status">{msg}</p> : null}
        </div>
      ) : null}

      {items && !items.length ? <p className="mono soon">no notes yet</p> : null}
      <div className="adm-list">
        {(items || []).map((m) => (
          <article key={m.id} className="adm-item">
            <header><b>{m.name}</b> {m.email ? <a className="mono" href={`mailto:${m.email}`}>{m.email}</a> : null}<time className="mono">{new Date(m.at).toLocaleString()}</time></header>
            <p>{m.message}</p>
          </article>
        ))}
      </div>
    </div>
  );
}
