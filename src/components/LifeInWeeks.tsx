import { useEffect, useMemo, useState } from 'react';
import { SectionHead, Reveal } from './shared';
import { parseLocalDate, weeksLived, WEEKS_PER_YEAR, fmt } from '../lib/time';

export default function LifeInWeeks() {
  const [birth, setBirth] = useState(() => localStorage.getItem('tt-birthdate') ?? '');
  const [target, setTarget] = useState(() => Number(localStorage.getItem('tt-target')) || 80);

  useEffect(() => { if (birth) localStorage.setItem('tt-birthdate', birth); }, [birth]);
  useEffect(() => { localStorage.setItem('tt-target', String(target)); }, [target]);

  const birthDate = parseLocalDate(birth);
  const lived = birthDate ? weeksLived(birthDate) : 0;
  const total = Math.round(target * WEEKS_PER_YEAR);
  const left = Math.max(0, total - lived);
  const pct = total ? Math.min(100, (lived / total) * 100) : 0;
  const seconds = birthDate ? Math.floor((Date.now() - birthDate.getTime()) / 1000) : 0;
  const whoWeeks = Math.round(73.3 * WEEKS_PER_YEAR);

  const cells = useMemo(() => Array.from({ length: total }, (_, i) => i), [total]);

  return (
    <section id="weeks">
      <div className="wrap">
        <SectionHead kicker="Extra · Life in weeks" title={<>Your life,<br /><em>one square per week</em></>}
          lede="Each cell is a week. Filled cells are behind you; the outline is this week; the rest is unwritten. Nothing leaves your browser — the date is stored only on this device." />
        <Reveal>
          <div className="card" style={{ marginTop: 28 }}>
            <div className="grid2" style={{ alignItems: 'end' }}>
              <div>
                <label className="field" htmlFor="weeks-birth">Your birth date</label>
                <input id="weeks-birth" type="date" value={birth} max={new Date().toISOString().slice(0, 10)} onChange={(e) => setBirth(e.target.value)} />
              </div>
              <div>
                <label className="field" htmlFor="weeks-target">Imagine living to {target} years old</label>
                <input id="weeks-target" className="plain" type="range" min={60} max={100} value={target} onChange={(e) => setTarget(Number(e.target.value))} />
              </div>
            </div>

            {!birthDate ? (
              <p style={{ marginTop: 18 }}>Enter your birth date to fill the grid. (The planetary-age calculator above uses the same date.)</p>
            ) : (
              <>
                <div className="grid4" style={{ marginTop: 22 }}>
                  <div><p className="stat-num">{fmt(lived, 0)}</p><p className="small">weeks lived</p></div>
                  <div><p className="stat-num">{fmt(left, 0)}</p><p className="small">weeks to age {target}</p></div>
                  <div><p className="stat-num">{fmt(pct, 1)}%</p><p className="small">of the way to {target}</p></div>
                  <div><p className="stat-num" style={{ fontSize: 'clamp(1.4rem,3vw,2rem)' }}>{(seconds / 1e9).toFixed(2)}e9</p><p className="small">seconds lived (you hit 1 billion at about age 31.7)</p></div>
                </div>
                <div className="weeks-grid" role="img" aria-label={`${fmt(lived, 0)} of ${fmt(total, 0)} weeks lived`}>
                  {cells.map((i) => (
                    <span key={i} className={`week-cell${i < lived ? ' lived' : ''}${i === lived ? ' now' : ''}`} />
                  ))}
                </div>
                <p className="small" style={{ marginTop: 14 }}>
                  A life to {target} is about {fmt(total, 0)} weeks. For scale: WHO's global average life expectancy was 73.3 years in 2023 (≈{fmt(whoWeeks, 0)} weeks) — a population average, not a prediction for any one person. Treat the grid as a mirror, not a deadline.
                </p>
              </>
            )}
          </div>
        </Reveal>

        <ParentsTime />
      </div>
    </section>
  );
}

function ParentsTime() {
  const [parentAge, setParentAge] = useState(() => Number(localStorage.getItem('tt-parent-age')) || 70);
  const [horizon, setHorizon] = useState(() => Number(localStorage.getItem('tt-parent-horizon')) || 85);
  const [visits, setVisits] = useState(() => Number(localStorage.getItem('tt-visits')) || 12);
  const [hours, setHours] = useState(() => Number(localStorage.getItem('tt-hours')) || 8);

  useEffect(() => {
    localStorage.setItem('tt-parent-age', String(parentAge));
    localStorage.setItem('tt-parent-horizon', String(horizon));
    localStorage.setItem('tt-visits', String(visits));
    localStorage.setItem('tt-hours', String(hours));
  }, [parentAge, horizon, visits, hours]);

  const yearsLeft = Math.max(0, horizon - parentAge);
  const totalVisits = yearsLeft * visits;
  const totalHours = totalVisits * hours;
  const daysEquiv = totalHours / 24;

  return (
    <Reveal>
      <div className="card" style={{ marginTop: 22 }} id="parents">
        <p className="tag">Extra · Time with parents</p>
        <h3 style={{ marginTop: 8 }}>Visits left, counted gently</h3>
        <p>
          If visits feel “plenty”, this small model translates them into hours — sometimes the number reframes a calendar.
          Assumptions are yours to set (they are not predictions; health and family circumstances vary widely).
        </p>
        <div className="grid4" style={{ marginTop: 18 }}>
          <div>
            <label className="field" htmlFor="p-age">Parent's age: {parentAge}</label>
            <input id="p-age" className="plain" type="range" min={50} max={100} value={parentAge} onChange={(e) => setParentAge(Number(e.target.value))} />
          </div>
          <div>
            <label className="field" htmlFor="p-hor">Imagine to age: {horizon}</label>
            <input id="p-hor" className="plain" type="range" min={65} max={100} value={horizon} onChange={(e) => setHorizon(Number(e.target.value))} />
          </div>
          <div>
            <label className="field" htmlFor="p-vis">Visits per year: {visits}</label>
            <input id="p-vis" className="plain" type="range" min={0} max={52} value={visits} onChange={(e) => setVisits(Number(e.target.value))} />
          </div>
          <div>
            <label className="field" htmlFor="p-hrs">Hours per visit: {hours}</label>
            <input id="p-hrs" className="plain" type="range" min={1} max={72} value={hours} onChange={(e) => setHours(Number(e.target.value))} />
          </div>
        </div>
        {yearsLeft === 0 ? (
          <p style={{ marginTop: 14 }}>With those settings the model window has closed — but visits are counted in love, not only in years remaining here. A call today still counts.</p>
        ) : (
          <div className="grid3" style={{ marginTop: 18 }}>
            <div><p className="stat-num">{fmt(totalVisits, 0)}</p><p className="small">visits left (at {visits}/year for {yearsLeft} years)</p></div>
            <div><p className="stat-num">{fmt(totalHours, 0)}</p><p className="small">hours together, if each visit lasts {hours}h</p></div>
            <div><p className="stat-num">{fmt(daysEquiv, 0)}</p><p className="small">full days' worth of time</p></div>
          </div>
        )}
        <p className="small" style={{ marginTop: 12 }}>
          Try doubling visits and watch the hours. Then close the tab and make the call — models are for nudging, not for worrying.
        </p>
      </div>
    </Reveal>
  );
}
