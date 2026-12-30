import { useMemo, useState } from 'react';
import { SectionHead, Reveal } from './shared';
import { useTime } from '../context/TimeContext';
import { commonsImg, mixHex, lerp, parseLocalDate, ageYears, planetaryAge, fmt } from '../lib/time';
import data from '../data/planets.json';

function SunMorph({ epoch01 }: { epoch01: number }) {
  const t = epoch01;
  const radius = t < 0.4 ? lerp(26, 52, t / 0.4) : t < 0.75 ? lerp(52, 155, (t - 0.4) / 0.35) : lerp(155, 22, (t - 0.75) / 0.25);
  const color = t < 0.5 ? '#ffd98a' : t < 0.78 ? mixHex('#ffd98a', '#ff5a3c', (t - 0.5) / 0.28) : '#f4f6ff';
  return (
    <svg viewBox="0 0 360 230" role="img" aria-label="The Sun changing over billions of years" style={{ width: '100%', maxWidth: 400, marginInline: 'auto', display: 'block' }}>
      <defs>
        <radialGradient id="sunmorph" cx="42%" cy="38%" r="70%">
          <stop offset="0%" stopColor="#ffffff" stopOpacity="0.95" />
          <stop offset="45%" stopColor={color} />
          <stop offset="100%" stopColor={color} stopOpacity="0.22" />
        </radialGradient>
      </defs>
      {[0, 1, 2].map((i) => (
        <circle key={i} cx="180" cy="115" r={radius + 15 + i * 20} fill="none" stroke="var(--line)" strokeDasharray="2 6" opacity={0.8 - i * 0.2} />
      ))}
      <circle cx="180" cy="115" r={radius} fill="url(#sunmorph)" style={{ transition: 'r .3s ease' }} />
    </svg>
  );
}

export default function Planets() {
  const { birth, setBirth, setExampleBirth } = useTime();
  const [epoch, setEpoch] = useState(2);
  const todayMax = useMemo(() => new Date().toISOString().slice(0, 10), []);
  const birthDate = parseLocalDate(birth);
  const earthAge = birthDate ? ageYears(birthDate) : null;
  const ev = data.timeline[epoch];

  return (
    <section id="planets">
      <div className="wrap">
        <SectionHead
          kicker="08 · Planets"
          title={<>Our solar system,<br /><em>birth to finale</em></>}
          lede={data.intro}
          hint="Tap a moment in deep time, or drag the slider"
        />

        <Reveal>
          <div className="card" style={{ marginTop: 26 }}>
            <div className="grid2" style={{ alignItems: 'center' }}>
              <div>
                <SunMorph epoch01={epoch / (data.timeline.length - 1)} />
              </div>
              <div>
                <div key={epoch} className="stagefade">
                  <p className="tag">{ev.when}</p>
                  <h3 style={{ fontSize: 'clamp(1.5rem,3vw,2.1rem)', marginTop: 4 }}>{ev.title}</h3>
                  <span className="status-pill">Earth: {ev.status}</span>
                  <p style={{ marginTop: 12 }}>{ev.text}</p>
                </div>
                <label className="field" htmlFor="epoch-range" style={{ marginTop: 16 }}>Move through deep time</label>
                <input id="epoch-range" type="range" min={0} max={data.timeline.length - 1} step={1} value={epoch}
                  onChange={(e) => setEpoch(Number(e.target.value))} />
                <div className="chiprow" style={{ margin: '10px 0 0' }} aria-label="Jump to solar system era">
                  {data.timeline.map((t, i) => (
                    <button key={t.title} type="button" className="chip" aria-pressed={i === epoch} onClick={() => setEpoch(i)} style={{ padding: '6px 12px', fontSize: '.8rem' }}>
                      {t.when}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </Reveal>

        <Reveal delay={60}>
          <div className="grid4" style={{ marginTop: 22 }}>
            {data.planets.map((p) => (
              <article className="card" key={p.name} style={{ textAlign: 'center', padding: 18 }}>
                <img className="planet-img" src={commonsImg(p.file, 500)} alt={`${p.name} photographed by spacecraft or telescope`} loading="lazy" />
                <h3>{p.name}</h3>
                <p className="small">1 year = {p.period} Earth yrs</p>
                <p style={{ textAlign: 'left', fontSize: '.9rem', marginTop: 8 }}>{p.blurb}</p>
                <p className="credit" style={{ textAlign: 'left', marginTop: 8 }}>{p.credit} · {p.licence}</p>
              </article>
            ))}
          </div>
        </Reveal>

        <Reveal delay={60}>
          <div className="card" id="planetary-age" style={{ marginTop: 22, scrollMarginTop: 84 }}>
            <p className="tag">Extra · Your age on other planets</p>
            <h3 style={{ marginTop: 6 }}>One birthday, eight different ages</h3>
            <p>A “year” is one lap around the Sun. On Mercury your birthday comes every 88 days; on Neptune, barely once in a lifetime.</p>
            <div style={{ display: 'flex', gap: 12, alignItems: 'end', flexWrap: 'wrap', margin: '16px 0' }}>
              <div style={{ flex: '0 1 240px' }}>
                <label className="field" htmlFor="planet-birth">Your birth date (stays in browser)</label>
                <input id="planet-birth" type="date" value={birth} max={todayMax} onChange={(e) => setBirth(e.target.value)} />
              </div>
              {!birthDate && (
                <button type="button" className="btn" onClick={() => setExampleBirth(25)}>Try example (age 25)</button>
              )}
            </div>
            {earthAge === null ? (
              <p className="small">Enter a birth date — or tap “Try example” — to see your age on all 8 planets. It also fills <a href="#weeks">Life in weeks</a> below.</p>
            ) : (
              <div className="grid4">
                {data.planets.map((p) => (
                  <div key={p.name} style={{ textAlign: 'center', padding: '10px 6px', background: 'var(--bg2)', borderRadius: 12, border: '1px solid var(--line2)' }}>
                    <p className="stat-num" style={{ fontSize: '1.65rem' }}>{fmt(planetaryAge(earthAge, p.period), p.period >= 10 ? 2 : 1)}</p>
                    <p className="small">{p.name} years</p>
                  </div>
                ))}
              </div>
            )}
          </div>
        </Reveal>
      </div>
    </section>
  );
}
