import { cmd, configured } from '../../../lib/redis';
import { ipHash, sameOrigin } from '../../../lib/guard';

// GET  /api/visit -> { count }
// POST /api/visit -> counts this visitor at most once per 24 hours (by salted IP hash), returns { count, counted }
const no503 = () => Response.json({ error: 'not configured' }, { status: 503 });
const headers = { 'Cache-Control': 'no-store' };

export async function GET() {
  if (!configured()) return no503();
  try {
    const n = await cmd('GET', 'visits');
    return Response.json({ count: Number(n || 0) }, { headers });
  } catch (_) {
    return Response.json({ error: 'unavailable' }, { status: 502 });
  }
}

export async function POST(request) {
  if (!configured()) return no503();
  if (!sameOrigin(request)) return Response.json({ error: 'forbidden' }, { status: 403 });
  try {
    const first = await cmd('SET', 'visit:' + ipHash(request), '1', 'NX', 'EX', 86400);
    if (first === 'OK') await cmd('INCR', 'visits');
    const n = await cmd('GET', 'visits');
    return Response.json({ count: Number(n || 0), counted: first === 'OK' }, { headers });
  } catch (_) {
    return Response.json({ error: 'unavailable' }, { status: 502 });
  }
}
