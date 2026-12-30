import { useMemo, useState } from 'react';
import { SectionHead, Reveal } from './shared';
import { compound, clamp01 } from '../lib/time';

const W = 620, H = 260, PAD = 40;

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
    id: 'read', label: 'Read 15 min/day', kind: 'good', rate: 1,
    day1: '~5 pages', year1: '~18 books', year20: '~365 books',
    note: 'Quietly transforms how you think — without ever feeling hard on any single day.',
  },
  {
    id: 'walk', label: 'Walk 20 min/day', kind: 'good', rate: 0.7,
    day1: '~1.5 km', year1: '~550 km', year20: '~11,000 km',
    note: 'Over 20 years, that is roughly the distance from London to Tokyo on foot.',
  },
  {
    id: 'scroll', label: 'Mindless scroll 1 hr/day', kind: 'bad', rate: -1,
    day1: '1 hour gone', year1: '15 full days lost', year20: '304 full days lost',
    note: 'Nearly a whole year of your waking life spent on videos you won’t remember tomorrow.',
  },
  {
    id: 'save', label: 'Practice a skill 15 min/day', kind: 'good', rate: 0.5,
    day1: '15 minutes', year1: '~91 hours', year20: '~1,825 hours',
    note: 'Compare 15 min daily (91 hrs/yr) against 2 hrs once a month (24 hrs/yr). Consistency wins.',
  },
];

function fmtX(v: number): string {
  if (!Number.isFinite(v) || v > 1e6) return 'Off the chart';
  if (v >= 100) return `×${v.toFixed(0)}`;
  if (v >= 10) return `×${v.toFixed(1)}`;
  return `×${v.toFixed(2)}`;
}

export default function Habits() {
  const [selected, setSelected] = useState(REAL_HABITS[0]);
  const [rate, setRate] = useState(1);
  const [day, setDay] = useState(365);

  const pickHabit = (h: RealHabit) => {
    setSelected(h);
    setRate(h.rate);
  };

  const paths = useMemo(() => {
    const pts = (r: number) => {
      const out: string[] = [];
      for (let d = 0; d <= 365; d += 5) {
        const v = compound(r, d);
        const x = PAD + (d / 365) * (W - PAD * 2);
        const y = H - PAD - clamp01(Math.sqrt(Math.max(0, v)) / Math.sqrt(38)) * (H - PAD * 2);
        out.push(`${d === 0 ? 'M' : 'L'}${x.toFixed(1)} ${y.toFixed(1)}`);
      }
      return out.join(' ');
    };
    return { up: pts(Math.abs(rate) || 0.01), down: pts(-Math.abs(rate) || -0.01) };
  }, [rate]);

  const now = compound(rate, day);
  const xDay = PAD + (day / 365) * (W - PAD * 2);
  const yNow = H - PAD - clamp01(Math.sqrt(Math.max(0, now)) / Math.sqrt(38)) * (H - PAD * 2);

  return (
    <section id="habits">
      <div className="wrap">
        <SectionHead
          kicker="07 · Habits"
          title={<>Tiny daily choices,<br /><em>multiplied by years</em></>}
          lede="On Day 1, a small good habit and a small bad habit look almost identical. Give them a year — or twenty — and they lead to completely different lives."
          hint="Tap a real-life habit below to see it over 1 day, 1 year & 20 years"
        />

        <Reveal>
          <div className="chiprow" role="tablist" aria-label="Choose an everyday habit">
            {REAL_HABITS.map((h) => (
              <button
                key={h.id}
                type="button"
                className="chip"
                role="tab"
                aria-selected={selected.id === h.id}
                aria-pressed={selected.id === h.id}
                onClick={() => pickHabit(h)}
              >
                {h.kind === 'good' ? '＋ ' : '− '}{h.label}
              </button>
            ))}
          </div>

          <div className="grid3 stagefade" key={selected.id}>
            <div className="card">
              <p className="tag">After 1 day</p>
              <p className="stat-num" style={{ marginTop: 8, fontSize: 'clamp(1.6rem,3vw,2.2rem)' }}>{selected.day1}</p>
              <p className="small" style={{ marginTop: 6 }}>Almost invisible.</p>
            </div>
            <div className="card">
              <p className="tag">After 1 year</p>
              <p className="stat-num" style={{ marginTop: 8, fontSize: 'clamp(1.6rem,3vw,2.2rem)' }}>{selected.year1}</p>
              <p className="small" style={{ marginTop: 6 }}>Clearly noticeable.</p>
            </div>
            <div className="card" style={{ borderColor: selected.kind === 'good' ? 'var(--accent)' : 'var(--violet)' }}>
              <p className="tag" style={{ color: selected.kind === 'good' ? 'var(--accent)' : 'var(--violet)' }}>After 20 years</p>
              <p className="stat-num" style={{ marginTop: 8, fontSize: 'clamp(1.6rem,3vw,2.2rem)', color: selected.kind === 'good' ? 'var(--accent)' : 'var(--violet)' }}>{selected.year20}</p>
              <p className="small" style={{ marginTop: 6 }}>{selected.note}</p>
            </div>
          </div>
        </Reveal>

        <div className="grid2" style={{ alignItems: 'start', marginTop: 22 }}>
          <Reveal>
            <div className="card">
              <p className="tag">The 1% compounding idea</p>
              <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label={`Compounding curve at ${rate}% per day, day ${day}`} style={{ width: '100%', height: 'auto', marginTop: 8 }}>
                <line x1={PAD} y1={H - PAD - (H - PAD * 2) / Math.sqrt(38)} x2={W - PAD} y2={H - PAD - (H - PAD * 2) / Math.sqrt(38)} stroke="var(--line)" strokeDasharray="5 5" />
                <text x={PAD} y={H - 12} fill="var(--muted)" fontSize="12">Day 0</text>
                <text x={W - PAD - 46} y={H - 12} fill="var(--muted)" fontSize="12">Day 365</text>
                <text x={PAD} y={PAD - 12} fill="var(--accent)" fontSize="13" fontWeight="600">＋ growing daily</text>
                <text x={PAD} y={H - PAD - 8} fill="var(--violet)" fontSize="13" fontWeight="600">− shrinking daily</text>
                <path d={paths.down} fill="none" stroke="var(--violet)" strokeWidth="3" strokeLinecap="round" />
                <path d={paths.up} fill="none" stroke="var(--accent)" strokeWidth="3" strokeLinecap="round" />
                <circle cx={xDay} cy={Math.min(yNow, H - PAD)} r="6.5" fill="var(--card)" stroke="var(--ink)" strokeWidth="3" />
                <line x1={xDay} y1={yNow} x2={xDay} y2={H - PAD} stroke="var(--line)" strokeDasharray="3 4" />
              </svg>
              <label className="field" htmlFor="habit-day">Scrub the year: Day {day} ({fmtX(now)})</label>
              <input id="habit-day" className="plain" type="range" min={1} max={365} value={day} onChange={(e) => setDay(Number(e.target.value))} />
              <label className="field" htmlFor="habit-rate" style={{ marginTop: 6 }}>Daily change: {rate > 0 ? '+' : ''}{rate}%</label>
              <input id="habit-rate" className="plain" type="range" min={-1.5} max={1.5} step={0.1} value={rate} onChange={(e) => setRate(Number(e.target.value))} />
            </div>
          </Reveal>

          <Reveal delay={80}>
            <div className="card" style={{ borderLeft: '4px solid var(--teal)' }}>
              <p className="tag" style={{ color: 'var(--teal)' }}>Honest note on the 1% rule</p>
              <h3 style={{ marginTop: 8 }}>Direction beats perfection</h3>
              <p style={{ marginTop: 6 }}>
                James Clear’s famous maths (1.01<sup>365</sup> = 37.8 vs 0.99<sup>365</sup> = 0.03) is a metaphor, not a literal rule — real skills eventually plateau.
              </p>
              <p style={{ marginTop: 10 }}>
                What <em>is</em> literally true: small actions you actually repeat every day beat huge bursts of motivation you quit after a week.
              </p>
            </div>
          </Reveal>
        </div>
      </div>
    </section>
  );
}
