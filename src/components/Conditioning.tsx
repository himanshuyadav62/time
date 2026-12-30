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

  const selectDesire = (d: string) => {
    setDesire(d);
    setAnswers({});
  };

  return (
    <section id="conditioning">
      <div className="wrap">
        <SectionHead
          kicker="05 · Borrowed or yours?"
          title={<>Conditioning,<br /><em>presence & clarity</em></>}
          lede={data.intro}
          hint="Tap any belief card below to flip it open"
        />

        <div className="grid2" style={{ marginTop: 26 }}>
          {data.lenses.map((l, i) => (
            <Reveal key={l.thinker} delay={i * 80}>
              <article className="card" style={{ height: '100%', borderTop: `3px solid ${i === 0 ? 'var(--accent)' : 'var(--teal)'}` }}>
                <p className="tag" style={{ color: i === 0 ? 'var(--accent)' : 'var(--teal)' }}>{l.thinker}</p>
                <h3 style={{ marginTop: 6 }}>{l.title}</h3>
                <p>{l.summary}</p>
                <p style={{ marginTop: 12, paddingTop: 12, borderTop: '1px solid var(--line2)', color: 'var(--ink)', fontStyle: 'italic', fontFamily: 'var(--disp)', fontSize: '1.06rem' }}>
                  {l.keyIdea}
                </p>
              </article>
            </Reveal>
          ))}
        </div>

        <Reveal>
          <p className="small" style={{ marginTop: 32, marginBottom: 14 }}>{data.cardsIntro}</p>
          <div className="grid3">
            {data.cards.map((c) => {
              const isOpen = !!openIds[c.id];
              return (
                <button
                  key={c.id}
                  type="button"
                  className={`flip-card${isOpen ? ' open' : ''}`}
                  aria-expanded={isOpen}
                  onClick={() => toggle(c.id)}
                >
                  <div>
                    <p className="tag" style={{ color: isOpen ? 'var(--teal)' : 'var(--accent)' }}>{c.tag}</p>
                    <p style={{ fontFamily: 'var(--disp)', fontSize: '1.16rem', lineHeight: 1.3, color: 'var(--ink)', marginTop: 8 }}>
                      {c.belief}
                    </p>
                    {isOpen && (
                      <div className="stagefade" style={{ marginTop: 14, display: 'grid', gap: 10 }}>
                        <p style={{ fontSize: '.9rem', color: 'var(--ink2)' }}><b style={{ color: 'var(--accent)' }}>Where it came from:</b> {c.origin}</p>
                        <p style={{ fontSize: '.9rem', color: 'var(--ink)' }}><b style={{ color: 'var(--teal)' }}>Clear view:</b> {c.clarity}</p>
                      </div>
                    )}
                  </div>
                  <span className="flip-cue">{isOpen ? '▴ Hide reflection' : '▾ Question this belief'}</span>
                </button>
              );
            })}
          </div>
        </Reveal>

        <Reveal delay={60}>
          <div className="card" style={{ marginTop: 26 }}>
            <p className="tag" style={{ color: 'var(--violet)' }}>Interactive · 4-question reality check</p>
            <h3 style={{ marginTop: 6 }}>Is this desire truly yours?</h3>
            <p>{data.checkIntro}</p>

            <div className="chiprow" aria-label="Pick an example want to test">
              {data.sampleDesires.map((s) => (
                <button key={s} type="button" className="chip" aria-pressed={desire === s} onClick={() => selectDesire(s)} style={{ fontSize: '.84rem', padding: '6px 13px' }}>
                  {s}
                </button>
              ))}
            </div>

            <div style={{ maxWidth: 480, marginBottom: 18 }}>
              <label className="field" htmlFor="desire-input">Or type your own want / standard:</label>
              <input id="desire-input" type="text" value={desire} onChange={(e) => { setDesire(e.target.value); setAnswers({}); }} placeholder="e.g. Buying a bigger car" />
            </div>

            <div className="grid2">
              {data.questions.map((q, idx) => (
                <div key={q} style={{ background: 'var(--bg2)', padding: 14, borderRadius: 12, border: '1px solid var(--line2)' }}>
                  <p style={{ fontSize: '.95rem', color: 'var(--ink)', marginBottom: 10 }}><b>{idx + 1}.</b> {q}</p>
                  <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                    <button
                      type="button"
                      className="chip"
                      style={{ padding: '5px 12px', fontSize: '.82rem' }}
                      aria-pressed={answers[idx] === 'borrowed'}
                      onClick={() => setAnswers((p) => ({ ...p, [idx]: 'borrowed' }))}
                    >
                      Mostly borrowed / crowd
                    </button>
                    <button
                      type="button"
                      className="chip"
                      style={{ padding: '5px 12px', fontSize: '.82rem' }}
                      aria-pressed={answers[idx] === 'mine'}
                      onClick={() => setAnswers((p) => ({ ...p, [idx]: 'mine' }))}
                    >
                      Truly mine / peaceful
                    </button>
                  </div>
                </div>
              ))}
            </div>

            {answeredCount === data.questions.length && (
              <div className="stagefade" style={{ marginTop: 18, padding: 16, borderRadius: 14, border: '1px solid var(--teal)', background: 'color-mix(in srgb, var(--teal) 9%, var(--bg2))' }}>
                <p style={{ color: 'var(--ink)', fontWeight: 600 }}>
                  Reflection on “{desire || 'this want'}”:
                </p>
                <p style={{ marginTop: 4 }}>
                  {borrowedCount >= 3
                    ? 'Most of this looks like a borrowed script from your surroundings or era. You don’t have to fight it — simply seeing that it was handed to you already loosens its grip.'
                    : borrowedCount >= 1
                      ? 'Part of this is genuine, part of it carries outside pressure. Keep what genuinely brings depth, and drop the part you’re only doing for applause.'
                      : 'This sounds grounded in your own quiet clarity rather than crowd pressure — honour it without rushing past today.'}
                </p>
              </div>
            )}
          </div>
        </Reveal>
      </div>
    </section>
  );
}
