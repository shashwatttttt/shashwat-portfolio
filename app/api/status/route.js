import { cmd, pipe, configured } from '../../../lib/redis';
import { adminOk, clean, ipHash, sameOrigin } from '../../../lib/guard';

// The HIRE ME sign.
// GET  /api/status                     -> { open: true|false, note: '' }   (anyone can read it)
// POST /api/status  { open, note? }    -> only with the header  x-admin-key: <ADMIN_KEY>  (that is you, from /admin)
// Without Upstash configured, the sign just stays "open".
const headers = { 'Cache-Control': 'no-store' };
const bad = (msg, status = 400) => Response.json({ error: msg }, { status, headers });

export async function GET() {
  if (!configured()) return Response.json({ open: true, note: '' }, { headers });
  try {
    const [o, n] = await pipe([['GET', 'hire:open'], ['GET', 'hire:note']]);
    return Response.json({ open: o !== '0', note: n || '' }, { headers });
  } catch (_) {
    return Response.json({ open: true, note: '' }, { headers });
  }
}

export async function POST(request) {
  if (!configured()) return bad('not configured', 503);
  if (!sameOrigin(request)) return bad('forbidden', 403);
  try {
    // wrong-key guesses: 10 an hour per visitor, then locked out for the rest of the hour
    const rl = 'rl:adm:' + ipHash(request);
    const tries = Number((await cmd('GET', rl)) || 0);
    if (tries >= 10) return bad('Too many attempts. Try again later.', 429);
    if (!adminOk(request)) {
      const n = await cmd('INCR', rl);
      if (n === 1) await cmd('EXPIRE', rl, 3600);
      return bad('unauthorized', 401);
    }
    let b;
    try { b = await request.json(); } catch (_) { return bad('invalid json'); }
    if (!b || typeof b.open !== 'boolean') return bad('open must be true or false');
    const note = clean(b.note, 60);
    await pipe([['SET', 'hire:open', b.open ? '1' : '0'], ['SET', 'hire:note', note]]);
    return Response.json({ open: b.open, note }, { headers });
  } catch (_) {
    return bad('unavailable', 502);
  }
}
