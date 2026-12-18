'use client';
import './notes.css';
import { useState } from 'react';

// Private page: enter your ADMIN_KEY to read the notes people left. The key is only held in memory.
export default function AdminMessages() {
  const [key, setKey] = useState('');
  const [items, setItems] = useState(null);
  const [err, setErr] = useState('');
  const load = async (e) => {
    e.preventDefault();
    setErr(''); setItems(null);
    try {
      const r = await fetch('/api/impression', { headers: { 'x-admin-key': key } });
      const j = await r.json().catch(() => ({}));
      if (!r.ok) throw new Error(j.error || 'failed');
      setItems(j.items);
    } catch (e2) { setErr(e2.message === 'unauthorized' ? 'Wrong key.' : 'Could not load: ' + e2.message); }
  };
  return (
    <div>
      <form className="adm-form" onSubmit={load}>
        <input type="password" placeholder="ADMIN_KEY" value={key} onChange={(e) => setKey(e.target.value)} autoComplete="off" />
        <button className="chip solid" type="submit">Load notes</button>
      </form>
      {err ? <p className="mono soon" role="alert">{err}</p> : null}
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
