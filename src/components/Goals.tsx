import { useState } from 'react';
import { SectionHead, Reveal } from './shared';
import goals from '../data/goals.json';

export default function Goals() {
  const [sel, setSel] = useState(2);
  const g = goals.stages[sel];

  return (
    <section id="goals" className="chapter band-alt">
      <div className="wrap">
        <SectionHead
          kicker="Act IV · Chapter 14 · Goals & Dreams"
          title={
            <>
              What a good day
              <br />
              means <em>at each age</em>
            </>
          }
          lede={goals.intro}
          hint="Select an age horizon to compare daily focus with the deeper dream"
        />

        <Reveal>
          <div className="tab-strip" role="tablist" aria-label="Choose an age horizon">
            {goals.stages.map((s, i) => (
              <button
                key={s.label}
                type="button"
                className="tab-btn"
                role="tab"
                aria-selected={i === sel}
                onClick={() => setSel(i)}
              >
                <span>{s.label}</span>
                <span className="tab-meta">· {s.shift}</span>
              </button>
            ))}
          </div>
        </Reveal>

        <Reveal delay={60}>
          <div key={sel} className="horizon-split stagefade">
            <div>
              <p className="eyebrow plain">Daily Horizon · {g.label}</p>
              <ol className="daily-ledger">
                {g.daily.map((d, i) => (
                  <li key={d}>
                    <span className="idx">0{i + 1}</span>
                    <span>{d}</span>
                  </li>
                ))}
              </ol>
            </div>

            <div className="dream-panel">
              <p className="eyebrow plain">The Dream Underneath</p>
              <p className="dream-quote">“{g.dream}”</p>
              <p className="small">
                Chapter theme: <strong style={{ color: 'var(--ink)' }}>{g.shift}</strong>
              </p>
              <p
                className="small"
                style={{
                  marginTop: 14,
                  paddingTop: 14,
                  borderTop: '1px solid var(--line-soft)',
                  color: 'var(--muted)',
                }}
              >
                <strong style={{ color: 'var(--accent)' }}>Available today:</strong> Notice how
                Age 70’s good day — a walk, a call to an old friend, unhurried family news — needs
                no future promotion or permission to live this week.
              </p>
            </div>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
