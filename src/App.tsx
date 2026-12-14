import { TimeProvider, useTime } from './context/TimeContext';
import { skyAt } from './lib/time';
import Nav from './components/Nav';
import Hero from './components/Hero';
import TimeDock from './components/TimeDock';
import HumanLife from './components/HumanLife';
import Goals from './components/Goals';
import BeautyFame from './components/BeautyFame';
import Perspective from './components/Perspective';
import Habits from './components/Habits';
import Planets from './components/Planets';
import WorldNow from './components/WorldNow';
import LifeInWeeks from './components/LifeInWeeks';
import CosmicCalendar from './components/CosmicCalendar';
import FutureLetter from './components/FutureLetter';
import Ending from './components/Ending';
import Sources from './components/Sources';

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
        <BeautyFame />
        <Perspective />
        <Goals />
        <Habits />
        <Planets />
        <WorldNow />
        <LifeInWeeks />
        <CosmicCalendar />
        <FutureLetter />
        <Ending />
      </main>
      <Sources />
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
