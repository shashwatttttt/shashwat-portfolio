import { cmd, configured } from '../../../lib/redis';
import { ipHash, sameOrigin } from '../../../lib/guard';
import { packConversation, screen, askModel, localAnswer, allow, CANNED, DEFAULT_SUGGEST } from '../../../lib/assistant';

// POST /api/assistant  { messages: [{role:'user'|'assistant', content}] }
//   -> { reply, mode, suggest: [follow-up questions], go: '#section' | 'action:memories' | null }
// mode: 'ai' (model answered) | 'local' (free offline answer) | 'blocked' | 'limited'
const H = { 'Cache-Control': 'no-store' };

export async function POST(request) {
  if (!sameOrigin(request)) return Response.json({ error: 'forbidden' }, { status: 403 });
  let body;
  try { body = await request.json(); } catch (_) { return Response.json({ error: 'bad request' }, { status: 400 }); }
  const packed = packConversation(body && body.messages);
  if (!packed) return Response.json({ error: 'bad request' }, { status: 400 });

  // screen the new question AND the visitor's earlier turns (an attack can be split across messages)
  if (screen(packed.q) || screen(packed.hist)) return Response.json({ reply: CANNED.blocked, mode: 'blocked', suggest: DEFAULT_SUGGEST, go: null }, { headers: H });

  try {
    if (!(await allow(ipHash(request), cmd, configured))) return Response.json({ reply: CANNED.limit, mode: 'limited', suggest: [], go: null }, { status: 429, headers: H });
  } catch (_) { /* if the counter is down, carry on rather than break the assistant */ }

  if (process.env.ANTHROPIC_API_KEY) {
    try {
      const out = await askModel(packed);
      if (out) return Response.json({ ...out, mode: 'ai' }, { headers: H });
    } catch (_) { /* fall through to the free answer */ }
  }
  return Response.json({ ...localAnswer(packed.q), mode: 'local' }, { headers: H });
}
