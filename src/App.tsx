import { TimeProvider, useTime } from './context/TimeContext';
import { skyAt } from './lib/time';
import Nav from './components/Nav';
import Hero from './components/Hero';
import TimeDock from './components/TimeDock';
import HumanLife from './components/HumanLife';
import Goals from './components/Goals';

function SkyWash() {
  const { t } = useTime();
  const sky = skyAt(t);
  return (
    <div className="skywash" aria-hidden="true"
      style={{ background: `radial-gradient(ellipse 90% 55% at ${sky.sunX}% 18%, ${sky.glow}, transparent 60%), linear-gradient(180deg, ${sky.top}26, transparent 42%)` }} />
  );
}

function Shell() {
  return (
    <>
      <a className="skip" href="#life">Skip to content</a>
      <SkyWash />
      <Nav />
      <main>
        <Hero />
        {/* sections are mounted here as they are built, one per commit */}
        <HumanLife />
        <section id="beauty"><div className="wrap"><h2>Beauty &amp; fame</h2></div></section>
        <section id="perspective"><div className="wrap"><h2>Perspective</h2></div></section>
        <Goals />
        <section id="habits"><div className="wrap"><h2>Habits</h2></div></section>
        <section id="planets"><div className="wrap"><h2>Planets</h2></div></section>
        <section id="world"><div className="wrap"><h2>The world, then &amp; now</h2></div></section>
        <section id="weeks"><div className="wrap"><h2>Life in weeks</h2></div></section>
        <section id="cosmic"><div className="wrap"><h2>Cosmic calendar</h2></div></section>
        <section id="sources"><div className="wrap"><h2>Sources &amp; credits</h2></div></section>
      </main>
      <TimeDock />
    </>
  );
}

export default function App() {
  return (
    <TimeProvider>
      <Shell />
    </TimeProvider>
  );
}
