import { ME, PROJECTS, EXPERIENCE, WRITEUPS } from './content';
import { EXPERIMENTS } from './experiments';

// Everything the ⌘K search can find. kind: section | project | work | writeup | experiment | link | action
// go: '#id' scrolls to a section, 'https://…' opens a link, 'action:memories' opens the Memory Box.
export function buildIndex() {
  const out = [
    { kind: 'section', title: 'About', sub: 'who I am', go: '#about', kw: 'bio story certified' },
    { kind: 'section', title: 'Work', sub: 'projects, experience, writeups', go: '#work', kw: 'portfolio' },
    { kind: 'section', title: 'Tech stack', sub: 'tools I use', go: '#stack', kw: 'skills languages' },
    { kind: 'section', title: 'Experiments', sub: 'things I build day by day', go: '#lab', kw: 'lab' },
    { kind: 'section', title: 'LeetCode', sub: 'problem-solving log', go: '#leetcode', kw: 'code solved' },
    { kind: 'section', title: 'GitHub', sub: 'live activity', go: '#github', kw: 'commits contributions' },
    { kind: 'section', title: 'Quotes', sub: 'lines I keep', go: '#words', kw: 'words' },
    { kind: 'section', title: 'Leave a note', sub: 'private message', go: '#notes', kw: 'message guestbook' },
    { kind: 'section', title: 'Contact', sub: 'get in touch', go: '#contact', kw: 'hire email reach' },
    { kind: 'action', title: 'Open the Memory Box', sub: 'photos and songs on strings', go: 'action:memories', kw: 'memories photos music' },
  ];
  PROJECTS.forEach((p) => out.push({ kind: 'project', title: p.title, sub: p.stack.join(' · '), go: '#work', kw: p.text + ' ' + p.tags.join(' ') }));
  EXPERIENCE.forEach((e) => out.push({ kind: 'work', title: e.role, sub: e.org, go: '#work', kw: e.org + ' ' + e.points.join(' ') }));
  WRITEUPS.forEach((w) => out.push({ kind: 'writeup', title: w.title, sub: 'writeup', go: w.url || '#work', kw: w.text }));
  EXPERIMENTS.forEach((x) => out.push({ kind: 'experiment', title: x.title, sub: x.desc, go: x.action ? 'action:' + x.action : x.href || (x.page ? '/lab/' + x.slug : '#lab'), kw: x.tag || '' }));
  const l = ME.links;
  if (l.github) out.push({ kind: 'link', title: 'GitHub profile', sub: '↗ ' + ME.github, go: l.github, kw: 'code repos' });
  if (l.leetcode) out.push({ kind: 'link', title: 'LeetCode profile', sub: '↗ ' + ME.leetcode, go: l.leetcode, kw: '' });
  if (l.linkedin) out.push({ kind: 'link', title: 'LinkedIn', sub: '↗', go: l.linkedin, kw: '' });
  if (l.email) out.push({ kind: 'link', title: 'Email me', sub: l.email, go: 'mailto:' + l.email, kw: 'contact hire' });
  if (l.resume) out.push({ kind: 'link', title: 'Résumé', sub: 'PDF', go: l.resume, kw: 'cv' });
  return out;
}

export function search(items, q) {
  const s = q.trim().toLowerCase();
  if (!s) return items.slice(0, 8);
  const words = s.split(/\s+/);
  return items
    .map((it) => {
      const t = it.title.toLowerCase(), sub = (it.sub || '').toLowerCase(), kw = (it.kw || '').toLowerCase();
      let score = 0;
      for (const w of words) {
        if (t.startsWith(w)) score += 6; else if (t.includes(w)) score += 4;
        else if (sub.includes(w)) score += 2; else if (kw.includes(w)) score += 1; else return null; // every word must match somewhere
      }
      return { it, score };
    })
    .filter(Boolean)
    .sort((a, b) => b.score - a.score)
    .slice(0, 8)
    .map((x) => x.it);
}
