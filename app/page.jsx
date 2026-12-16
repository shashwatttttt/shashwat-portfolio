import Hero from '../components/Hero';
import About from '../components/About';
import Work from '../components/Work';
import LeetCode from '../components/LeetCode';
import GitHub from '../components/GitHub';
import Contact from '../components/Contact';
import Section from '../components/Section';

// Placeholder sections. Each one gets built in the step noted.
const NEXT = [['memories', 'Memories', 'Step 6', 5]];

export default function Home() {
  return (
    <>
      <Hero />
      <About />
      <Work n={2} />
      <LeetCode n={3} />
      <GitHub n={4} />
      {NEXT.map(([id, title, step, n]) => (
        <Section key={id} id={id} n={n} title={title}>
          <p className="mono soon">coming in {step}</p>
        </Section>
      ))}
      <Contact n={6} />
    </>
  );
}
