import { useEffect, useState } from 'react';
import { SectionHead, Reveal } from './shared';
import { commonsImg, mixHex, lerp, parseLocalDate, ageYears, planetaryAge, fmt } from '../lib/time';
import data from '../data/planets.json';

function SunMorph({ epoch01 }: { epoch01: number }) {
  const t = epoch01;
  // radius: protostar small → main sequence medium → red giant huge → white dwarf tiny
  const radius = t < 0.4 ? lerp(26, 52, t / 0.4) : t < 0.75 ? lerp(52, 168, (t - 0.4) / 0.35) : lerp(168, 22, (t - 0.75) / 0.25);
  const color = t < 0.5 ? '#ffd98a' : t < 0.78 ? mixHex('#ffd98a', '#ff5a3c', (t - 0.5) / 0.28) : '#f4f6ff';
  return (
    <svg viewBox="0 0 360 240" role="img" aria-label="The Sun at a different age" style={{ width: '100%', maxWidth: 420, marginInline: 'auto', display: 'block' }}>
      <defs>
        <radialGradient id="sunmorph" cx="42%" cy="38%" r="70%">
          <stop offset="0%" stopColor="#ffffff" stopOpacity="0.95" />
          <stop offset="45%" stopColor={color} />
          <stop offset="100%" stopColor={color} stopOpacity="0.25" />
        </radialGradient>
      </defs>
      {[0, 1, 2].map((i) => (
        <circle key={i} cx="180" cy="120" r={radius + 16 + i * 22} fill="none" stroke="var(--line)" strokeDasharray="2 6" opacity={0.8 - i * 0.2} />
      ))}
      <circle cx="180" cy="120" r={radius} fill="url(#sunmorph)" style={{ transition: 'r .3s ease' }} />
      <text x="180" y="232" textAnchor="middle" fill="var(--muted)" fontSize="13">Orbit rings shrink as the Sun swells — then the survivor planets drift outward (NASA).</text>
    </svg>
  );
}

export default function Planets() {
  const [epoch, setEpoch] = useState(2); // index into timeline
  const [birth, setBirth] = useState(() => localStorage.getItem('tt-birthdate') ?? '');
  useEffect(() => { if (birth) localStorage.setItem('tt-birthdate', birth); }, [birth]);
  const birthDate = parseLocalDate(birth);
  const earthAge = birthDate ? ageYears(birthDate) : null;
  const ev = data.timeline[epoch];

  return (
    <section id="planets">
      <div className="wrap">
        <SectionHead kicker="06 · Planets" title={<>One neighbourhood,<br /><em>4.6 billion years</em></>} lede={data.intro} />

        <Reveal>
          <div className="grid2" style={{ marginTop: 30, alignItems: 'center' }}>
            <div>
              <SunMorph epoch01={epoch / (data.timeline.length - 1)} />
            </div>
            <div>
              <div key={epoch} className="stagefade">
                <p className="tag">{ev.when}</p>
                <h3 style={{ fontSize: 'clamp(1.6rem,3vw,2.2rem)', marginTop: 6 }}>{ev.title}</h3>
                <p style={{ color: 'var(--ink2)' }}>{ev.text}</p>
              </div>
              <label className="field" htmlFor="epoch-range" style={{ marginTop: 18 }}>Scrub deep time — {ev.when}</label>
              <input id="epoch-range" type="range" min={0} max={data.timeline.length - 1} step={1} value={epoch}
                onChange={(e) => setEpoch(Number(e.target.value))} />
              <div className="milestones" aria-label="Timeline jumps">
                {data.timeline.map((t, i) => (
                  <button key={t.title} type="button" className="chip" aria-pressed={i === epoch} onClick={() => setEpoch(i)} style={{ padding: '6px 13px', fontSize: '.82rem' }}>{t.when}</button>
                ))}
              </div>
            </div>
          </div>
        </Reveal>

        <Reveal delay={60}>
          <div className="grid4" style={{ marginTop: 30 }}>
            {data.planets.map((p) => (
              <article className="card" key={p.name} style={{ textAlign: 'center' }}>
                <img className="planet-img" src={commonsImg(p.file, 500)} alt={`${p.name}, photographed by spacecraft or telescope`} loading="lazy" />
                <h3>{p.name}</h3>
                <p className="small">Year = {p.period} Earth years · Ø {p.diameterRatio}× Earth's</p>
                <div style={{ height: 7, borderRadius: 4, background: 'var(--line2)', margin: '10px 0', overflow: 'hidden' }} aria-hidden="true">
                  <div style={{ height: '100%', width: `${Math.min(100, (p.diameterRatio / 11.21) * 100)}%`, background: 'linear-gradient(90deg,var(--accent),var(--violet))' }} />
                </div>
                <p style={{ textAlign: 'left', fontSize: '.94rem' }}>{p.blurb}</p>
                <p className="credit" style={{ textAlign: 'left', marginTop: 8 }}>{p.credit} · {p.licence}</p>
              </article>
            ))}
          </div>
        </Reveal>

        <Reveal delay={60}>
          <div className="card" id="planetary-age" style={{ marginTop: 26, scrollMarginTop: 90 }}>
            <p className="tag">Extra · Your age on other planets</p>
            <h3 style={{ marginTop: 8 }}>One birthday, eight calendars</h3>
            <p style={{ maxWidth: '52em' }}>
              A "year" is one orbit. On Mercury your birthday comes every 88 Earth days; on Neptune, barely once in a lifetime.
              Enter a birth date (kept only in this browser) — the same date powers <a href="#weeks">Life in weeks</a> below.
            </p>
            <div style={{ maxWidth: 320, margin: '16px 0' }}>
              <label className="field" htmlFor="planet-birth">Birth date</label>
              <input id="planet-birth" type="date" value={birth} max={new Date().toISOString().slice(0, 10)} onChange={(e) => setBirth(e.target.value)} />
            </div>
            {earthAge === null ? (
              <p className="small">Pick a date to see your age on each planet.</p>
            ) : (
              <div className="grid4">
                {data.planets.map((p) => (
                  <div key={p.name} style={{ textAlign: 'center', padding: '12px 6px' }}>
                    <p className="stat-num" style={{ fontSize: '1.7rem' }}>{fmt(planetaryAge(earthAge, p.period), p.period >= 10 ? 2 : 1)}</p>
                    <p className="small">{p.name} years<br />(Earth age {earthAge})</p>
                  </div>
                ))}
              </div>
            )}
            <p className="small">Orbital periods from NASA's Planetary Fact Sheet (in Earth years). Ages use whole years — good enough for wonder, not for astrophysics exams.</p>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
