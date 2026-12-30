import { useState } from 'react';
import { SectionHead, Reveal } from './shared';
import { useTime } from '../context/TimeContext';
import data from '../data/perspectives.json';

const LENSES = ['5', '20', '40', '70', 'witness'] as const;
type LensKey = (typeof LENSES)[number];
type AgeKey = '5' | '20' | '40' | '70';

function closestAge(a: number): AgeKey {
  if (a < 13) return '5';
  if (a < 31) return '20';
  if (a < 56) return '40';
  return '70';
}

export default function Perspective() {
  const { t } = useTime();
  const [topic, setTopic] = useState(0);
  const [pickedLens, setPickedLens] = useState<LensKey | null>('20');
  const sliderAge = closestAge(t * 90);
  const lens: LensKey = pickedLens ?? sliderAge;
  const lensIdx = LENSES.indexOf(lens);
  const isWitness = lens === 'witness';
  const cur = data.topics[topic];

  return (
    <section id="perspective" className="chapter band-alt">
      <div className="wrap">
        <SectionHead
          kicker="Act II · Chapter 04 · Age & Perspective"
          title={
            <>
              Same word,
              <br />
              four ages <em>&amp; one witness</em>
            </>
          }
          lede={data.intro}
          hint="Choose a topic, move along the age lenses, or step back into Witness view"
          centered
        />

        <Reveal>
          <div className="persp-controls" role="tablist" aria-label="Choose a topic">
            {data.topics.map((item, i) => (
              <button
                key={item.topic}
                type="button"
                className="chip"
                role="tab"
                aria-selected={i === topic}
                onClick={() => setTopic(i)}
              >
                <span aria-hidden="true">{item.icon}</span>
                {item.topic}
              </button>
            ))}
            <button
              type="button"
              className="sync-toggle"
              aria-pressed={pickedLens === null}
              onClick={() => setPickedLens(pickedLens === null ? lens : null)}
              title="Automatically follow the master time slider"
            >
              <span aria-hidden="true">{pickedLens === null ? '●' : '○'}</span>
              Sync with sun slider
            </button>
          </div>

          <div
            className="age-timeline"
            role="tablist"
            aria-label="See this topic across four ages and Witness view"
            style={{ gridTemplateColumns: 'repeat(auto-fit, minmax(130px, 1fr))' }}
          >
            <div className="age-timeline-track" aria-hidden="true" style={{ left: '10%', right: '10%' }}>
              <div
                className="age-timeline-fill"
                style={{
                  width: `${(lensIdx / (LENSES.length - 1)) * 100}%`,
                  background: isWitness ? 'var(--sage)' : 'var(--accent)',
                }}
              />
            </div>

            {LENSES.map((l, idx) => {
              const witnessNode = l === 'witness';
              const selected = l === lens;
              return (
                <button
                  key={l}
                  type="button"
                  className={`age-node${idx <= lensIdx ? ' passed' : ''}`}
                  role="tab"
                  aria-selected={selected}
                  onClick={() => setPickedLens(l)}
                  style={
                    witnessNode && selected
                      ? {
                          background: 'var(--sage-soft)',
                          borderColor: 'var(--sage)',
                        }
                      : undefined
                  }
                >
                  <span
                    className="age-node-dot"
                    aria-hidden="true"
                    style={
                      witnessNode && selected
                        ? {
                            background: 'var(--sage)',
                            borderColor: 'var(--sage)',
                            boxShadow: '0 0 0 6px var(--sage-soft)',
                          }
                        : witnessNode
                          ? { borderColor: 'var(--sage)' }
                          : undefined
                    }
                  />
                  <span
                    className="age-node-num"
                    style={witnessNode ? { color: selected ? 'var(--sage)' : 'var(--muted)' } : undefined}
                  >
                    {witnessNode ? 'Witness' : `Age ${l}`}
                  </span>
                  <span className="age-node-word">{cur.keywords[l]}</span>
                </button>
              );
            })}
          </div>
        </Reveal>

        <Reveal delay={60}>
          <blockquote
            className="persp-stage stagefade"
            key={`${topic}-${lens}`}
            style={
              isWitness
                ? {
                    borderColor: 'color-mix(in srgb, var(--sage) 55%, var(--line))',
                  }
                : undefined
            }
          >
            <span
              className="persp-quote-mark"
              aria-hidden="true"
              style={isWitness ? { color: 'var(--sage)' } : undefined}
            >
              “
            </span>
            <p className="persp-quote">{cur.views[lens]}</p>
            <footer className="persp-meta" style={isWitness ? { color: 'var(--sage)' } : undefined}>
              {isWitness
                ? `${cur.topic} · Witness lens — ${cur.keywords.witness}`
                : `${cur.topic} · At age ${lens} — ${cur.keywords[lens]}`}
            </footer>
          </blockquote>
        </Reveal>
      </div>
    </section>
  );
}
