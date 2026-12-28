import Link from 'next/link';
import { ARTICLES } from '../data/articles';
import WriteCard from './WriteCard';
import Lights from './Lights';
import './articles.css';

export default function Writeups() {
  return (
    <>
      <div className="wl-hang">
        <Lights />
        <div className="wl-row">
          {ARTICLES.slice(0, 3).map((a) => <WriteCard key={a.slug} a={a} />)}
        </div>
      </div>
      <p className="wl-all"><Link className="mono" href="/writeups">all {ARTICLES.length} writeups →</Link></p>
    </>
  );
}
