import { useMemo, useState } from 'react';
import { SectionHead, Reveal } from './shared';
import { compound, clamp01 } from '../lib/time';

const W = 640, H = 300, PAD = 44;

function fmtX(v: number): string {
  if (!Number.isFinite(v)) return '∞ — beyond maths';
  if (v >= 10000) {
    const exp = Math.floor(Math.log10(v));
    const mant = v / 10 ** exp;
    return `×${mant.toFixed(1)}×10^${exp}`;
  }
  if (v >= 100) return `×${v.toFixed(0)}`;
  if (v >= 10) return `×${v.toFixed(1)}`;
  return `×${v.toFixed(2)}`;
}

const PRESETS = [
  { label: '＋1% a day — tiny good habit', rate: 1 },
  { label: '＋0.5% a day — gentler', rate: 0.5 },
  { label: '0% — standing still', rate: 0 },
  { label: '−1% a day — quiet bad habit', rate: -1 },
] as const;

export default function Habits() {
  const [rate, setRate] = useState(1);
  const [day, setDay] = useState(365);

  const paths = useMemo(() => {
    const pts = (r: number) => {
      const out: string[] = [];
      for (let d = 0; d <= 365; d += 5) {
        const v = compound(r, d);
        const x = PAD + (d / 365) * (W - PAD * 2);
        const y = H - PAD - clamp01(Math.sqrt(Math.max(0, v - 0.0)) / Math.sqrt(38)) * (H - PAD * 2);
        out.push(`${d === 0 ? 'M' : 'L'}${x.toFixed(1)} ${y.toFixed(1)}`);
      }
      return out.join(' ');
    };
    return { up: pts(Math.abs(rate) || 0), down: pts(-Math.abs(rate) || 0) };
  }, [rate]);

  const upRate = Math.abs(rate);
  const now = compound(rate, day);
  const xDay = PAD + (day / 365) * (W - PAD * 2);
  const yNow = H - PAD - clamp01(Math.sqrt(Math.max(0, now)) / Math.sqrt(38)) * (H - PAD * 2);

  return (
    <section id="habits">
      <div className="wrap">
        <SectionHead kicker="05 · Habits" title={<>Small days,<br /><em>compounded</em></>} lede="A habit is interest paid on your future self — or charged against it. James Clear's famous illustration: improve 1% a day and 1.01^365 ≈ 37.8; decline 1% a day and 0.99^365 ≈ 0.03. Drag the rate and the year to feel how invisible weeks become undeniable years." />

        <Reveal>
          <div className="chiprow" role="group" aria-label="Habit presets">
            {PRESETS.map((p) => (
              <button key={p.label} type="button" className="chip" aria-pressed={rate === p.rate} onClick={() => setRate(p.rate)}>{p.label}</button>
            ))}
          </div>
        </Reveal>

        <div className="grid2" style={{ alignItems: 'start' }}>
          <Reveal>
            <div className="card">
              <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label={`Compounding chart at ${rate}% per day, day ${day}: multiplier ${fmtX(now)}`} style={{ width: '100%', height: 'auto' }}>
                <line x1={PAD} y1={H - PAD - (H - PAD * 2) / Math.sqrt(38)} x2={W - PAD} y2={H - PAD - (H - PAD * 2) / Math.sqrt(38)} stroke="var(--line)" strokeDasharray="5 5" />
                <text x={PAD} y={H - 14} fill="var(--muted)" fontSize="13">Day 0</text>
                <text x={W - PAD - 52} y={H - 14} fill="var(--muted)" fontSize="13">Day 365</text>
                <text x={PAD} y={PAD - 16} fill="var(--accent)" fontSize="14" fontWeight="600">growing daily</text>
                <text x={PAD} y={H - PAD - 8} fill="var(--violet)" fontSize="14" fontWeight="600">shrinking daily</text>
                <path d={paths.down} fill="none" stroke="var(--violet)" strokeWidth="3" strokeLinecap="round" />
                <path d={paths.up} fill="none" stroke="var(--accent)" strokeWidth="3" strokeLinecap="round" />
                <circle cx={xDay} cy={Math.min(yNow, H - PAD)} r="7" fill="var(--card)" stroke="var(--ink)" strokeWidth="3" />
                <line x1={xDay} y1={yNow} x2={xDay} y2={H - PAD} stroke="var(--line)" strokeDasharray="3 4" />
              </svg>
              <label className="field" htmlFor="habit-day">Scrub the year — day {day} of 365</label>
              <input id="habit-day" className="plain" type="range" min={1} max={365} value={day} onChange={(e) => setDay(Number(e.target.value))} />
              <label className="field" htmlFor="habit-rate" style={{ marginTop: 8 }}>Daily change: {rate > 0 ? '+' : ''}{rate}%</label>
              <input id="habit-rate" className="plain" type="range" min={-2} max={2} step={0.1} value={rate} onChange={(e) => setRate(Number(e.target.value))} />
              <p className="small">{rate === 0 ? 'Standing still is also a choice the curve respects — flat, forever.' : `At ${rate > 0 ? '+' : ''}${rate}%/day, day ${day} lands at ${fmtX(now)} of day 0 (illustrative maths, not a measurement of any real skill).`}</p>
            </div>
          </Reveal>

          <Reveal delay={90}>
            <div style={{ display: 'grid', gap: 16 }}>
              {([
                ['After 1 day', compound(rate, 1)],
                ['After 1 year', compound(rate, 365)],
                ['After 20 years', compound(rate, 365 * 20)],
              ] as const).map(([label, v]) => (
                <div className="card" key={label}>
                  <p className="tag">{label}</p>
                  <p className="stat-num" style={{ marginTop: 6 }}>{fmtX(v)}</p>
                  <p className="small">{label === 'After 20 years' && Math.abs(v) > 10000 ? 'The formula has left reality behind — which is precisely the warning: real growth plateaus, real decline meets a floor of consequences.' : 'Relative to where you started, if the daily change truly compounded.'}</p>
                </div>
              ))}
              <div className="card" style={{ borderLeft: '4px solid var(--teal)' }}>
                <p className="tag" style={{ color: 'var(--teal)' }}>The honest limits (read this)</p>
                <p style={{ marginTop: 8 }}>
                  Real skills do not compound like bank interest. Learning research consistently shows fast early gains that flatten with practice —
                  a runner cannot improve 1% a day for a year. The number 37.8 is a picture of <em>direction and patience</em>, not a forecast.
                  What the maths gets right: repetition beats intensity. Ten minutes daily is ~91 hours a year; two hours monthly is 24.
                </p>
              </div>
            </div>
          </Reveal>
        </div>

        <Reveal delay={60}>
          <div className="grid3" style={{ marginTop: 22 }}>
            {[
              ['Good halves', 'Ten minutes of practice, a walk after lunch, one page read properly, phone charged outside the bedroom. Small enough to survive a bad week.'],
              ['Bad halves', 'Doomscrolling past midnight, skipping the walk "just today", the third snack nobody counts. Each is too small to feel — that is the mechanism.'],
              ['The crossover', 'For months both curves look flat and identical. Looking back at year two or five, the gap is the whole story. Habits are votes for a future self.'],
            ].map(([h, p]) => (
              <div className="card" key={h}><h3 style={{ fontSize: '1.2rem' }}>{h}</h3><p>{p}</p></div>
            ))}
          </div>
        </Reveal>
        <p className="small" style={{ marginTop: 16 }}>Illustration after James Clear, <em>Atomic Habits</em> (ch. 1): 1.01<sup>365</sup> = 37.78, 0.99<sup>365</sup> = 0.03.</p>
      </div>
    </section>
  );
}
