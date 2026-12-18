// Tiny Upstash Redis client over plain fetch (no npm package needed).
// Env vars: UPSTASH_REDIS_REST_URL + UPSTASH_REDIS_REST_TOKEN (Vercel's Upstash/KV integration names also work).
const url = () => (process.env.UPSTASH_REDIS_REST_URL || process.env.KV_REST_API_URL || '').replace(/\/$/, '');
const token = () => process.env.UPSTASH_REDIS_REST_TOKEN || process.env.KV_REST_API_TOKEN || '';

export const configured = () => !!(url() && token());

async function call(path, body) {
  const r = await fetch(url() + path, {
    method: 'POST',
    headers: { Authorization: `Bearer ${token()}`, 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
    cache: 'no-store',
  });
  const j = await r.json().catch(() => null);
  if (!r.ok || !j) throw new Error('redis ' + r.status);
  return j;
}

// one command:  await cmd('INCR', 'visits')
export async function cmd(...args) {
  const j = await call('', args);
  if (j.error) throw new Error(j.error);
  return j.result;
}

// several commands in one round trip:  await pipe([['LPUSH', 'k', 'v'], ['LTRIM', 'k', 0, 99]])
export async function pipe(cmds) {
  const j = await call('/pipeline', cmds);
  return j.map((x) => {
    if (x.error) throw new Error(x.error);
    return x.result;
  });
}
