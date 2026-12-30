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
  const cur = data.topics[topic];

  return (
    <section id="perspective">
      <div className="wrap">
        <SectionHead
          kicker="04 · Age & perspective"
          title={<>Same word,<br />four <em>different ages</em></>}
          lede={data.intro}
          hint="Pick a topic, then tap any age card below"
        />
        <Reveal>
          <div className="chiprow" role="tablist" aria-label="Choose a topic">
            {data.topics.map((item, i) => (
              <button
                key={item.topic}
                type="button"
                className="chip"
                role="tab"
                aria-selected={i === topic}
                aria-pressed={i === topic}
                onClick={() => setTopic(i)}
              >
                {item.icon} {item.topic}
              </button>
            ))}
            <button
              type="button"
              className="chip"
              aria-pressed={pickedAge === null}
              onClick={() => setPickedAge(pickedAge === null ? age : null)}
              title="Automatically match the bottom time slider"
            >
              ☀ Follow time slider
            </button>
          </div>

          <div className="age-strip" role="tablist" aria-label="See this topic across four ages">
            {AGES.map((a) => (
              <button
                key={a}
                type="button"
                className="age-step"
                role="tab"
                aria-selected={a === age}
                aria-pressed={a === age}
                onClick={() => setPickedAge(a)}
              >
                <div className="age-num">Age {a}</div>
                <div className="age-word">{cur.keywords[a]}</div>
              </button>
            ))}
          </div>
        </Reveal>

        <Reveal delay={60}>
          <div className="card stagefade" key={`${topic}-${age}`} style={{ marginTop: 18, padding: 'clamp(24px,4vw,44px)' }}>
            <p className="tag">{cur.topic} · at age {age} — {cur.keywords[age]}</p>
            <p className="persp-quote" style={{ marginTop: 12 }}>“{cur.views[age]}”</p>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
