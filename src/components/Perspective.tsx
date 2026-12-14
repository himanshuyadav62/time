import { useState } from 'react';
import { SectionHead, Reveal } from './shared';
import data from '../data/perspectives.json';

const AGES = ['5', '20', '40', '70'] as const;

export default function Perspective() {
  const [topic, setTopic] = useState(0);
  const [age, setAge] = useState<(typeof AGES)[number]>('20');
  const cur = data.topics[topic];
  return (
    <section id="perspective">
      <div className="wrap">
        <SectionHead kicker="03 · Perspective" title={<>Same word,<br />four <em>different people</em></>} lede={data.intro} />
        <Reveal>
          <div className="chiprow" role="tablist" aria-label="Choose a topic">
            {data.topics.map((t, i) => (
              <button key={t.topic} type="button" className="chip" role="tab" aria-selected={i === topic} aria-pressed={i === topic} onClick={() => setTopic(i)}>
                {t.icon} {t.topic}
              </button>
            ))}
          </div>
          <div className="chiprow" role="tablist" aria-label="Choose an age" style={{ marginTop: 0 }}>
            {AGES.map((a) => (
              <button key={a} type="button" className="chip" role="tab" aria-selected={a === age} aria-pressed={a === age} onClick={() => setAge(a)}>
                Age {a}
              </button>
            ))}
          </div>
        </Reveal>
        <Reveal delay={80}>
          <div className="card stagefade" key={`${topic}-${age}`} style={{ padding: 'clamp(26px,5vw,52px)' }}>
            <p className="tag">{cur.topic} · at age {age}</p>
            <p className="persp-quote" style={{ marginTop: 14 }}>“{cur.views[age]}”</p>
            <div className="milestones" style={{ marginTop: 22 }} aria-label="All ages for this topic">
              {AGES.map((a) => (
                <button key={a} type="button" className="chip" aria-pressed={a === age} onClick={() => setAge(a)} style={{ padding: '6px 14px', fontSize: '.85rem' }}>
                  {a}: {cur.views[a].slice(0, 42)}…
                </button>
              ))}
            </div>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
