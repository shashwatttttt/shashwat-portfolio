// GitHub parsing helpers (pure functions, no network) so they are easy to test.

const LEVELS = { NONE: 0, FIRST_QUARTILE: 1, SECOND_QUARTILE: 2, THIRD_QUARTILE: 3, FOURTH_QUARTILE: 4 };

// 1) Official way: GraphQL (needs GITHUB_TOKEN). Returns [{ d, l, n }] oldest first.
export const GQL = `query($login:String!){user(login:$login){contributionsCollection{contributionCalendar{weeks{contributionDays{date contributionCount contributionLevel}}}}}}`;
export function fromGraphQL(json) {
  const weeks = json && json.data && json.data.user && json.data.user.contributionsCollection.contributionCalendar.weeks;
  if (!weeks) throw new Error('graphql shape');
  const days = [];
  for (const w of weeks) for (const d of w.contributionDays) days.push({ d: d.date, l: LEVELS[d.contributionLevel] || 0, n: d.contributionCount });
  return days;
}

// 2) No-token way: parse GitHub's public contribution graph page.
export function parseContribHtml(html) {
  const tips = {};
  for (const m of html.matchAll(/<tool-tip[^>]*\sfor="([^"]+)"[^>]*>([^<]*)<\/tool-tip>/g)) tips[m[1]] = m[2];
  const days = [];
  for (const m of html.matchAll(/<td[^>]*ContributionCalendar-day[^>]*>/g)) {
    const t = m[0];
    const d = /data-date="([\d-]+)"/.exec(t), l = /data-level="(\d)"/.exec(t), id = /\sid="([^"]+)"/.exec(t);
    if (!d || !l) continue;
    const n = /^(\d+) contribution/.exec((tips[id && id[1]] || '').trim());
    days.push({ d: d[1], l: +l[1], n: n ? +n[1] : 0 });
  }
  days.sort((a, b) => (a.d < b.d ? -1 : 1));
  if (!days.length) throw new Error('no contribution data');
  return days;
}

export function summarize(days) {
  let total = 0, best = 0, run = 0, busiest = { d: '', n: 0 };
  for (const x of days) {
    total += x.n;
    run = x.n > 0 ? run + 1 : 0;
    if (run > best) best = run;
    if (x.n > busiest.n) busiest = { d: x.d, n: x.n };
  }
  let cur = 0, i = days.length - 1;
  if (i >= 0 && days[i].n === 0) i--; // today may not have a commit yet
  for (; i >= 0 && days[i].n > 0; i--) cur++;
  return { total, streak: cur, bestStreak: best, busiest };
}

// Latest public pushes / new repos / PRs, read from the public activity feed (it lists commit messages directly).
const dec = (t) =>
  String(t || '').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&#39;|&apos;/g, "'").replace(/&amp;/g, '&');
const text = (html) => dec(String(html || '').replace(/<[^>]+>/g, ' ')).replace(/\s+/g, ' ').trim();

export function parseAtom(xml, limit = 6) {
  const out = [];
  for (const m of xml.matchAll(/<entry>([\s\S]*?)<\/entry>/g)) {
    const e = m[1];
    const title = text((/<title[^>]*>([\s\S]*?)<\/title>/.exec(e) || [])[1]);
    const link = (/<link[^>]*href="([^"]+)"/.exec(e) || [])[1] || '';
    const at = ((/<published>([^<]+)<\/published>/.exec(e) || [])[1] || '').trim().replace(' UTC', 'Z').replace(' ', 'T');
    const html = dec((/<content[^>]*>([\s\S]*?)<\/content>/.exec(e) || [])[1]);
    const rm = /^https:\/\/github\.com\/([^/]+\/[^/?#]+)/.exec(link);
    if (!rm) continue;
    const repo = rm[1];
    if (/ pushed /.test(title)) {
      const msgs = [...html.matchAll(/<blockquote>([\s\S]*?)<\/blockquote>/g)].map((x) => text(x[1])).filter(Boolean);
      const more = /(\d+)\s+more commit/.exec(text(html));
      const c = /href="(\/[^"/]+\/[^"/]+\/commit\/[0-9a-f]{7,40})"/.exec(html);
      out.push({ k: 'push', repo, n: msgs.length + (more ? +more[1] : 0) || 1, msg: (msgs[0] || '').slice(0, 100), url: c ? 'https://github.com' + c[1] : link, at });
    } else if (/created (a )?repository/.test(title)) {
      out.push({ k: 'create', repo, n: 0, msg: '', url: 'https://github.com/' + repo, at });
    } else if (/ (opened|merged) (a |an )?pull request/.test(title)) {
      out.push({ k: 'pr', repo, n: 0, msg: '', url: link, at });
    }
    if (out.length >= limit) break;
  }
  return out;
}
