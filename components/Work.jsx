import './work.css';
import Projects from './Projects';
import Experience from './Experience';
import Writeups from './Writeups';
import Wins from './Wins';

export default function Work({ n = 2 }) {
  return (
    <section className="wrap sec" id="work">
      <div className="sec-head">
        <span className="mono num">{String(n).padStart(2, '0')}</span>
        <h2 className="head">Work</h2>
        <span className="mono aside">projects · experience · writeups · wins</span>
      </div>

      <h3 className="sub-h head" id="projects">Things I’ve built</h3>
      <Projects />

      <h3 className="sub-h head" id="experience">Where I’ve worked</h3>
      <Experience />

      <h3 className="sub-h head" id="writeups">Notes &amp; writeups</h3>
      <Writeups />

      <h3 className="sub-h head" id="wins">Wins &amp; recognition</h3>
      <Wins />
    </section>
  );
}
