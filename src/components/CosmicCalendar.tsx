import { useMemo, useState } from 'react';
import { SectionHead, Reveal } from './shared';
import { cosmicDateFromGya, gyaFromCosmicFraction, UNIVERSE_GYR } from '../lib/time';
import data from '../data/cosmic.json';

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

export default function CosmicCalendar() {
  const [frac, setFrac] = useState(1);
  const gya = gyaFromCosmicFraction(frac);
  const dateStr = cosmicDateFromGya(gya);

  const events = useMemo(() => data.events.map((e) => ({
    ...e,
    frac: 1 - e.gya / UNIVERSE_GYR,
    date: cosmicDateFromGya(e.gya),
  })), []);

  const angle = frac * 360 - 90;
  const passed = events.filter((e) => e.frac <= frac + 1e-9);
  const spotlight = passed[passed.length - 1] ?? events[0];

  return (
    <section id="cosmic">
      <div className="wrap">
        <SectionHead
          kicker="Extra · Cosmic calendar"
          title={<>The whole universe,<br /><em>in one single year</em></>}
          lede={data.intro}
          hint="Tap any milestone below, or drag the slider around the year"
        />
        <Reveal>
          <div className="cosmic-wrap" style={{ marginTop: 26 }}>
            <div className="cosmic-ring">
              <svg viewBox="0 0 300 300" role="img" aria-label={`Cosmic calendar at ${dateStr}`} style={{ width: '100%', height: 'auto' }}>
                <circle cx="150" cy="150" r="118" fill="none" stroke="var(--line)" strokeWidth="10" />
                <circle cx="150" cy="150" r="118" fill="none" stroke="var(--accent)" strokeWidth="10"
                  strokeDasharray={`${frac * 741.4} 741.4`} transform="rotate(-90 150 150)" strokeLinecap="round" opacity="0.9" />
                {MONTHS.map((m, i) => {
                  const a = (i / 12) * Math.PI * 2 - Math.PI / 2;
                  const x = 150 + Math.cos(a) * 138, y = 150 + Math.sin(a) * 138;
                  return <text key={m} x={x} y={y + 4} textAnchor="middle" fill="var(--muted)" fontSize="11" fontWeight="600">{m}</text>;
                })}
                {events.map((e) => {
                  const a = e.frac * Math.PI * 2 - Math.PI / 2;
                  const x = 150 + Math.cos(a) * 118, y = 150 + Math.sin(a) * 118;
                  const on = e.frac <= frac + 1e-9;
                  return <circle key={e.label} cx={x} cy={y} r={on ? 5 : 3.5} fill={on ? 'var(--accent)' : 'var(--muted)'} stroke="var(--bg)" strokeWidth="1.5" />;
                })}
                <g transform={`rotate(${angle + 90} 150 150)`}>
                  <path d="M150 18 L158 34 L142 34 Z" fill="var(--ink)" />
                </g>
                <text x="150" y="138" textAnchor="middle" fill="var(--ink)" fontSize="18" fontWeight="700" fontFamily="var(--grotesk)">{dateStr.split(',')[0]}</text>
                <text x="150" y="160" textAnchor="middle" fill="var(--muted)" fontSize="12">{gya >= 0.001 ? `${gya.toFixed(2)}B years ago` : `${(gya * 1000).toFixed(1)}M years ago`}</text>
                <text x="150" y="180" textAnchor="middle" fill="var(--accent)" fontSize="12" fontWeight="600">{frac >= 0.9999 ? 'NOW · Dec 31 midnight' : `${(frac * 100).toFixed(1)}% of the year`}</text>
              </svg>
            </div>
            <div>
              <div className="card stagefade" key={spotlight.label} style={{ borderLeft: '4px solid var(--accent)' }}>
                <p className="tag">{spotlight.date}</p>
                <h3 style={{ marginTop: 4 }}>{spotlight.label}</h3>
                <p>{spotlight.note}</p>
              </div>
              <label className="field" htmlFor="cosmic-range" style={{ marginTop: 16 }}>Scrub Jan 1 → Dec 31 ({dateStr})</label>
              <input id="cosmic-range" type="range" min={0} max={10000} value={Math.round(frac * 10000)}
                onChange={(e) => setFrac(Number(e.target.value) / 10000)} />
              <div className="chiprow" style={{ margin: '12px 0 0' }} aria-label="Jump to cosmic milestone">
                {events.map((e) => (
                  <button
                    key={e.label}
                    type="button"
                    className="chip"
                    aria-pressed={spotlight.label === e.label}
                    onClick={() => setFrac(e.frac)}
                    style={{ padding: '6px 12px', fontSize: '.82rem' }}
                  >
                    {e.label}
                  </button>
                ))}
              </div>
              <p className="small" style={{ marginTop: 14 }}>{data.note}</p>
            </div>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
