// The /shelf page. These are SAMPLES: replace them with what you are actually reading.
//   status:   'reading' (shows a progress bar), 'next' (up next) or 'done' (finished)
//   progress: 0 to 100, only used when status is 'reading'
//   Cover:    put public/shelf/<slug>.webp (portrait, ~300px wide). Without one, a drawn cover shows.
//   goodreads / amazon: optional links. Leave one out to hide that button.
const gr = (t) => `https://www.goodreads.com/search?q=${encodeURIComponent(t)}`;
const az = (t) => `https://www.amazon.in/s?k=${encodeURIComponent(t)}`;

export const SHELF = [
  {
    slug: 'web-application-hackers-handbook', status: 'reading', progress: 42,
    title: 'The Web Application Hacker’s Handbook', by: 'Dafydd Stuttard & Marcus Pinto',
    tags: ['Web security', 'Pentesting', 'Methodology'],
    goodreads: gr('The Web Application Hacker\'s Handbook'), amazon: az('The Web Application Hacker\'s Handbook'),
  },
  {
    slug: 'hacking-the-art-of-exploitation', status: 'reading', progress: 18,
    title: 'Hacking: The Art of Exploitation', by: 'Jon Erickson',
    tags: ['Systems', 'Exploitation', 'C & assembly'],
    goodreads: gr('Hacking The Art of Exploitation'), amazon: az('Hacking The Art of Exploitation'),
  },
  {
    slug: 'designing-data-intensive-applications', status: 'next',
    title: 'Designing Data-Intensive Applications', by: 'Martin Kleppmann',
    tags: ['Systems design', 'Databases', 'Scalability'],
    goodreads: gr('Designing Data-Intensive Applications'), amazon: az('Designing Data-Intensive Applications'),
  },
  {
    slug: 'the-pragmatic-programmer', status: 'done',
    title: 'The Pragmatic Programmer', by: 'David Thomas & Andrew Hunt',
    tags: ['Craft', 'Habits'],
    goodreads: gr('The Pragmatic Programmer'), amazon: az('The Pragmatic Programmer'),
  },
];
