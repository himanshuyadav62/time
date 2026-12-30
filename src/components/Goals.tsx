import { useState } from 'react';
import { SectionHead, Reveal } from './shared';
import goals from '../data/goals.json';

export default function Goals() {
  const [sel, setSel] = useState(2);
  const g = goals.stages[sel];
  return (
    <section id="goals">
      <div className="wrap">
        <SectionHead
          kicker="06 · Goals & dreams"
          title={<>What a good day<br />means <em>at each age</em></>}
          lede={goals.intro}
          hint="Tap an age to compare daily goals with the bigger dream"
        />
        <Reveal>
          <div className="chiprow" role="tablist" aria-label="Choose an age">
            {goals.stages.map((s, i) => (
              <button key={s.label} type="button" className="chip" role="tab" aria-selected={i === sel} aria-pressed={i === sel} onClick={() => setSel(i)}>
                {s.label} · {s.shift}
              </button>
            ))}
          </div>
        </Reveal>
        <Reveal delay={60}>
          <div key={sel} className="grid2 stagefade">
            <div className="card">
              <p className="tag">Daily goals · {g.label}</p>
              <ul style={{ marginTop: 12, paddingLeft: 20, color: 'var(--ink2)', display: 'grid', gap: 10, fontSize: '1.02rem' }}>
                {g.daily.map((d) => <li key={d}>{d}</li>)}
              </ul>
            </div>
            <div className="card">
              <p className="tag">The dream underneath</p>
              <p className="persp-quote" style={{ marginTop: 12 }}>“{g.dream}”</p>
            </div>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
