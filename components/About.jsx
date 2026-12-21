import './about.css';
import HireMe from './HireMe';
import AboutBoard from './AboutBoard';
import { ME } from '../data/content';

const CERTS = ['CompTIA PenTest+', 'TCM Security PSE', 'TryHackMe Jr Penetration Tester'];
const MARKS = ['AI and LLM security', 'penetration testing', 'CTFs', 'prompt injection'];

// wrap key phrases in a highlighter mark
function marked(text) {
  const re = new RegExp(`(${MARKS.join('|')})`, 'gi');
  return text.split(re).map((part, i) =>
    MARKS.some((m) => m.toLowerCase() === part.toLowerCase()) ? <mark key={i}>{part}</mark> : part,
  );
}

export default function About() {
  return (
    <section className="wrap sec" id="about">
      <div className="sec-head">
        <span className="mono num">01</span>
        <h2 className="head">About</h2>
        <span className="mono aside">drag the sign · click to switch it</span>
      </div>
      <div className="about-grid">
        <div className="about-main">
          <p className="about-lead head">
            I build the product, then I try to break it, then I fix what I found.
          </p>
          <ul className="about-list">
            {ME.bio.slice(1).map((b) => (
              <li key={b}>{marked(b)}</li>
            ))}
          </ul>
          <div className="facts">
            <div className="fact"><span className="mono k">based in</span><b>{ME.location}</b></div>
            <div className="fact"><span className="mono k">studying</span><b>{ME.school}</b></div>
            <div className="fact wide">
              <span className="mono k">certified</span>
              <div className="certs">{CERTS.map((c) => <span key={c} className="chip">{c}</span>)}</div>
            </div>
          </div>
        </div>
        <HireMe />
        <AboutBoard />
      </div>
    </section>
  );
}
