import { TimeProvider, useTime } from './context/TimeContext';
import { skyAt } from './lib/time';
import Nav from './components/Nav';
import Hero from './components/Hero';
import TimeDock from './components/TimeDock';
import HumanLife from './components/HumanLife';
import BeautyFame from './components/BeautyFame';
import CulturalLenses from './components/CulturalLenses';
import Perspective from './components/Perspective';
import Conditioning from './components/Conditioning';
import Goals from './components/Goals';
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
    <div
      className="skywash"
      aria-hidden="true"
      style={{ background: `radial-gradient(ellipse 85% 45% at ${sky.sunX}% 10%, ${sky.glow}, transparent 60%)` }}
    />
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
        <HumanLife />
        <BeautyFame />
        <CulturalLenses />
        <Perspective />
        <Conditioning />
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
