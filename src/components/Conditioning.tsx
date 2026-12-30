import { useMemo, useState } from 'react';
import { SectionHead, Reveal } from './shared';
import data from '../data/conditioning.json';

type ProbeId = (typeof data.probes)[number]['id'];

export default function Conditioning() {
  const [openIds, setOpenIds] = useState<Record<string, boolean>>({ 'beauty-rule': true });
  const [desire, setDesire] = useState(data.sampleDesires[0]);
  const [picks, setPicks] = useState<Partial<Record<ProbeId, string>>>({});

  const toggle = (id: string) => setOpenIds((prev) => ({ ...prev, [id]: !prev[id] }));

  const answeredCount = Object.keys(picks).length;
  const allAnswered = answeredCount === data.probes.length;

  const breakdown = useMemo(() => {
    let crowd = 0;
    let fear = 0;
    let joy = 0;
    for (const probe of data.probes) {
      const chosenId = picks[probe.id];
      const opt = probe.options.find((o) => o.id === chosenId);
      if (opt) {
        crowd += opt.weights.crowd;
        fear += opt.weights.fear;
        joy += opt.weights.joy;
      }
    }
    const sum = crowd + fear + joy;
    if (sum === 0) return { crowd: 34, fear: 33, joy: 33, hasData: false };
    const cPct = Math.round((crowd / sum) * 100);
    const fPct = Math.round((fear / sum) * 100);
    const jPct = Math.max(0, 100 - cPct - fPct);
    return { crowd: cPct, fear: fPct, joy: jPct, hasData: true };
  }, [picks]);

  const clarityTakeaway = useMemo(() => {
    if (!allAnswered) return null;
    if (breakdown.crowd >= breakdown.fear && breakdown.crowd >= breakdown.joy) {
      return 'Most of this want is powered by an imagined audience. You don’t have to fight it — simply noticing who handed you the scoreboard already loosens its hold.';
    }
    if (breakdown.fear >= breakdown.crowd && breakdown.fear >= breakdown.joy) {
      return 'This want is largely trying to patch an underlying sense of “not enough.” Even if you win it tomorrow, the ego will quietly move the finish line — rest comes from seeing the lack directly.';
    }
    if (breakdown.joy >= 55) {
      return 'This desire looks rooted in quiet intrinsic joy rather than applause or fear. Honour it gently — and enjoy the craft today without turning it into another race.';
    }
    return 'A genuine seed sits inside this want, wrapped in a layer of crowd expectation or urgency. Keep the quiet core and let the performance layer fall away.';
  }, [allAnswered, breakdown]);

  const selectDesire = (d: string) => {
    setDesire(d);
    setPicks({});
  };

  return (
    <section id="conditioning" className="chapter band-alt">
      <div className="wrap">
        <SectionHead
          kicker="Act II · Chapter 06 · Borrowed or Yours?"
          title={
            <>
              Conditioning,
              <br />
              <em>presence &amp; clarity</em>
            </>
          }
          lede={data.intro}
          hint="Explore three contemplative lenses, then X-ray a desire below"
        />

        {/* Three Contemplative Editorial Lenses: Acharya Prashant, Osho, Kabir */}
        <Reveal>
          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(270px, 1fr))',
              gap: 20,
              marginTop: 38,
            }}
          >
            {data.lenses.map((l) => {
              const accentColor =
                l.accent === 'sage'
                  ? 'var(--sage)'
                  : l.accent === 'dusk'
                    ? 'var(--dusk)'
                    : 'var(--accent)';
              const eyebrowMod = l.accent === 'sage' ? ' sage' : l.accent === 'dusk' ? ' dusk' : '';
              return (
                <article
                  key={l.id}
                  style={{
                    background: 'var(--surface)',
                    border: '1px solid var(--line)',
                    borderTop: `2px solid ${accentColor}`,
                    borderRadius: 'var(--radius)',
                    padding: '26px 24px',
                    display: 'flex',
                    flexDirection: 'column',
                    justifyContent: 'space-between',
                    gap: 16,
                  }}
                >
                  <div>
                    <p className={`eyebrow plain${eyebrowMod}`}>{l.thinker}</p>
                    <h3 style={{ marginTop: 10, fontSize: 'clamp(1.45rem, 2.2vw, 1.8rem)' }}>
                      {l.title}
                    </h3>
                    <p style={{ marginTop: 12, color: 'var(--ink-2)', fontSize: '0.93rem' }}>
                      {l.summary}
                    </p>
                  </div>
                  <p
                    className="lens-takeaway"
                    style={{
                      marginTop: 4,
                      borderLeftColor: accentColor,
                      fontSize: '1.14rem',
                    }}
                  >
                    {l.keyIdea}
                  </p>
                </article>
              );
            })}
          </div>
        </Reveal>

        {/* Interactive flip/reveal belief cards */}
        <Reveal>
          <div style={{ marginTop: 44 }}>
            <p className="small">{data.cardsIntro}</p>
            <div className="belief-grid">
              {data.cards.map((c) => {
                const isOpen = !!openIds[c.id];
                return (
                  <button
                    key={c.id}
                    type="button"
                    className={`belief-card${isOpen ? ' open' : ''}`}
                    aria-expanded={isOpen}
                    onClick={() => toggle(c.id)}
                  >
                    <div>
                      <p className={`eyebrow plain${isOpen ? ' sage' : ''}`}>{c.tag}</p>
                      <p className="belief-quote">{c.belief}</p>
                      {isOpen && (
                        <div className="belief-reveal stagefade">
                          <div className="belief-reveal-block">
                            <span className="belief-reveal-label origin">Where it came from</span>
                            <span style={{ color: 'var(--ink-2)' }}>{c.origin}</span>
                          </div>
                          <div className="belief-reveal-block">
                            <span className="belief-reveal-label clarity">Clear view</span>
                            <span style={{ color: 'var(--ink)' }}>{c.clarity}</span>
                          </div>
                        </div>
                      )}
                    </div>
                    <span className="belief-cue">
                      {isOpen ? 'Hide reflection ↑' : 'Examine this script →'}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        </Reveal>

        {/* The Mirror of Borrowed Desires — W = f(I) Desire X-Ray */}
        <Reveal delay={60}>
          <div className="inquiry-box">
            <p className="eyebrow plain dusk">Interactive · The Mirror of Borrowed Desires · W = f(I)</p>
            <h3 style={{ marginTop: 8, fontSize: 'clamp(1.8rem, 3.2vw, 2.5rem)' }}>
              X-ray an <em>“I want”</em>
            </h3>
            <p className="lede" style={{ marginTop: 8 }}>
              {data.xrayIntro}
            </p>

            <div className="chip-row" style={{ marginTop: 20 }} aria-label="Pick an example want to X-ray">
              {data.sampleDesires.map((s) => (
                <button
                  key={s}
                  type="button"
                  className="chip"
                  aria-pressed={desire === s}
                  onClick={() => selectDesire(s)}
                >
                  {s}
                </button>
              ))}
            </div>

            <div style={{ maxWidth: 480, marginTop: 18 }}>
              <label className="field" htmlFor="desire-input">
                Or type any want or standard you carry
              </label>
              <input
                id="desire-input"
                type="text"
                value={desire}
                onChange={(e) => {
                  setDesire(e.target.value);
                  setPicks({});
                }}
                placeholder="e.g. Moving to a bigger apartment"
              />
            </div>

            {/* 3 Non-Judgmental 3-Option Probes */}
            <div style={{ marginTop: 26, borderTop: '1px solid var(--line)' }}>
              {data.probes.map((probe) => (
                <div
                  key={probe.id}
                  style={{
                    padding: '20px 0',
                    borderBottom: '1px solid var(--line-soft)',
                  }}
                >
                  <p className="inquiry-q" style={{ marginBottom: 12 }}>
                    <span className="inquiry-num">{probe.num}</span>
                    <span>
                      <strong style={{ color: 'var(--ink)', fontWeight: 600 }}>{probe.name}:</strong>{' '}
                      {probe.question}
                    </span>
                  </p>
                  <div className="chip-row" role="group" aria-label={probe.name}>
                    {probe.options.map((opt) => {
                      const active = picks[probe.id] === opt.id;
                      return (
                        <button
                          key={opt.id}
                          type="button"
                          className="chip"
                          aria-pressed={active}
                          onClick={() => setPicks((prev) => ({ ...prev, [probe.id]: opt.id }))}
                        >
                          {opt.label}
                        </button>
                      );
                    })}
                  </div>
                </div>
              ))}
            </div>

            {/* Live SVG + Editorial X-Ray Breakdown */}
            <div className="spectrum-panel" aria-live="polite">
              <div
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'baseline',
                  gap: 12,
                  flexWrap: 'wrap',
                  marginBottom: 14,
                }}
              >
                <p className="eyebrow plain">
                  Desire X-Ray · “{desire || 'this want'}”
                </p>
                <span className="mono-num" style={{ fontSize: '0.72rem', color: 'var(--muted)' }}>
                  {answeredCount} / {data.probes.length} probes answered
                </span>
              </div>

              {/* SVG Stacked Layer X-Ray Diagram */}
              <svg
                viewBox="0 0 600 44"
                role="img"
                aria-label={`Desire breakdown: ${breakdown.crowd}% Crowd and Status, ${breakdown.fear}% Fear of Incompleteness, ${breakdown.joy}% Quiet Intrinsic Joy`}
                style={{
                  width: '100%',
                  height: 'auto',
                  display: 'block',
                  opacity: breakdown.hasData ? 1 : 0.35,
                  transition: 'opacity 0.25s ease',
                }}
              >
                <defs>
                  <clipPath id="xray-pill">
                    <rect x="0" y="8" width="600" height="24" rx="12" />
                  </clipPath>
                </defs>
                <g clipPath="url(#xray-pill)">
                  <rect
                    x="0"
                    y="8"
                    width={breakdown.crowd * 6}
                    height="24"
                    fill="var(--accent)"
                    style={{ transition: 'width 0.38s ease' }}
                  />
                  <rect
                    x={breakdown.crowd * 6}
                    y="8"
                    width={breakdown.fear * 6}
                    height="24"
                    fill="var(--dusk)"
                    style={{ transition: 'x 0.38s ease, width 0.38s ease' }}
                  />
                  <rect
                    x={(breakdown.crowd + breakdown.fear) * 6}
                    y="8"
                    width={breakdown.joy * 6}
                    height="24"
                    fill="var(--sage)"
                    style={{ transition: 'x 0.38s ease, width 0.38s ease' }}
                  />
                </g>
                <rect
                  x="0.5"
                  y="8.5"
                  width="599"
                  height="23"
                  rx="11.5"
                  fill="none"
                  stroke="var(--line)"
                />
              </svg>

              {/* 3-Layer Telemetry Readout */}
              <div
                style={{
                  marginTop: 16,
                  display: 'grid',
                  gridTemplateColumns: 'repeat(auto-fit, minmax(165px, 1fr))',
                  gap: 12,
                }}
              >
                <div style={{ paddingLeft: 12, borderLeft: '2px solid var(--accent)' }}>
                  <p className="mono-num" style={{ fontSize: '0.72rem', color: 'var(--accent)', textTransform: 'uppercase', letterSpacing: '0.08em' }}>
                    Crowd / Status
                  </p>
                  <p className="stat-display" style={{ fontSize: '1.8rem', marginTop: 4 }}>
                    {breakdown.hasData ? `${breakdown.crowd}%` : '—'}
                  </p>
                </div>
                <div style={{ paddingLeft: 12, borderLeft: '2px solid var(--dusk)' }}>
                  <p className="mono-num" style={{ fontSize: '0.72rem', color: 'var(--dusk)', textTransform: 'uppercase', letterSpacing: '0.08em' }}>
                    Fear of Incompleteness
                  </p>
                  <p className="stat-display" style={{ fontSize: '1.8rem', marginTop: 4 }}>
                    {breakdown.hasData ? `${breakdown.fear}%` : '—'}
                  </p>
                </div>
                <div style={{ paddingLeft: 12, borderLeft: '2px solid var(--sage)' }}>
                  <p className="mono-num" style={{ fontSize: '0.72rem', color: 'var(--sage)', textTransform: 'uppercase', letterSpacing: '0.08em' }}>
                    Quiet Intrinsic Joy
                  </p>
                  <p className="stat-display" style={{ fontSize: '1.8rem', marginTop: 4 }}>
                    {breakdown.hasData ? `${breakdown.joy}%` : '—'}
                  </p>
                </div>
              </div>

              {clarityTakeaway ? (
                <div className="spectrum-reflection stagefade">
                  <p style={{ color: 'var(--ink)', fontWeight: 600 }}>
                    Clarity note on “{desire || 'this want'}”:
                  </p>
                  <p style={{ marginTop: 6, color: 'var(--ink-2)' }}>{clarityTakeaway}</p>
                </div>
              ) : (
                <p className="small" style={{ marginTop: 14 }}>
                  Answer all three probes above to reveal the full X-ray of “{desire || 'this want'}”.
                </p>
              )}
            </div>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
