// Run once from the project folder:  node scripts/save-shelf-covers.mjs
// Saves each book's real cover (from Open Library) into public/shelf/<slug>.jpg so the shelf never depends on another site.
import { readFile, writeFile, mkdir } from 'node:fs/promises';
import { existsSync } from 'node:fs';
const text = await readFile('data/shelf.js', 'utf8');
const books = [...text.matchAll(/book\('([^']+)',\s*'[^']+',\s*'(?:[^'\\]|\\.)*',\s*'(?:[^'\\]|\\.)*',\s*'(\d{10,13})'/g)].map((m) => ({ slug: m[1], isbn: m[2] }));
await mkdir('public/shelf', { recursive: true });
let ok = 0;
for (const { slug, isbn } of books) {
  const out = `public/shelf/${slug}.jpg`;
  if (existsSync(out)) { console.log('have', slug); ok++; continue; }
  try {
    const r = await fetch(`https://covers.openlibrary.org/b/isbn/${isbn}-L.jpg?default=false`, { redirect: 'follow' });
    const buf = Buffer.from(await r.arrayBuffer());
    if (!r.ok || buf.length < 4000) throw new Error('no cover');
    await writeFile(out, buf); ok++; console.log('saved', slug);
  } catch (e) { console.log('missing', slug, '(the site will draw a cover for it)'); }
}
console.log(`\n${ok}/${books.length} covers on disk.`);
