import { randomUUID } from 'crypto';
import { cmd, pipe, configured } from '../../../lib/redis';
import { adminOk, clean, ipHash, sameOrigin } from '../../../lib/guard';

// POST /api/impression  { name, message, email?, website }  -> saves a private note
//   - "website" is a hidden honeypot field: real people leave it empty, bots fill it
//   - max 5 notes per hour per visitor, newest 500 notes kept
// GET  /api/impression  with header  x-admin-key: <ADMIN_KEY>  -> your notes, newest first
const LIMIT = 5;
const bad = (msg, status = 400) => Response.json({ error: msg }, { status });

export async function POST(request) {
  if (!configured()) return bad('not configured', 503);
  if (!sameOrigin(request)) return bad('forbidden', 403);
  if (Number(request.headers.get('content-length') || 0) > 5000) return bad('too large', 413);

  let b;
  try { b = await request.json(); } catch (_) { return bad('invalid json'); }
  if (!b || typeof b !== 'object') return bad('invalid json');

  if (b.website) return Response.json({ ok: true }); // honeypot: pretend it worked, store nothing

  const name = clean(b.name, 60);
  const message = clean(b.message, 600, true);
  const email = clean(b.email, 120);
  if (!name) return bad('Please add your name.');
  if (message.length < 3) return bad('Please write a short message.');
  if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return bad('That email looks off.');

  try {
    const key = 'rl:imp:' + ipHash(request);
    const n = await cmd('INCR', key);
    if (n === 1) await cmd('EXPIRE', key, 3600); // window starts at the first note, so retrying never extends the block
    if (n > LIMIT) return bad('Too many notes for now. Try again later.', 429);

    const entry = JSON.stringify({ id: randomUUID(), name, message, email, at: new Date().toISOString() });
    await pipe([['LPUSH', 'impressions', entry], ['LTRIM', 'impressions', 0, 499]]);
    return Response.json({ ok: true });
  } catch (_) {
    return bad('Could not save right now.', 502);
  }
}

export async function GET(request) {
  if (!adminOk(request)) return bad('unauthorized', 401);
  if (!configured()) return bad('not configured', 503);
  try {
    const rows = await cmd('LRANGE', 'impressions', 0, 99);
    const items = rows.map((r) => { try { return JSON.parse(r); } catch (_) { return null; } }).filter(Boolean);
    return Response.json({ items }, { headers: { 'Cache-Control': 'no-store' } });
  } catch (_) {
    return bad('unavailable', 502);
  }
}
