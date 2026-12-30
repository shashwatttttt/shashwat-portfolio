// The /shelf page: real books, with real covers.
//   status:   'reading', 'next' (up next) or 'done' (finished)
//   isbn:     used to fetch the cover from Open Library. Run  node scripts/save-shelf-covers.mjs  once to save the covers on your site.
//   Cover:    public/shelf/<slug>.jpg (or .webp) is used first; then Open Library; then a drawn cover.
// Move books between groups by changing `status`, and delete any book you do not want to show.
const gr = (t) => `https://www.goodreads.com/search?q=${encodeURIComponent(t)}`;
const az = (t) => `https://www.amazon.in/s?k=${encodeURIComponent(t)}`;
const book = (slug, status, title, by, isbn, tags) => ({ slug, status, title, by, isbn, tags, goodreads: gr(title), amazon: az(title) });

export const SHELF = [
  book('web-application-hackers-handbook', 'reading', 'The Web Application Hacker’s Handbook', 'Dafydd Stuttard & Marcus Pinto', '9781118026472', ['Web security', 'Pentesting', 'Methodology']),
  book('hacking-the-art-of-exploitation', 'reading', 'Hacking: The Art of Exploitation', 'Jon Erickson', '9781593271442', ['Systems', 'Exploitation', 'C & assembly']),
  book('the-tangled-web', 'next', 'The Tangled Web', 'Michal Zalewski', '9781593273880', ['Browser security', 'Web']),
  book('black-hat-python', 'next', 'Black Hat Python', 'Justin Seitz & Tim Arnold', '9781718501126', ['Python', 'Offensive security']),
  book('threat-modeling', 'next', 'Threat Modeling: Designing for Security', 'Adam Shostack', '9781118809990', ['Threat modeling', 'Design']),
  book('designing-data-intensive-applications', 'next', 'Designing Data-Intensive Applications', 'Martin Kleppmann', '9781449373320', ['Systems design', 'Databases', 'Scalability']),
  book('the-pragmatic-programmer', 'done', 'The Pragmatic Programmer', 'David Thomas & Andrew Hunt', '9780135957059', ['Craft', 'Habits']),
];
