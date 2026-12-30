import { useEffect, useMemo, useState } from 'react';
import { SectionHead, Reveal } from './shared';
import { useTime } from '../context/TimeContext';
import { parseLocalDate, exactAgeYears, weeksLived, fmt } from '../lib/time';

const WEEKS_PER_ROW = 52;

function formatPlainSeconds(sec: number): string {
  if (sec >= 1e9) return `${(sec / 1e9).toFixed(2)} billion`;
  return `${Math.round(sec / 1e6).toLocaleString('en-GB')} million`;
}

function readSavedInt(key: string, fallback: number, min: number, max: number): number {
  const raw = localStorage.getItem(key);
  if (raw === null || raw === '') return fallback;
  const n = Number(raw);
  return Number.isFinite(n) && n >= min && n <= max ? n : fallback;
}

export default function LifeInWeeks() {
  const { birth, setBirth, setExampleBirth } = useTime();
  const [target, setTarget] = useState(() => readSavedInt('tt-target', 90, 60, 100));
  const [nowMs] = useState(() => Date.now());
  const todayMax = useMemo(() => new Date(nowMs).toISOString().slice(0, 10), [nowMs]);

  useEffect(() => {
    localStorage.setItem('tt-target', String(target));
  }, [target]);

  const birthDate = parseLocalDate(birth);
  const nowDate = useMemo(() => new Date(nowMs), [nowMs]);
  const livedCalendarWeeks = birthDate ? weeksLived(birthDate, nowDate) : 0;
  // Align the 52-column poster cell to exact fractional years so birthdays stay synced to row starts
  const livedGridIdx = birthDate ? Math.floor(exactAgeYears(birth, nowDate) * WEEKS_PER_ROW) : 0;
  const total = target * WEEKS_PER_ROW;
  const left = Math.max(0, total - livedGridIdx);
  const pct = total ? Math.min(100, (livedGridIdx / total) * 100) : 0;
  const seconds = birthDate ? Math.max(0, Math.floor((nowMs - birthDate.getTime()) / 1000)) : 0;

  const yearRows = useMemo(() => Array.from({ length: target }, (_, yr) => yr), [target]);
  const weekCols = useMemo(() => Array.from({ length: WEEKS_PER_ROW }, (_, w) => w), []);

  return (
    <section id="weeks" className="chapter band-alt">
      <div className="wrap">
        <SectionHead
          kicker="Act IV · Chapter 10 · Life in Weeks"
          title={
            <>
              Your whole life,
              <br />
              <em>one square per week</em>
            </>
          }
          lede="A 90-year life is 4,680 weeks — fifty-two squares across, one row for every year. Seeing them together makes ordinary weeks feel quietly irreplaceable."
          hint="Enter your birth date or tap Try age 25 — stays privately in your browser"
        />

        <Reveal>
          <div className="weeks-controls">
            <div>
              <label className="field" htmlFor="weeks-birth">
                Your birth date (shared with Planets)
              </label>
              <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap', alignItems: 'center' }}>
                <input
                  id="weeks-birth"
                  type="date"
                  value={birth}
                  max={todayMax}
                  onChange={(e) => setBirth(e.target.value)}
                  style={{ flex: '1 1 200px', maxWidth: 260 }}
                />
                <button type="button" className="btn subtle" onClick={() => setExampleBirth(25)}>
                  Try age 25
                </button>
              </div>
            </div>

            <div>
              <label className="field" htmlFor="weeks-target">
                Lifespan poster · {target} years ({fmt(total, 0)} weeks)
              </label>
              <input
                id="weeks-target"
                type="range"
                min={60}
                max={100}
                step={5}
                value={target}
                onChange={(e) => setTarget(Number(e.target.value))}
              />
            </div>
          </div>

          {birthDate && (
            <div className="weeks-stats stagefade">
              <div className="weeks-stat-cell">
                <p className="stat-display accent">{fmt(livedCalendarWeeks, 0)}</p>
                <p className="small" style={{ marginTop: 6 }}>
                  weeks lived
                </p>
              </div>
              <div className="weeks-stat-cell">
                <p className="stat-display">{fmt(left, 0)}</p>
                <p className="small" style={{ marginTop: 6 }}>
                  weeks ahead to age {target}
                </p>
              </div>
              <div className="weeks-stat-cell">
                <p className="stat-display">{fmt(pct, 1)}%</p>
                <p className="small" style={{ marginTop: 6 }}>
                  of {target}-year grid
                </p>
              </div>
              <div className="weeks-stat-cell">
                <p className="stat-display" style={{ fontSize: 'clamp(1.6rem, 3vw, 2.35rem)' }}>
                  {formatPlainSeconds(seconds)}
                </p>
                <p className="small" style={{ marginTop: 6 }}>
                  seconds lived
                </p>
              </div>
            </div>
          )}

          <div className="memento-poster">
            <div className="memento-header">
              <p className="eyebrow plain">
                Memento Mori · {fmt(total, 0)} Weeks ({target} Years × 52)
              </p>
              <div className="weeks-legend" aria-hidden="true">
                <span>
                  <i className="legend-dot lived" /> Lived
                </span>
                <span>
                  <i className="legend-dot now" /> This week
                </span>
                <span>
                  <i className="legend-dot" /> Ahead
                </span>
              </div>
            </div>

            {birthDate && (
              <p
                className="small stagefade"
                style={{
                  marginBottom: 14,
                  padding: '9px 14px',
                  borderRadius: 'var(--radius-sm)',
                  background: 'var(--accent-soft)',
                  border: '1px solid color-mix(in srgb, var(--accent) 32%, transparent)',
                  color: 'var(--ink)',
                  display: 'flex',
                  alignItems: 'center',
                  gap: 10,
                }}
              >
                <span className="legend-dot now" aria-hidden="true" style={{ flex: 'none' }} />
                <span>
                  <em>This single square is the only one that actually exists right now.</em>
                </span>
              </p>
            )}

            <div className="memento-scroll">
              <div className="memento-axis" aria-hidden="true">
                <span>AGE</span>
                <div className="memento-axis-cols">
                  <span>Week 1</span>
                  <span>Week 13</span>
                  <span>Week 26</span>
                  <span>Week 39</span>
                  <span>Week 52</span>
                </div>
              </div>

              <div
                className="memento-rows"
                role="img"
                aria-label={
                  birthDate
                    ? `${fmt(livedCalendarWeeks, 0)} calendar weeks lived on a ${fmt(total, 0)}-week life poster`
                    : `${fmt(total, 0)}-week life poster awaiting a birth date`
                }
              >
                {yearRows.map((yr) => {
                  const isDecade = yr > 0 && yr % 10 === 0;
                  const showLabel = yr % 10 === 0;
                  return (
                    <div
                      key={yr}
                      className={`memento-row${isDecade ? ' decade-gap' : ''}`}
                    >
                      <span className={`memento-year-lbl${showLabel ? ' major' : ''}`}>
                        {showLabel ? yr : ''}
                      </span>
                      <div className="memento-week-row">
                        {weekCols.map((w) => {
                          const idx = yr * WEEKS_PER_ROW + w;
                          const isLived = Boolean(birthDate && idx < livedGridIdx);
                          const isNow = Boolean(birthDate && idx === livedGridIdx);
                          return (
                            <span
                              key={w}
                              className={`week-cell${isLived ? ' lived' : ''}${isNow ? ' now' : ''}`}
                              title={
                                isNow
                                  ? 'This single square is the only one that actually exists right now.'
                                  : undefined
                              }
                            />
                          );
                        })}
                      </div>
                    </div>
                  );
                })}

                {/* Clean closing horizon marker at exact target age (e.g. 90) */}
                <div className="memento-row" style={{ marginTop: 4 }} aria-hidden="true">
                  <span className="memento-year-lbl major">{target}</span>
                  <div style={{ height: 1, background: 'var(--line-soft)' }} />
                </div>
              </div>
            </div>

            {!birthDate && (
              <div className="memento-overlay">
                <div className="memento-overlay-card">
                  <p className="eyebrow plain">Private · Browser Only</p>
                  <h3 style={{ marginTop: 8 }}>Illuminate your weeks</h3>
                  <p className="small" style={{ marginTop: 8 }}>
                    Choose your birth date above — or preview with an example — to light up the
                    weeks behind you and the ember of this week.
                  </p>
                  <button
                    type="button"
                    className="btn primary"
                    style={{ marginTop: 16 }}
                    onClick={() => setExampleBirth(25)}
                  >
                    Try age 25
                  </button>
                </div>
              </div>
            )}

            <p className="small" style={{ marginTop: 16 }}>
              Context: WHO global average life expectancy is 73.3 years (2023) — a population
              average, not a personal prediction. Each row displays 52 squares aligned to your
              birthday year.
            </p>
          </div>
        </Reveal>

        <ParentsTime />
      </div>
    </section>
  );
}

function ParentsTime() {
  const [parentAge, setParentAge] = useState(() => readSavedInt('tt-parent-age', 65, 45, 100));
  const [horizon, setHorizon] = useState(() => readSavedInt('tt-parent-horizon', 85, 65, 100));
  const [visits, setVisits] = useState(() => readSavedInt('tt-visits', 12, 0, 52));
  const [hours, setHours] = useState(() => readSavedInt('tt-hours', 8, 1, 72));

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
      <div className="parents-panel" id="parents">
        <p className="eyebrow">Companion Reflection · Time With Parents</p>
        <h3 style={{ marginTop: 10, fontSize: 'clamp(1.8rem, 3.2vw, 2.5rem)' }}>
          How many visits are <em>really left?</em>
        </h3>
        <p className="lede" style={{ marginTop: 8 }}>
          Seeing parents “once a month” sounds plentiful — until you count the actual number of
          shared afternoons ahead.
        </p>

        <div className="parents-sliders">
          <div>
            <label className="field" htmlFor="p-age">
              Parent’s age · {parentAge}
            </label>
            <input
              id="p-age"
              type="range"
              min={45}
              max={100}
              value={parentAge}
              onChange={(e) => setParentAge(Number(e.target.value))}
            />
          </div>
          <div>
            <label className="field" htmlFor="p-hor">
              Imagine to age · {horizon}
            </label>
            <input
              id="p-hor"
              type="range"
              min={65}
              max={100}
              value={horizon}
              onChange={(e) => setHorizon(Number(e.target.value))}
            />
          </div>
          <div>
            <label className="field" htmlFor="p-vis">
              Visits per year · {visits}
            </label>
            <input
              id="p-vis"
              type="range"
              min={0}
              max={52}
              value={visits}
              onChange={(e) => setVisits(Number(e.target.value))}
            />
          </div>
          <div>
            <label className="field" htmlFor="p-hrs">
              Hours per visit · {hours}
            </label>
            <input
              id="p-hrs"
              type="range"
              min={1}
              max={72}
              value={hours}
              onChange={(e) => setHours(Number(e.target.value))}
            />
          </div>
        </div>

        {yearsLeft === 0 ? (
          <p className="lede" style={{ marginTop: 20 }}>
            With those sliders the window is 0 years — a quiet reminder that a call today still
            matters.
          </p>
        ) : (
          <>
            <div className="parents-results">
              <div>
                <p className="stat-display accent">{fmt(totalVisits, 0)}</p>
                <p className="small" style={{ marginTop: 6 }}>
                  visits together
                </p>
              </div>
              <div>
                <p className="stat-display">{fmt(totalHours, 0)}</p>
                <p className="small" style={{ marginTop: 6 }}>
                  hours together
                </p>
              </div>
              <div>
                <p className="stat-display">{fmt(daysEquiv, 0)}</p>
                <p className="small" style={{ marginTop: 6 }}>
                  full days’ worth of shared time
                </p>
              </div>
            </div>

            <p
              className="small"
              style={{
                marginTop: 14,
                paddingLeft: 14,
                borderLeft: '2px solid var(--sage)',
                color: 'var(--ink-2)',
              }}
            >
              <strong style={{ color: 'var(--sage)', fontWeight: 600 }}>Ichigo Ichie</strong>{' '}
              <em>(“one time, one meeting”)</em> — not a countdown to fear, but an invitation not
              to sleepwalk through the next visit or phone call.
            </p>
          </>
        )}
      </div>
    </Reveal>
  );
}
