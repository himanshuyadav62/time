import { useState } from 'react';
import { SectionHead, Reveal } from './shared';
import data from '../data/conditioning.json';

export default function Conditioning() {
  const [openIds, setOpenIds] = useState<Record<string, boolean>>({ 'beauty-rule': true });
  const [desire, setDesire] = useState(data.sampleDesires[0]);
  const [answers, setAnswers] = useState<Record<number, 'borrowed' | 'mine'>>({});

  const toggle = (id: string) => setOpenIds((prev) => ({ ...prev, [id]: !prev[id] }));

  const answeredCount = Object.keys(answers).length;
  const borrowedCount = Object.values(answers).filter((v) => v === 'borrowed').length;
  const mineCount = Object.values(answers).filter((v) => v === 'mine').length;

  // Position on 0% (Borrowed from the crowd) → 100% (Truly yours)
  const spectrumPct = answeredCount === 0 ? 50 : Math.round((mineCount / answeredCount) * 100);

  const selectDesire = (d: string) => {
    setDesire(d);
    setAnswers({});
  };

  return (
    <section id="conditioning" className="chapter">
      <div className="wrap">
        <SectionHead
          kicker="Act II · Chapter 05 · Borrowed or Yours?"
          title={
            <>
              Conditioning,
              <br />
              <em>presence & clarity</em>
            </>
          }
          lede={data.intro}
          hint="Tap any belief card to reveal where it came from"
        />

        {/* Contemplative editorial lenses (hairline-separated, preserving "Inspired by" attribution) */}
        <Reveal>
          <div className="lenses-split">
            {data.lenses.map((l, i) => (
              <article
                key={l.thinker}
                className={`lens-column${i === 1 ? ' sage-accent' : ''}`}
              >
                <p className={`eyebrow plain${i === 1 ? ' sage' : ''}`}>{l.thinker}</p>
                <h3>{l.title}</h3>
                <p>{l.summary}</p>
                <p className="lens-takeaway">{l.keyIdea}</p>
              </article>
            ))}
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

        {/* Elevated 4-Question Reality Check with Visual Spectrum Meter */}
        <Reveal delay={60}>
          <div className="inquiry-box">
            <p className="eyebrow plain dusk">Interactive · 4-Question Reality Check</p>
            <h3 style={{ marginTop: 8, fontSize: 'clamp(1.8rem, 3.2vw, 2.5rem)' }}>
              Is this desire <em>truly yours?</em>
            </h3>
            <p className="lede" style={{ marginTop: 8 }}>
              {data.checkIntro}
            </p>

            <div className="chip-row" style={{ marginTop: 20 }} aria-label="Pick an example want to test">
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
                Or test your own want / standard
              </label>
              <input
                id="desire-input"
                type="text"
                value={desire}
                onChange={(e) => {
                  setDesire(e.target.value);
                  setAnswers({});
                }}
                placeholder="e.g. Buying a bigger car"
              />
            </div>

            <div className="inquiry-rows">
              {data.questions.map((q, idx) => (
                <div className="inquiry-row" key={q}>
                  <p className="inquiry-q">
                    <span className="inquiry-num">0{idx + 1}</span>
                    <span>{q}</span>
                  </p>
                  <div className="seg-pair" role="group" aria-label={`Answer for question ${idx + 1}`}>
                    <button
                      type="button"
                      className="seg-btn borrowed"
                      aria-pressed={answers[idx] === 'borrowed'}
                      onClick={() => setAnswers((p) => ({ ...p, [idx]: 'borrowed' }))}
                    >
                      Borrowed / crowd
                    </button>
                    <button
                      type="button"
                      className="seg-btn mine"
                      aria-pressed={answers[idx] === 'mine'}
                      onClick={() => setAnswers((p) => ({ ...p, [idx]: 'mine' }))}
                    >
                      Truly yours
                    </button>
                  </div>
                </div>
              ))}
            </div>

            {/* Visual Spectrum Meter */}
            <div className="spectrum-panel" aria-live="polite">
              <div className="spectrum-labels">
                <span className="left-lbl">← Borrowed from the crowd</span>
                <span className="mono-num" style={{ color: 'var(--muted)' }}>
                  {answeredCount} / {data.questions.length} answered
                </span>
                <span className="right-lbl">Truly yours →</span>
              </div>
              <div className="spectrum-bar" role="meter" aria-valuemin={0} aria-valuemax={100} aria-valuenow={spectrumPct} aria-label="Desire clarity spectrum">
                <div
                  className="spectrum-marker"
                  style={{
                    left: `${spectrumPct}%`,
                    opacity: answeredCount > 0 ? 1 : 0.35,
                  }}
                />
              </div>

              {answeredCount === data.questions.length ? (
                <div className="spectrum-reflection stagefade">
                  <p style={{ color: 'var(--ink)', fontWeight: 600 }}>
                    Reflection on “{desire || 'this want'}”:
                  </p>
                  <p style={{ marginTop: 6, color: 'var(--ink-2)' }}>
                    {borrowedCount >= 3
                      ? 'Most of this looks like a borrowed script from your surroundings or era. You don’t have to fight it — simply seeing that it was handed to you already loosens its grip.'
                      : borrowedCount >= 1
                        ? 'Part of this is genuine, part of it carries outside pressure. Keep what genuinely brings depth, and drop the part you’re only doing for applause.'
                        : 'This sounds grounded in your own quiet clarity rather than crowd pressure — honour it without rushing past today.'}
                  </p>
                </div>
              ) : (
                <p className="small" style={{ marginTop: 12 }}>
                  Answer all four questions above to place “{desire || 'this want'}” on the spectrum.
                </p>
              )}
            </div>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
