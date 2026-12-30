import { useState } from 'react';
import { SectionHead, Reveal } from './shared';
import { useTime } from '../context/TimeContext';
import { commonsImg, mixHex, lerp, parseLocalDate, exactAgeYears, planetaryAge, fmt } from '../lib/time';
import data from '../data/planets.json';

function SunMorph({ epoch01 }: { epoch01: number }) {
  const t = epoch01;
  const radius =
    t < 0.4
      ? lerp(22, 46, t / 0.4)
      : t < 0.78
        ? lerp(46, 132, (t - 0.4) / 0.38)
        : lerp(132, 18, (t - 0.78) / 0.22);
  const color =
    t < 0.48
      ? '#ffd98a'
      : t < 0.78
        ? mixHex('#ffd98a', '#e85b3a', (t - 0.48) / 0.3)
        : '#eef2ff';

  const earthOrbitRx = 148;
  const earthOrbitRy = 52;
  const earthSwallowed = radius > 102;

  return (
    <svg
      viewBox="0 0 380 240"
      role="img"
      aria-label="The Sun evolving over billions of years alongside inner planetary orbits"
      style={{ width: '100%', maxWidth: 420, marginInline: 'auto', display: 'block' }}
    >
      <defs>
        <radialGradient id="sunmorph-core" cx="42%" cy="38%" r="68%">
          <stop offset="0%" stopColor="#ffffff" stopOpacity="0.96" />
          <stop offset="44%" stopColor={color} />
          <stop offset="100%" stopColor={color} stopOpacity="0.14" />
        </radialGradient>
        <radialGradient id="sunmorph-halo" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor={color} stopOpacity="0.34" />
          <stop offset="100%" stopColor={color} stopOpacity="0" />
        </radialGradient>
      </defs>

      {/* Background observatory grid rings */}
      <ellipse cx="190" cy="120" rx="84" ry="29" fill="none" stroke="rgba(244,238,228,0.14)" strokeDasharray="2 5" />
      <ellipse cx="190" cy="120" rx="116" ry="40" fill="none" stroke="rgba(244,238,228,0.16)" strokeDasharray="2 5" />
      <ellipse cx="190" cy="120" rx={earthOrbitRx} ry={earthOrbitRy} fill="none" stroke="rgba(244,238,228,0.24)" />

      {/* Outer corona glow */}
      <circle cx="190" cy="120" r={Math.min(165, radius * 1.65)} fill="url(#sunmorph-halo)" />

      {/* Sun sphere */}
      <circle cx="190" cy="120" r={radius} fill="url(#sunmorph-core)" style={{ transition: 'r 0.35s ease' }} />

      {/* Earth orbital marker */}
      <g opacity={earthSwallowed ? 0.35 : 0.95}>
        <circle cx={190 + earthOrbitRx} cy="120" r="4.5" fill={earthSwallowed ? '#ff8a5c' : '#74bba9'} />
        <text x={190 + earthOrbitRx - 4} y="106" textAnchor="end" fill="rgba(244,238,228,0.7)" fontSize="9.5" fontFamily="var(--mono)">
          EARTH
        </text>
      </g>
    </svg>
  );
}

export default function Planets() {
  const { birth, setBirth, setExampleBirth } = useTime();
  const [epoch, setEpoch] = useState(2);
  const [todayMax] = useState(() => new Date().toISOString().slice(0, 10));
  const birthDate = parseLocalDate(birth);
  const earthAge = birthDate ? exactAgeYears(birth) : null;
  const ev = data.timeline[epoch];

  return (
    <section id="planets" className="chapter band-alt">
      <div className="wrap">
        <SectionHead
          kicker="Act III · Chapter 08 · Planets & Deep Time"
          title={
            <>
              Our solar system,
              <br />
              <em>birth to finale</em>
            </>
          }
          lede={data.intro}
          hint="Scrub the Sun’s 10-billion-year life, then see your age on all eight worlds"
        />

        {/* Sun Evolution Observatory */}
        <Reveal>
          <div className="observatory-panel">
            <div className="observatory-grid">
              <div>
                <SunMorph epoch01={epoch / (data.timeline.length - 1)} />
              </div>
              <div>
                <div key={epoch} className="stagefade">
                  <p className="eyebrow plain" style={{ color: '#f2be76' }}>
                    {ev.when}
                  </p>
                  <h3>{ev.title}</h3>
                  <span className="obs-status">Earth · {ev.status}</span>
                  <p style={{ marginTop: 14 }}>{ev.text}</p>
                </div>

                <div style={{ marginTop: 22 }}>
                  <label className="field" htmlFor="epoch-range" style={{ color: 'var(--obs-muted)' }}>
                    Move through deep time
                  </label>
                  <input
                    id="epoch-range"
                    className="solar-track"
                    type="range"
                    min={0}
                    max={data.timeline.length - 1}
                    step={1}
                    value={epoch}
                    onChange={(e) => setEpoch(Number(e.target.value))}
                  />
                  <div className="obs-eras" aria-label="Jump to solar system era">
                    {data.timeline.map((t, i) => (
                      <button
                        key={t.title}
                        type="button"
                        className="obs-era-btn"
                        aria-pressed={i === epoch}
                        onClick={() => setEpoch(i)}
                      >
                        {t.when}
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </Reveal>

        {/* Shared Planetary Age Control Bar */}
        <Reveal delay={50}>
          <div className="planet-age-bar" id="planetary-age" style={{ scrollMarginTop: 84 }}>
            <div style={{ maxWidth: '48ch' }}>
              <p className="eyebrow plain">One Birthday · Eight Different Ages</p>
              <h3 style={{ marginTop: 6 }}>How old are you across the solar system?</h3>
              <p className="small" style={{ marginTop: 6 }}>
                A year is one orbit around the Sun. Enter a birth date — shared privately with{' '}
                <a href="#weeks">Life in Weeks</a> below — to see your age on every planet.
              </p>
            </div>
            <div className="planet-age-inputs">
              <div style={{ width: 210 }}>
                <label className="field" htmlFor="planet-birth">
                  Your birth date (local only)
                </label>
                <input
                  id="planet-birth"
                  type="date"
                  value={birth}
                  max={todayMax}
                  onChange={(e) => setBirth(e.target.value)}
                />
              </div>
              <button type="button" className="btn subtle" onClick={() => setExampleBirth(25)}>
                Try age 25
              </button>
            </div>
          </div>
        </Reveal>

        {/* 8-Planet Showcase with Orbital Scale Cues & Integrated Live Age */}
        <Reveal delay={70}>
          <div className="planet-grid">
            {data.planets.map((p) => {
              // Logarithmic diameter cue so small rocky worlds and gas giants both read cleanly
              const sizePct = Math.round(
                Math.min(100, Math.max(12, (Math.log10(p.diameterRatio * 4 + 1) / Math.log10(11.21 * 4 + 1)) * 100))
              );
              const ageVal = earthAge !== null ? planetaryAge(earthAge, p.period) : null;
              return (
                <article className="planet-card" key={p.name}>
                  <div className="planet-aperture">
                    <img
                      src={commonsImg(p.file, 500)}
                      alt={`${p.name} photographed by spacecraft or telescope`}
                      loading="lazy"
                    />
                  </div>
                  <div className="planet-head">
                    <h3>{p.name}</h3>
                    <span className="planet-period">{p.period} Earth yr</span>
                  </div>

                  {ageVal !== null ? (
                    <div className="planet-age-readout">
                      <b>{fmt(ageVal, p.period >= 10 ? 2 : 1)}</b>
                      <span>{p.name} yrs</span>
                    </div>
                  ) : (
                    <div className="planet-scale-bar" title={`Relative diameter: ${p.diameterRatio}× Earth`}>
                      <div className="planet-scale-fill" style={{ width: `${sizePct}%` }} />
                    </div>
                  )}

                  <p className="planet-blurb">{p.blurb}</p>
                  <p className="credit" style={{ marginTop: 12 }}>
                    {p.credit} · {p.licence}
                  </p>
                </article>
              );
            })}
          </div>
        </Reveal>
      </div>
    </section>
  );
}
