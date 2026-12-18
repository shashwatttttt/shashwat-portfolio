import Hero from '../components/Hero';
import About from '../components/About';
import Work from '../components/Work';
import LeetCode from '../components/LeetCode';
import GitHub from '../components/GitHub';
import Memories from '../components/Memories';
import Notes from '../components/Notes';
import Contact from '../components/Contact';

export default function Home() {
  return (
    <>
      <Hero />
      <About />
      <Work n={2} />
      <LeetCode n={3} />
      <GitHub n={4} />
      <Memories n={5} />
      <Notes n={6} />
      <Contact n={7} />
    </>
  );
}
