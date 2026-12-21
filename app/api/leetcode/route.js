import { ME } from '../../../data/content';
import { QUERY, shape } from '../../../lib/leetcode';

// GET /api/leetcode -> solved counts, streaks, contest rating and a 365-day calendar.
// LeetCode has no official public API, so this uses the same GraphQL endpoint its website uses.
// If LeetCode ever changes it, the page keeps showing the last good data it saved.
const USER = process.env.LEETCODE_USER || ME.leetcode;

export async function GET() {
  try {
    const r = await fetch('https://leetcode.com/graphql', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Referer: `https://leetcode.com/u/${USER}/`,
        'User-Agent': 'Mozilla/5.0 (portfolio)',
      },
      body: JSON.stringify({ query: QUERY, variables: { username: USER } }),
      cache: 'no-store',
    });
    if (!r.ok) throw new Error('leetcode ' + r.status);
    const data = shape(await r.json(), USER);
    return Response.json(data, {
      headers: { 'Cache-Control': 'public, s-maxage=300, stale-while-revalidate=1800' },
    });
  } catch (e) {
    return Response.json({ error: 'leetcode unavailable', detail: String((e && e.message) || e).slice(0, 160) }, { status: 502 });
  }
}
