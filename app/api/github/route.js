import { ME } from '../../../data/content';
import { GQL, fromGraphQL, parseContribHtml, parseAtom, summarize } from '../../../lib/github';

// GET /api/github -> { user, total, streak, bestStreak, busiest, days:[{d,l,n}], recent:[...], at }
// With GITHUB_TOKEN (a token with read:user) it uses GitHub's official GraphQL API: most reliable.
// Without a token it reads GitHub's public contribution page: works, but it is not an official API.
const USER = process.env.GITHUB_USER || ME.github;
const UA = { 'User-Agent': 'Mozilla/5.0 (portfolio)' };

async function contributions() {
  if (process.env.GITHUB_TOKEN) {
    const r = await fetch('https://api.github.com/graphql', {
      method: 'POST',
      headers: { Authorization: 'Bearer ' + process.env.GITHUB_TOKEN, 'Content-Type': 'application/json', ...UA },
      body: JSON.stringify({ query: GQL, variables: { login: USER } }),
      cache: 'no-store',
    });
    if (!r.ok) throw new Error('graphql ' + r.status);
    return fromGraphQL(await r.json());
  }
  const r = await fetch(`https://github.com/users/${USER}/contributions`, { headers: UA, cache: 'no-store' });
  if (!r.ok) throw new Error('html ' + r.status);
  return parseContribHtml(await r.text());
}

async function recent() {
  const r = await fetch(`https://github.com/${USER}.atom`, { headers: UA, cache: 'no-store' });
  if (!r.ok) throw new Error('atom ' + r.status);
  return parseAtom(await r.text());
}

export async function GET() {
  try {
    const [days, latest] = await Promise.all([contributions(), recent().catch(() => [])]);
    return Response.json(
      { user: USER, ...summarize(days), days, recent: latest, at: new Date().toISOString() },
      { headers: { 'Cache-Control': 'public, s-maxage=60, stale-while-revalidate=300' } },
    );
  } catch (e) {
    return Response.json({ error: 'github unavailable', detail: String((e && e.message) || e).slice(0, 160) }, { status: 502 });
  }
}
