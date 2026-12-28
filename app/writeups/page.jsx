import Link from 'next/link';
import { ARTICLES } from '../../data/articles';
import WriteCard from '../../components/WriteCard';
import Lights from '../../components/Lights';
import '../../components/articles.css';

export const metadata = { title: 'Writeups · Shashwat Tiwari', description: 'Articles on security, hacking tools and secure development.' };

export default function WriteupsPage() {
  return (
    <section className="wrap sec ar-wrap ar-wide">
      <Link className="mono ar-back" href="/#writeups">← back home</Link>
      <h1 className="head ar-h1">Writeups</h1>
      <p className="ar-sub">Notes on security, hacking tools and secure development. First published on Medium.</p>
      <div className="wl-hang">
        <Lights n={34} />
        <div className="wl-row wl-all-row">
          {ARTICLES.map((a) => <WriteCard key={a.slug} a={a} />)}
        </div>
      </div>
    </section>
  );
}
