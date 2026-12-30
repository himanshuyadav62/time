import { useMemo, useState } from 'react';
import { SectionHead, Reveal } from './shared';
import { compound, clamp01 } from '../lib/time';

const W = 640;
const H = 264;
const PAD_L = 44;
const PAD_R = 24;
const PAD_T = 32;
const PAD_B = 38;

type RealHabit = {
  id: string;
  label: string;
  kind: 'good' | 'bad';
  rate: number;
  day1: string;
  year1: string;
  year20: string;
  note: string;
};

const REAL_HABITS: RealHabit[] = [
  {
    id: 'read',
    label: 'Read 15 min/day',
    kind: 'good',
    rate: 1,
    day1: '~5 pages',
    year1: '~18 books',
    year20: '~365 books',
    note: 'Quietly transforms how you think — without ever feeling hard on any single day.',
  },
  {
    id: 'walk',
    label: 'Walk 20 min/day',
    kind: 'good',
    rate: 0.7,
    day1: '~1.5 km',
    year1: '~550 km',
    year20: '~11,000 km',
    note: 'Over 20 years, that is roughly the distance from London to Tokyo on foot.',
  },
  {
    id: 'scroll',
    label: 'Mindless scroll 1 hr/day',
    kind: 'bad',
    rate: -1,
    day1: '1 hour gone',
    year1: '15 full days lost',
    year20: '304 full days lost',
    note: 'Nearly a whole year of your waking life spent on videos you won’t remember tomorrow.',
  },
  {
    id: 'save',
    label: 'Practice a skill 15 min/day',
    kind: 'good',
    rate: 0.5,
    day1: '15 minutes',
    year1: '~91 hours',
    year20: '~1,825 hours',
    note: 'Compare 15 min daily (91 hrs/yr) against 2 hrs once a month (24 hrs/yr). Consistency wins.',
  },
];

function fmtX(v: number): string {
  if (!Number.isFinite(v) || v > 1e6) return 'Off scale';
  if (v >= 100) return `×${v.toFixed(0)}`;
  if (v >= 10) return `×${v.toFixed(1)}`;
  return `×${v.toFixed(2)}`;
}

function mapX(d: number) {
  return PAD_L + (d / 365) * (W - PAD_L - PAD_R);
}

function mapY(v: number) {
  const innerH = H - PAD_T - PAD_B;
  return H - PAD_B - clamp01(Math.sqrt(Math.max(0, v)) / Math.sqrt(38)) * innerH;
}

export default function Habits() {
  const [selected, setSelected] = useState(REAL_HABITS[0]);
  const [rate, setRate] = useState(1);
  const [day, setDay] = useState(365);

  const pickHabit = (h: RealHabit) => {
    setSelected(h);
    setRate(h.rate);
  };

  const curves = useMemo(() => {
    const build = (r: number) => {
      const pts: string[] = [];
      for (let d = 0; d <= 365; d += 5) {
        const x = mapX(d).toFixed(1);
        const y = mapY(compound(r, d)).toFixed(1);
        pts.push(`${d === 0 ? 'M' : 'L'}${x} ${y}`);
      }
      const line = pts.join(' ');
      const area = `${line} L${mapX(365).toFixed(1)} ${(H - PAD_B).toFixed(1)} L${mapX(0).toFixed(1)} ${(H - PAD_B).toFixed(1)} Z`;
      return { line, area };
    };
    const mag = Math.max(0.05, Math.abs(rate));
    return { up: build(mag), down: build(-mag) };
  }, [rate]);

  const now = compound(rate, day);
  const xDay = mapX(day);
  const yNow = Math.min(mapY(now), H - PAD_B);
  const baseLineY = mapY(1);

  return (
    <section id="habits" className="chapter">
      <div className="wrap">
        <SectionHead
          kicker="Act III · Chapter 07 · Habits"
          title={
            <>
              Tiny daily choices,
              <br />
              <em>multiplied by years</em>
            </>
          }
          lede="On Day 1, a small good habit and a small bad habit look almost identical. Give them a year — or twenty — and they lead to completely different lives."
          hint="Select an everyday habit to see it scale across 1 day, 1 year, and 20 years"
        />

        <Reveal>
          <div className="habit-cards" role="tablist" aria-label="Choose an everyday habit">
            {REAL_HABITS.map((h) => (
              <button
                key={h.id}
                type="button"
                className={`habit-pick${h.kind === 'bad' ? ' bad' : ''}`}
                role="tab"
                aria-selected={selected.id === h.id}
                onClick={() => pickHabit(h)}
              >
                <span className="habit-sign">{h.kind === 'good' ? '+ Daily build' : '− Daily drain'}</span>
                <span className="habit-pick-title">{h.label}</span>
              </button>
            ))}
          </div>

          <div className="progression-strip stagefade" key={selected.id}>
            <div className="prog-cell">
              <p className="eyebrow plain">After 1 day</p>
              <p className="stat-display" style={{ marginTop: 10 }}>
                {selected.day1}
              </p>
              <p className="small" style={{ marginTop: 8 }}>
                Almost invisible on any single afternoon.
              </p>
            </div>
            <div className="prog-cell">
              <p className="eyebrow plain">After 1 year</p>
              <p className="stat-display" style={{ marginTop: 10 }}>
                {selected.year1}
              </p>
              <p className="small" style={{ marginTop: 8 }}>
                Clearly noticeable in how you feel and think.
              </p>
            </div>
            <div className={`prog-cell highlight${selected.kind === 'bad' ? ' bad' : ''}`}>
              <p className={`eyebrow plain${selected.kind === 'bad' ? ' dusk' : ''}`}>After 20 years</p>
              <p
                className="stat-display"
                style={{
                  marginTop: 10,
                  color: selected.kind === 'good' ? 'var(--accent)' : 'var(--dusk)',
                }}
              >
                {selected.year20}
              </p>
              <p className="small" style={{ marginTop: 8, color: 'var(--ink-2)' }}>
                {selected.note}
              </p>
            </div>
          </div>
        </Reveal>

        <div className="compound-layout">
          <Reveal>
            <div className="instrument-panel">
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', gap: 12, flexWrap: 'wrap' }}>
                <p className="eyebrow plain">The 1% Compounding Curve</p>
                <span className="mono-num" style={{ fontSize: '0.82rem', color: rate >= 0 ? 'var(--accent)' : 'var(--dusk)' }}>
                  Day {day} · {fmtX(now)}
                </span>
              </div>

              <svg
                viewBox={`0 0 ${W} ${H}`}
                role="img"
                aria-label={`Compounding curve at ${rate}% per day on day ${day}, showing ${fmtX(now)}`}
                style={{ width: '100%', height: 'auto', marginTop: 14, display: 'block' }}
              >
                <defs>
                  <linearGradient id="habit-up-fill" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="var(--accent)" stopOpacity="0.22" />
                    <stop offset="100%" stopColor="var(--accent)" stopOpacity="0" />
                  </linearGradient>
                </defs>

                {/* Quarter-year grid hairlines */}
                {[90, 180, 270].map((d) => (
                  <line
                    key={d}
                    x1={mapX(d)}
                    y1={PAD_T}
                    x2={mapX(d)}
                    y2={H - PAD_B}
                    stroke="var(--line-soft)"
                    strokeWidth="1"
                  />
                ))}

                {/* Baseline x1.0 */}
                <line
                  x1={PAD_L}
                  y1={baseLineY}
                  x2={W - PAD_R}
                  y2={baseLineY}
                  stroke="var(--line)"
                  strokeDasharray="4 5"
                />
                <text x={PAD_L - 8} y={baseLineY + 4} textAnchor="end" fill="var(--muted)" fontSize="10" fontFamily="var(--mono)">
                  ×1
                </text>

                {/* Soft fill + curves */}
                <path d={curves.up.area} fill="url(#habit-up-fill)" />
                <path d={curves.down.line} fill="none" stroke="var(--dusk)" strokeWidth="2.2" strokeLinecap="round" opacity="0.88" />
                <path d={curves.up.line} fill="none" stroke="var(--accent)" strokeWidth="2.6" strokeLinecap="round" />

                {/* Axis & curve annotations */}
                <text x={PAD_L} y={H - 12} fill="var(--muted)" fontSize="10.5" fontFamily="var(--mono)">
                  DAY 0
                </text>
                <text x={mapX(182)} y={H - 12} textAnchor="middle" fill="var(--muted)" fontSize="10.5" fontFamily="var(--mono)">
                  DAY 180
                </text>
                <text x={W - PAD_R} y={H - 12} textAnchor="end" fill="var(--muted)" fontSize="10.5" fontFamily="var(--mono)">
                  DAY 365
                </text>
                <text x={PAD_L + 4} y={PAD_T - 10} fill="var(--accent)" fontSize="11" fontFamily="var(--mono)">
                  + GROWING DAILY
                </text>
                <text x={PAD_L + 4} y={baseLineY + 16} fill="var(--dusk)" fontSize="11" fontFamily="var(--mono)">
                  − DRIFTING DAILY
                </text>

                {/* Active scrub crosshair */}
                <line
                  x1={xDay}
                  y1={yNow}
                  x2={xDay}
                  y2={H - PAD_B}
                  stroke="var(--line)"
                  strokeDasharray="3 4"
                />
                <circle
                  cx={xDay}
                  cy={yNow}
                  r="6"
                  fill="var(--surface)"
                  stroke={rate >= 0 ? 'var(--accent)' : 'var(--dusk)'}
                  strokeWidth="2.8"
                />
              </svg>

              <div className="instrument-sliders">
                <div>
                  <label className="field" htmlFor="habit-day">
                    Scrub year · Day {day} ({fmtX(now)})
                  </label>
                  <input
                    id="habit-day"
                    type="range"
                    min={1}
                    max={365}
                    value={day}
                    onChange={(e) => setDay(Number(e.target.value))}
                  />
                </div>
                <div>
                  <label className="field" htmlFor="habit-rate">
                    Daily rate · {rate > 0 ? '+' : ''}
                    {rate}%
                  </label>
                  <input
                    id="habit-rate"
                    type="range"
                    min={-1.5}
                    max={1.5}
                    step={0.1}
                    value={rate}
                    onChange={(e) => setRate(Number(e.target.value))}
                  />
                </div>
              </div>
            </div>
          </Reveal>

          <Reveal delay={80}>
            <aside className="marginalia-note">
              <p className="eyebrow plain sage">Honest Note on the 1% Rule</p>
              <h3>Direction beats perfection</h3>
              <p>
                James Clear’s famous maths (1.01<sup>365</sup> = 37.8 vs 0.99<sup>365</sup> = 0.03)
                is a metaphor, not a literal law — real skills eventually plateau and life has uneven
                seasons.
              </p>
              <p>
                What <em>is</em> literally true: modest actions you actually repeat on ordinary
                Tuesdays beat heroic bursts of motivation you abandon after a week.
              </p>
            </aside>
          </Reveal>
        </div>
      </div>
    </section>
  );
}
