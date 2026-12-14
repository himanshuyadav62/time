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
  const next = events.find((e) => e.frac > frac + 1e-9);

  return (
    <section id="cosmic">
      <div className="wrap">
        <SectionHead kicker="Extra · Cosmic calendar" title={<>The universe,<br /><em>in one year</em></>} lede={data.intro} />
        <Reveal>
          <div className="cosmic-wrap" style={{ marginTop: 30 }}>
            <div className="cosmic-ring">
              <svg viewBox="0 0 300 300" role="img" aria-label={`Cosmic calendar ring, cursor at ${dateStr}, ${gya.toFixed(3)} billion years ago`} style={{ width: '100%', height: 'auto' }}>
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
                <text x="150" y="138" textAnchor="middle" fill="var(--ink)" fontSize="19" fontWeight="700" fontFamily="var(--grotesk)">{dateStr.split(',')[0]}</text>
                <text x="150" y="160" textAnchor="middle" fill="var(--muted)" fontSize="12">{gya >= 0.001 ? `${gya.toFixed(3)} billion years ago` : `${(gya * 1000).toFixed(1)} million years ago`}</text>
                <text x="150" y="180" textAnchor="middle" fill="var(--accent)" fontSize="12" fontWeight="600">{frac >= 0.9999 ? 'NOW — last second of 31 Dec' : `${(frac * 100).toFixed(1)}% through the year`}</text>
              </svg>
            </div>
            <div>
              <label className="field" htmlFor="cosmic-range">Scrub the cosmic year</label>
              <input id="cosmic-range" type="range" min={0} max={10000} value={Math.round(frac * 10000)}
                onChange={(e) => setFrac(Number(e.target.value) / 10000)} />
              <p role="status" aria-live="polite" style={{ fontFamily: 'var(--grotesk)', marginBottom: 12 }}>
                Cursor: <b>{dateStr}</b> · {passed.length} of {events.length} events have happened
                {next ? <> · next: <b>{next.label}</b> ({next.date})</> : <> · <b>you are here</b></>}
              </p>
              <div className="milestones" style={{ marginBottom: 16 }} aria-label="Jump to an event">
                {events.map((e) => (
                  <button key={e.label} type="button" className="chip" aria-pressed={Math.abs(frac - e.frac) < 1e-6} onClick={() => setFrac(e.frac)} style={{ padding: '6px 12px', fontSize: '.8rem' }}>
                    {e.label}
                  </button>
                ))}
              </div>
              <ul style={{ listStyle: 'none', display: 'grid', gap: 8, maxHeight: 320, overflowY: 'auto', paddingRight: 6 }}>
                {events.map((e) => {
                  const on = e.frac <= frac + 1e-9;
                  return (
                    <li key={e.label} style={{ opacity: on ? 1 : 0.45, borderLeft: `3px solid ${on ? 'var(--accent)' : 'var(--line)'}`, paddingLeft: 12 }}>
                      <b>{e.date}</b> — {e.label}. <span style={{ color: 'var(--ink2)' }}>{e.note}</span>
                    </li>
                  );
                })}
              </ul>
              <p className="small" style={{ marginTop: 14 }}>{data.note}</p>
            </div>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
