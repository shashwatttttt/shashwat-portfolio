import Hero from '../components/Hero';
import About from '../components/About';
import Work from '../components/Work';
import Experiments from '../components/Experiments';
import Quotes from '../components/Quotes';
import Stickers from '../components/Stickers';
import TechStack from '../components/TechStack';
import LeetCode from '../components/LeetCode';
import GitHub from '../components/GitHub';
import Notes from '../components/Notes';
import Contact from '../components/Contact';

export default function Home() {
  return (
    <>
      <div className="hero-stage">
        <Hero />
        <Stickers />
      </div>
      <About />
      <Work n={2} />
      <TechStack n={3} />
      <Experiments n={4} />
      <LeetCode n={5} />
      <GitHub n={6} />
      <Quotes n={7} />
      <Notes n={8} />
      <Contact n={9} />
    </>
  );
}
