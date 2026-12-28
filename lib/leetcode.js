// Turns LeetCode's raw GraphQL answer into the small, clean object the page uses.
// Pure function (no network), so it is easy to test.

const DAY = 864e5;

export function shape(raw, user, now = Date.now()) {
  const u = raw && raw.data && raw.data.matchedUser;
  if (!u) throw new Error('user not found (is the profile public?)');

  const solved = {};
  for (const r of (u.submitStats && u.submitStats.acSubmissionNum) || []) solved[r.difficulty.toLowerCase()] = r.count;
  const total = {};
  for (const r of raw.data.allQuestionsCount || []) total[r.difficulty.toLowerCase()] = r.count;

  // submissionCalendar is a JSON string: { "<unix seconds at UTC midnight>": count }
  let cal = {};
  try { cal = JSON.parse((u.userCalendar && u.userCalendar.submissionCalendar) || '{}'); } catch (_) {}
  const byDay = {};
  for (const [ts, n] of Object.entries(cal)) {
    const d = new Date(Number(ts) * 1000).toISOString().slice(0, 10);
    byDay[d] = (byDay[d] || 0) + Number(n);
  }

  // last 365 days, oldest first, zeros filled in
  const today = new Date(now);
  today.setUTCHours(0, 0, 0, 0);
  const days = [];
  for (let i = 364; i >= 0; i--) {
    const d = new Date(today.getTime() - i * DAY).toISOString().slice(0, 10);
    days.push({ d, n: byDay[d] || 0 });
  }

  let best = 0, run = 0;
  for (const x of days) { run = x.n > 0 ? run + 1 : 0; if (run > best) best = run; }
  let cur = 0, i = days.length - 1;
  if (days[i].n === 0) i--; // today may not be solved yet; the streak is still alive until midnight
  for (; i >= 0 && days[i].n > 0; i--) cur++;

  const c = raw.data.userContestRanking;
  // contest rating after each attended contest (oldest first); optional, the chart hides itself if LeetCode sends none
  const hist = (raw.data.userContestRankingHistory || [])
    .filter((h) => h && h.attended && h.contest)
    .map((h) => ({ r: Math.round(h.rating), t: Number(h.contest.startTime) * 1000, n: h.contest.title }))
    .filter((h) => h.r > 0 && h.t > 0)
    .sort((a, b) => a.t - b.t);
  return {
    user,
    solved: { all: solved.all || 0, easy: solved.easy || 0, medium: solved.medium || 0, hard: solved.hard || 0 },
    total: { all: total.all || 0, easy: total.easy || 0, medium: total.medium || 0, hard: total.hard || 0 },
    ranking: (u.profile && u.profile.ranking) || null,
    contest: c ? { rating: Math.round(c.rating), attended: c.attendedContestsCount, top: c.topPercentage } : null,
    contestHistory: hist,
    activeDays: days.filter((x) => x.n > 0).length,
    submissions: days.reduce((a, x) => a + x.n, 0),
    streak: cur,
    bestStreak: best,
    days,
    at: new Date(now).toISOString(),
  };
}

export const QUERY = `
query userProfile($username: String!) {
  matchedUser(username: $username) {
    profile { ranking }
    submitStats: submitStatsGlobal { acSubmissionNum { difficulty count } }
    userCalendar { submissionCalendar }
  }
  userContestRanking(username: $username) { rating attendedContestsCount topPercentage }
  userContestRankingHistory(username: $username) { attended rating contest { title startTime } }
  allQuestionsCount { difficulty count }
}`;
