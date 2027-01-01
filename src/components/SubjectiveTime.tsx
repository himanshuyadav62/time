import { useMemo, useState } from 'react';
import { Reveal, SectionHead } from './shared';
import { useTime } from '../context/TimeContext';
import { ageYears, parseLocalDate } from '../lib/time';
import wisdom from '../data/wisdom.json';
import '../styles/wisdom-chapters.css';

type ParadoxMode = 'routine' | 'novel';

const MIN_AGE = 5;
const MAX_AGE = 85;
const GAUGE_W = 680;
const GAUGE_H = 128;
const BAR_X = 24;
const BAR_W = 632;
const BAR_Y = 38;
const BAR_H = 38;

function clampAge(v: number): number {
  return Math.min(MAX_AGE, Math.max(MIN_AGE, Math.round(v)));
}

function formatPct(pct: number): string {
  const rounded = Math.round(pct * 10) / 10;
  return Number.isInteger(rounded) ? `${rounded}%` : `${rounded.toFixed(1)}%`;
}

function MonthGlyph({ kind, idx }: { kind: string; idx: number }) {
  if (kind === 'repeat') {
    return (
      <svg className="st-month-glyph" viewBox="0 0 24 14" aria-hidden="true">
        <line x1="2" y1="4" x2="22" y2="4" stroke="var(--muted)" strokeWidth="1.2" opacity="0.55" />
        <line x1="2" y1="7" x2="22" y2="7" stroke="var(--muted)" strokeWidth="1.2" opacity="0.4" />
        <line x1="2" y1="10" x2="22" y2="10" stroke="var(--muted)" strokeWidth="1.2" opacity="0.55" />
      </svg>
    );
  }
  if (kind === 'anchor') {
    return (
      <svg className="st-month-glyph" viewBox="0 0 24 14" aria-hidden="true">
        <path d="M2 11 L9 4 L15 9 L22 3" fill="none" stroke="var(--accent)" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    );
  }
  const stroke =
    kind === 'sage' ? 'var(--sage)' : kind === 'dusk' ? 'var(--dusk)' : 'var(--accent)';
  const pattern = idx % 4;
  return (
    <svg className="st-month-glyph" viewBox="0 0 24 14" aria-hidden="true">
      {pattern === 0 && (
        <path d="M2 10 Q7 2 12 7 T22 4" fill="none" stroke={stroke} strokeWidth="1.6" strokeLinecap="round" />
      )}
      {pattern === 1 && (
        <>
          <circle cx="6" cy="7" r="3" fill="none" stroke={stroke} strokeWidth="1.4" />
          <circle cx="15" cy="7" r="4.5" fill="none" stroke={stroke} strokeWidth="1.4" opacity="0.7" />
        </>
      )}
      {pattern === 2 && (
        <path d="M2 11 L7 3 L12 10 L17 4 L22 9" fill="none" stroke={stroke} strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
      )}
      {pattern === 3 && (
        <>
          <line x1="4" y1="11" x2="9" y2="3" stroke={stroke} strokeWidth="1.5" strokeLinecap="round" />
          <line x1="11" y1="11" x2="16" y2="3" stroke={stroke} strokeWidth="1.5" strokeLinecap="round" opacity="0.75" />
          <circle cx="20" cy="7" r="2" fill={stroke} />
        </>
      )}
    </svg>
  );
}

export default function SubjectiveTime() {
  const { birth } = useTime();
  const data = wisdom.subjectiveTime;

  const userAge = useMemo(() => {
    const parsed = parseLocalDate(birth);
    if (!parsed) return null;
    const yrs = ageYears(parsed);
    return yrs >= MIN_AGE && yrs <= MAX_AGE ? yrs : clampAge(yrs);
  }, [birth]);

  const [syncedToBirth, setSyncedToBirth] = useState(true);
  const [manualAge, setManualAge] = useState(25);
  const [mode, setMode] = useState<ParadoxMode>('routine');
  const [activeMonthIdx, setActiveMonthIdx] = useState(6);

  const age = userAge !== null && syncedToBirth ? userAge : manualAge;
  const sharePct = (1 / age) * 100;
  const oneYearPx = Math.max(6, (1 / age) * BAR_W);
  const priorPx = Math.max(0, BAR_W - oneYearPx);
  const comparedToAge5 = age / 5;

  const reflection =
    data.ageReflections.find((r) => age <= r.maxAge) ??
    data.ageReflections[data.ageReflections.length - 1];

  const tickPositions = useMemo(() => {
    const step = age <= 20 ? 1 : age <= 50 ? 2 : 5;
    const ticks: number[] = [];
    for (let y = step; y < age; y += step) {
      ticks.push(BAR_X + (y / age) * BAR_W);
    }
    return ticks;
  }, [age]);

  const activeMode = data.holidayParadox.modes[mode];
  const selectedMonth = activeMode.months[activeMonthIdx] ?? activeMode.months[0];

  const handleScrub = (nextAge: number) => {
    setSyncedToBirth(false);
    setManualAge(clampAge(nextAge));
  };

  const handleModeSwitch = (nextMode: ParadoxMode) => {
    setMode(nextMode);
    setActiveMonthIdx(nextMode === 'routine' ? 6 : 0);
  };

  const calloutX = Math.min(BAR_X + BAR_W - 78, Math.max(BAR_X + 78, BAR_X + priorPx + oneYearPx / 2));

  return (
    <section id="subjective-time" className="chapter">
      <div className="wrap">
        <SectionHead
          kicker="Act I · Chapter 03 · Subjective Time"
          title={
            <>
              Why Years
              <br />
              <em>Feel Faster</em>
            </>
          }
          lede={data.lede}
          hint={data.hint}
        />

        {/* Instrument A: Janet's Proportional Ratio Gauge */}
        <Reveal>
          <div className="st-panel">
            <div className="st-panel-head">
              <div>
                <p className="eyebrow plain">Instrument A · Janet’s Proportional Ratio</p>
                <h3>What one year represents at age {age}</h3>
              </div>
              <div className="st-ratio-readout" aria-live="polite">
                <span className="st-ratio-big">{formatPct(sharePct)}</span>
                <div className="st-ratio-meta">
                  <strong>1 of {age} years lived</strong>
                  <span>
                    {age === 5
                      ? 'Baseline childhood span'
                      : `×${comparedToAge5.toFixed(1)} narrower than at age 5`}
                  </span>
                </div>
              </div>
            </div>

            <div className="st-gauge-wrap">
              <svg
                className="st-gauge-svg"
                viewBox={`0 0 ${GAUGE_W} ${GAUGE_H}`}
                role="img"
                aria-label={`At age ${age}, one single year represents ${sharePct.toFixed(1)} percent of your lived life (1 out of ${age} years).`}
              >
                <defs>
                  <linearGradient id="st-prior-fill" x1="0" y1="0" x2="1" y2="0">
                    <stop offset="0%" stopColor="var(--line)" stopOpacity="0.45" />
                    <stop offset="100%" stopColor="var(--line)" stopOpacity="0.9" />
                  </linearGradient>
                </defs>

                {/* Top callout pointing to the single illuminated year */}
                <text
                  x={calloutX}
                  y={18}
                  textAnchor="middle"
                  fill="var(--accent)"
                  fontSize="11.5"
                  fontFamily="var(--mono)"
                  fontWeight="600"
                >
                  THIS 1 YEAR · {formatPct(sharePct)}
                </text>
                <line
                  x1={BAR_X + priorPx + oneYearPx / 2}
                  y1={23}
                  x2={BAR_X + priorPx + oneYearPx / 2}
                  y2={BAR_Y - 3}
                  stroke="var(--accent)"
                  strokeWidth="1.4"
                />

                {/* Full lived-life outer frame */}
                <rect
                  x={BAR_X}
                  y={BAR_Y}
                  width={BAR_W}
                  height={BAR_H}
                  rx="8"
                  fill="var(--bg)"
                  stroke="var(--line)"
                  strokeWidth="1.2"
                />

                {/* Prior years block */}
                <rect
                  x={BAR_X + 1}
                  y={BAR_Y + 1}
                  width={Math.max(0, priorPx - 1)}
                  height={BAR_H - 2}
                  rx="7"
                  fill="url(#st-prior-fill)"
                />

                {/* Hairline year divisions inside prior span */}
                {tickPositions.map((tx) => (
                  <line
                    key={tx}
                    x1={tx}
                    y1={BAR_Y + 7}
                    x2={tx}
                    y2={BAR_Y + BAR_H - 7}
                    stroke="var(--bg)"
                    strokeWidth="1"
                    opacity="0.55"
                  />
                ))}

                {/* The single latest year highlighted in accent */}
                <rect
                  x={BAR_X + priorPx}
                  y={BAR_Y}
                  width={oneYearPx}
                  height={BAR_H}
                  rx={oneYearPx > 14 ? 7 : 3}
                  fill="var(--accent)"
                />

                {/* Bottom scale annotations */}
                <text
                  x={BAR_X}
                  y={BAR_Y + BAR_H + 22}
                  fill="var(--muted)"
                  fontSize="10.5"
                  fontFamily="var(--mono)"
                >
                  BIRTH (YEAR 0)
                </text>
                <text
                  x={BAR_X + priorPx / 2}
                  y={BAR_Y + BAR_H + 22}
                  textAnchor="middle"
                  fill="var(--ink-2)"
                  fontSize="10.5"
                  fontFamily="var(--mono)"
                >
                  {age - 1} PRIOR YEARS ({(100 - sharePct).toFixed(1)}%)
                </text>
                <text
                  x={BAR_X + BAR_W}
                  y={BAR_Y + BAR_H + 22}
                  textAnchor="end"
                  fill="var(--accent)"
                  fontSize="10.5"
                  fontFamily="var(--mono)"
                >
                  AGE {age}
                </text>
              </svg>
            </div>

            <div className="st-slider-bar">
              <div className="st-slider-col">
                <div className="st-slider-top">
                  <label className="field" htmlFor="st-age-slider" style={{ marginBottom: 0 }}>
                    Scrub age · {age} years old
                  </label>
                  <span className="small mono-num">
                    1 / {age} = {formatPct(sharePct)}
                  </span>
                </div>
                <input
                  id="st-age-slider"
                  type="range"
                  min={MIN_AGE}
                  max={MAX_AGE}
                  step={1}
                  value={age}
                  aria-valuetext={`Age ${age}: one year equals ${sharePct.toFixed(1)} percent of lived life`}
                  onChange={(e) => handleScrub(Number(e.target.value))}
                />
              </div>

              {userAge !== null && (
                <button
                  type="button"
                  className="sync-toggle"
                  aria-pressed={syncedToBirth}
                  onClick={() => setSyncedToBirth((s) => !s)}
                >
                  <span aria-hidden="true">{syncedToBirth ? '●' : '○'}</span>
                  Sync to your age ({userAge})
                </button>
              )}
            </div>

            <div className="st-benchmarks" role="group" aria-label="Jump to benchmark ages">
              {data.benchmarks.map((b) => {
                const bPct = (1 / b.age) * 100;
                return (
                  <button
                    key={b.age}
                    type="button"
                    className="st-bench-btn"
                    aria-pressed={age === b.age}
                    onClick={() => handleScrub(b.age)}
                  >
                    <span className="st-bench-age">Age {b.age}</span>
                    <span className="st-bench-pct">{formatPct(bPct)}</span>
                    <span className="st-bench-bar" aria-hidden="true">
                      <span
                        className="st-bench-fill"
                        style={{ width: `${Math.min(100, bPct * 5)}%` }}
                      />
                    </span>
                  </button>
                );
              })}
            </div>

            <div className="st-reflection-strip" aria-live="polite">
              <span className="st-reflection-tag">{reflection.label}</span>
              <p className="st-reflection-text">{reflection.note}</p>
            </div>
          </div>
        </Reveal>

        {/* Instrument B: The Holiday Paradox (Novelty vs. Routine) */}
        <Reveal delay={60}>
          <div className="st-paradox">
            <div className="st-paradox-top">
              <div>
                <p className="eyebrow plain sage">{data.holidayParadox.eyebrow}</p>
                <h3>{data.holidayParadox.title}</h3>
              </div>

              <div className="st-mode-toggle" role="tablist" aria-label="Compare a routine year with a novel year">
                <button
                  type="button"
                  role="tab"
                  className="st-mode-btn"
                  aria-selected={mode === 'routine'}
                  onClick={() => handleModeSwitch('routine')}
                >
                  A Routine Year
                </button>
                <button
                  type="button"
                  role="tab"
                  className="st-mode-btn"
                  aria-selected={mode === 'novel'}
                  onClick={() => handleModeSwitch('novel')}
                >
                  A Novel Year
                </button>
              </div>
            </div>

            <p className="small" style={{ marginTop: 16, maxWidth: '68ch' }}>
              {data.holidayParadox.intro}
            </p>

            <div className="st-meters stagefade" key={`meters-${mode}`}>
              <div className="st-meter-card">
                <div className="st-meter-head">
                  <span className="st-meter-k">While Living It</span>
                  <span className="st-meter-val">{activeMode.whileLivingLabel}</span>
                </div>
                <div
                  className="st-meter-track"
                  role="meter"
                  aria-label="Felt duration while living the year"
                  aria-valuemin={0}
                  aria-valuemax={100}
                  aria-valuenow={activeMode.whileLivingPct}
                >
                  <div
                    className={`st-meter-fill${mode === 'routine' ? ' dusk' : ' sage'}`}
                    style={{ width: `${activeMode.whileLivingPct}%` }}
                  />
                </div>
                <p className="st-meter-desc">{activeMode.whileLivingDesc}</p>
              </div>

              <div className="st-meter-card">
                <div className="st-meter-head">
                  <span className="st-meter-k">Looking Back in Memory</span>
                  <span className="st-meter-val">{activeMode.lookingBackLabel}</span>
                </div>
                <div
                  className="st-meter-track"
                  role="meter"
                  aria-label="Felt width looking back in memory"
                  aria-valuemin={0}
                  aria-valuemax={100}
                  aria-valuenow={activeMode.lookingBackPct}
                >
                  <div
                    className={`st-meter-fill${mode === 'novel' ? '' : ' dusk'}`}
                    style={{ width: `${activeMode.lookingBackPct}%` }}
                  />
                </div>
                <p className="st-meter-desc">{activeMode.lookingBackDesc}</p>
              </div>
            </div>

            <div
              className="st-months-grid stagefade"
              key={`grid-${mode}`}
              role="group"
              aria-label={`Twelve months of ${activeMode.label}`}
            >
              {activeMode.months.map((m, idx) => (
                <button
                  key={`${mode}-${m.month}`}
                  type="button"
                  className={`st-month-tile ${m.kind}`}
                  aria-pressed={activeMonthIdx === idx}
                  onClick={() => setActiveMonthIdx(idx)}
                >
                  <div className="st-month-top">
                    <span className="st-month-lbl">{m.month}</span>
                    <MonthGlyph kind={m.kind} idx={idx} />
                  </div>
                  <span className="st-month-title">{m.title}</span>
                </button>
              ))}
            </div>

            <div className="st-month-detail" aria-live="polite">
              <div>
                <p className="eyebrow plain" style={{ marginBottom: 4 }}>
                  {selectedMonth.month} · {activeMode.label}
                </p>
                <strong>{selectedMonth.title}</strong>
              </div>
              <p>{selectedMonth.detail}</p>
            </div>

            <p className="small" style={{ marginTop: 14 }}>
              {activeMode.summary}
            </p>
          </div>
        </Reveal>

        {/* Contemplative & Scientific Lenses */}
        <Reveal delay={90}>
          <div className="st-lenses">
            {data.lenses.map((lens, idx) => (
              <article
                key={lens.attribution}
                className={`st-lens${idx === 1 ? ' sage' : ''}`}
              >
                <p className={`eyebrow plain${idx === 1 ? ' sage' : ''}`}>{lens.attribution}</p>
                <h3>{lens.title}</h3>
                <p>{lens.summary}</p>
                <p className="st-lens-takeaway">{lens.takeaway}</p>
              </article>
            ))}
          </div>
        </Reveal>
      </div>
    </section>
  );
}
