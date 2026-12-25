// The Experiments list. Add one entry per experiment, newest at the TOP.
//
// Three ways to add one:
//   1. Hosted elsewhere:   { slug: 'my-thing', title: 'My Thing', desc: 'what it does', tag: 'physics', href: 'https://my-thing.vercel.app', date: '2026-12-21' }
//   2. A page inside this site (no code needed): drop a folder  public/lab/my-thing/  that has an  index.html
//      (plus any js/css/images next to it), then add:  { slug: 'my-thing', title: '…', desc: '…', tag: '…', page: true, date: '…' }
//      It opens at /lab/my-thing in a frame with a back link.
//   3. Opens something already on this site:  action: 'memories'  (used by Memory Box below)
//
// Thumbnail: put public/experiments/<slug>.webp (about 372 x 240). Without one, a drawn letter shows.
export const EXPERIMENTS = [
  {
    slug: 'commit-rider',
    title: 'Commit Rider',
    desc: 'Your GitHub year turned into a motorbike track. More commits, bigger ramps.',
    tag: 'game',
    page: true,
    date: '2026-12-25',
  },
  {
    slug: 'prompt-injection',
    title: 'Prompt Injection Lab',
    desc: 'Talk VaultBot into giving up its passphrase. Five levels, each with a stronger defence.',
    tag: 'AI security',
    page: true,
    date: '2026-12-23',
  },
  {
    slug: 'type-play',
    title: 'Type Play',
    desc: 'My name as physics toys. Push, drag and throw the letters; each one hides a sticker. Four modes, with sound.',
    tag: 'physics',
    page: true,
    date: '2026-12-22',
  },
  {
    slug: 'memory-box',
    title: 'Memory Box',
    desc: 'Photos and songs hanging on strings. Drag one to the middle.',
    tag: 'interactive',
    action: 'memories',
    date: '2026-12-20',
  },
];
