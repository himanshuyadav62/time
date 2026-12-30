import { useState } from 'react';
import { SectionHead, Reveal } from './shared';
import { useTime } from '../context/TimeContext';
import data from '../data/perspectives.json';

const AGES = ['5', '20', '40', '70'] as const;
type AgeKey = (typeof AGES)[number];

function closestAge(a: number): AgeKey {
  if (a < 13) return '5';
  if (a < 31) return '20';
  if (a < 56) return '40';
  return '70';
}

export default function Perspective() {
  const { t } = useTime();
  const [topic, setTopic] = useState(0);
  const [pickedAge, setPickedAge] = useState<AgeKey | null>('20');
  const sliderAge = closestAge(t * 90);
  const age = pickedAge ?? sliderAge;
  const ageIdx = AGES.indexOf(age);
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
              four <em>different ages</em>
            </>
          }
          lede={data.intro}
          hint="Choose a topic, then move along the age lens timeline"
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
              aria-pressed={pickedAge === null}
              onClick={() => setPickedAge(pickedAge === null ? age : null)}
              title="Automatically follow the master time slider"
            >
              <span aria-hidden="true">{pickedAge === null ? '●' : '○'}</span>
              Sync with sun slider
            </button>
          </div>

          <div className="age-timeline" role="tablist" aria-label="See this topic across four ages">
            <div className="age-timeline-track" aria-hidden="true">
              <div
                className="age-timeline-fill"
                style={{ width: `${(ageIdx / (AGES.length - 1)) * 100}%` }}
              />
            </div>

            {AGES.map((a, idx) => (
              <button
                key={a}
                type="button"
                className={`age-node${idx <= ageIdx ? ' passed' : ''}`}
                role="tab"
                aria-selected={a === age}
                onClick={() => setPickedAge(a)}
              >
                <span className="age-node-dot" aria-hidden="true" />
                <span className="age-node-num">Age {a}</span>
                <span className="age-node-word">{cur.keywords[a]}</span>
              </button>
            ))}
          </div>
        </Reveal>

        <Reveal delay={60}>
          <blockquote className="persp-stage stagefade" key={`${topic}-${age}`}>
            <span className="persp-quote-mark" aria-hidden="true">
              “
            </span>
            <p className="persp-quote">{cur.views[age]}</p>
            <footer className="persp-meta">
              {cur.topic} · At age {age} — {cur.keywords[age]}
            </footer>
          </blockquote>
        </Reveal>
      </div>
    </section>
  );
}
