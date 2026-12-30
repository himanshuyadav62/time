import { useEffect, useMemo, useState } from 'react';
import { SectionHead, Reveal } from './shared';
import { useTime } from '../context/TimeContext';
import { parseLocalDate, weeksLived, WEEKS_PER_YEAR, fmt } from '../lib/time';

function formatBillions(sec: number): string {
  if (sec >= 1e9) return `${(sec / 1e9).toFixed(2)} billion`;
  return `${Math.round(sec / 1e6).toLocaleString('en-GB')} million`;
}

export default function LifeInWeeks() {
  const { birth, setBirth, setExampleBirth } = useTime();
  const [target, setTarget] = useState(() => Number(localStorage.getItem('tt-target')) || 80);
  const [nowMs] = useState(() => Date.now());
  const todayMax = useMemo(() => new Date(nowMs).toISOString().slice(0, 10), [nowMs]);

  useEffect(() => { localStorage.setItem('tt-target', String(target)); }, [target]);

  const birthDate = parseLocalDate(birth);
  const lived = birthDate ? weeksLived(birthDate, new Date(nowMs)) : 0;
  const total = Math.round(target * WEEKS_PER_YEAR);
  const left = Math.max(0, total - lived);
  const pct = total ? Math.min(100, (lived / total) * 100) : 0;
  const seconds = birthDate ? Math.max(0, Math.floor((nowMs - birthDate.getTime()) / 1000)) : 0;

  const cells = useMemo(() => Array.from({ length: total }, (_, i) => i), [total]);

  return (
    <section id="weeks">
      <div className="wrap">
        <SectionHead
          kicker="Extra · Life in weeks"
          title={<>Your whole life,<br /><em>one square per week</em></>}
          lede="An 80-year life is roughly 4,174 weeks. Seeing them all on one screen makes time feel real — and precious. Everything stays privately in your browser."
          hint="Enter your birth date or tap “Try example”"
        />
        <Reveal>
          <div className="card" style={{ marginTop: 26 }}>
            <div className="grid2" style={{ alignItems: 'end' }}>
              <div>
                <label className="field" htmlFor="weeks-birth">Your birth date</label>
                <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
                  <input id="weeks-birth" type="date" value={birth} max={todayMax} onChange={(e) => setBirth(e.target.value)} style={{ flex: '1 1 180px' }} />
                  {!birthDate && (
                    <button type="button" className="btn" onClick={() => setExampleBirth(25)}>Try age 25</button>
                  )}
                </div>
              </div>
              <div>
                <label className="field" htmlFor="weeks-target">Lifespan to imagine: {target} years</label>
                <input id="weeks-target" className="plain" type="range" min={60} max={100} value={target} onChange={(e) => setTarget(Number(e.target.value))} />
              </div>
            </div>

            {!birthDate ? (
              <p style={{ marginTop: 18 }}>Pick a birth date above (or tap <b>Try age 25</b>) to see your weeks light up.</p>
            ) : (
              <>
                <div className="grid4" style={{ marginTop: 20 }}>
                  <div><p className="stat-num">{fmt(lived, 0)}</p><p className="small">weeks lived</p></div>
                  <div><p className="stat-num">{fmt(left, 0)}</p><p className="small">weeks ahead to {target}</p></div>
                  <div><p className="stat-num">{fmt(pct, 1)}%</p><p className="small">completed</p></div>
                  <div><p className="stat-num" style={{ fontSize: 'clamp(1.35rem,2.6vw,1.85rem)' }}>{formatBillions(seconds)}</p><p className="small">seconds lived</p></div>
                </div>
                <div className="weeks-legend" aria-hidden="true">
                  <span><i className="week-cell lived" style={{ display: 'inline-block' }} /> Weeks lived</span>
                  <span><i className="week-cell now" style={{ display: 'inline-block' }} /> This week</span>
                  <span><i className="week-cell" style={{ display: 'inline-block' }} /> Weeks ahead</span>
                </div>
                <div className="weeks-grid" role="img" aria-label={`${fmt(lived, 0)} of ${fmt(total, 0)} weeks lived`}>
                  {cells.map((i) => (
                    <span key={i} className={`week-cell${i < lived ? ' lived' : ''}${i === lived ? ' now' : ''}`} />
                  ))}
                </div>
                <p className="small" style={{ marginTop: 12 }}>
                  For context: WHO global average life expectancy is 73.3 years (2023) — a population average, not a personal prediction.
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
  const [parentAge, setParentAge] = useState(() => Number(localStorage.getItem('tt-parent-age')) || 65);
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
        <p className="tag">Extra · Time left with parents</p>
        <h3 style={{ marginTop: 6 }}>How many visits are really left?</h3>
        <p>Seeing parents “once a month” sounds like plenty — until you count the actual number of visits left.</p>
        <div className="grid4" style={{ marginTop: 16 }}>
          <div>
            <label className="field" htmlFor="p-age">Parent's age: {parentAge}</label>
            <input id="p-age" className="plain" type="range" min={45} max={100} value={parentAge} onChange={(e) => setParentAge(Number(e.target.value))} />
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
          <p style={{ marginTop: 14 }}>With those sliders the window is 0 years — a gentle reminder that a call today still matters.</p>
        ) : (
          <div className="grid3" style={{ marginTop: 18 }}>
            <div><p className="stat-num">{fmt(totalVisits, 0)}</p><p className="small">visits together</p></div>
            <div><p className="stat-num">{fmt(totalHours, 0)}</p><p className="small">hours together</p></div>
            <div><p className="stat-num">{fmt(daysEquiv, 0)}</p><p className="small">full days' worth of time</p></div>
          </div>
        )}
      </div>
    </Reveal>
  );
}
