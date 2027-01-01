import { TimeProvider } from './context/TimeContext';
import Nav from './components/Nav';
import Hero from './components/Hero';
import TimeDock from './components/TimeDock';
import HumanLife from './components/HumanLife';
import BeautyFame from './components/BeautyFame';
import SubjectiveTime from './components/SubjectiveTime';
import Perspective from './components/Perspective';
import CulturalLenses from './components/CulturalLenses';
import Conditioning from './components/Conditioning';
import ClockVsMind from './components/ClockVsMind';
import PostponedLife from './components/PostponedLife';
import WorldNow from './components/WorldNow';
import Planets from './components/Planets';
import CosmicCalendar from './components/CosmicCalendar';
import PottersWheel from './components/PottersWheel';
import LifeInWeeks from './components/LifeInWeeks';
import Goals from './components/Goals';
import Habits from './components/Habits';
import WitnessMode from './components/WitnessMode';
import FutureLetter from './components/FutureLetter';
import Ending from './components/Ending';
import Sources from './components/Sources';

function Shell() {
  return (
    <>
      <a className="skip" href="#life">Skip to exhibition</a>
      <Nav />
      <main>
        <Hero />
        {/* Act I · The Human Span */}
        <HumanLife />
        <BeautyFame />
        <SubjectiveTime />
        <Perspective />
        {/* Act II · Scripts & Mind */}
        <CulturalLenses />
        <Conditioning />
        <ClockVsMind />
        <PostponedLife />
        {/* Act III · Zooming Out */}
        <WorldNow />
        <Planets />
        <CosmicCalendar />
        <PottersWheel />
        {/* Act IV · Returning to Today */}
        <LifeInWeeks />
        <Goals />
        <Habits />
        <WitnessMode />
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
