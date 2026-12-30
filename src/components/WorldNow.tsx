import { SectionHead, Reveal, DragCompare } from './shared';
import { commonsImg } from '../lib/time';
import data from '../data/world.json';

export default function WorldNow() {
  return (
    <section id="world">
      <div className="wrap">
        <SectionHead
          kicker="09 · The world, then & now"
          title={<>How fast the world<br /><em>changed around us</em></>}
          lede={data.intro}
          hint="Drag the handle across 1903 → Today"
        />

        <Reveal>
          <div style={{ marginTop: 26, maxWidth: 820, marginInline: 'auto' }}>
            <DragCompare before={data.flight.before} after={data.flight.after} caption={data.flight.caption} initial={0.5} />
          </div>
        </Reveal>

        <div className="grid2" style={{ marginTop: 24 }}>
          {data.milestones.map((m, i) => (
            <Reveal key={m.title} delay={(i % 2) * 70}>
              <article className="card">
                <p className="tag">{m.area}</p>
                <h3 style={{ marginTop: 6 }}>{m.title}</h3>
                <div className="then-now">
                  <div>
                    <span className="tn-label">{m.thenLabel}</span>
                    {m.then}
                  </div>
                  <div className="tn-arrow" aria-hidden="true">→</div>
                  <div>
                    <span className="tn-label">{m.nowLabel}</span>
                    {m.now}
                  </div>
                </div>
              </article>
            </Reveal>
          ))}
        </div>

        <Reveal>
          <div className="card" style={{ marginTop: 22 }}>
            <div className="grid2" style={{ alignItems: 'center' }}>
              <div>
                <p className="tag">Final zoom-out</p>
                <h3 style={{ marginTop: 6 }}>Earth from 6 billion km away</h3>
                <p>
                  In 1990 Voyager 1 looked back and took this photo. Every person you love, every war, and every trend happened on that tiny blue speck —
                  “a mote of dust suspended in a sunbeam” (Carl Sagan).
                </p>
                <p className="credit" style={{ marginTop: 10 }}>
                  Pale Blue Dot — Voyager 1, NASA, 1990 · Public domain ·{' '}
                  <a href="https://commons.wikimedia.org/wiki/File:Pale_Blue_Dot.png" target="_blank" rel="noreferrer">Commons</a>
                </p>
              </div>
              <img src={commonsImg('Pale Blue Dot.png', 900)} alt="Earth as a pale blue dot in a sunbeam, Voyager 1, 1990"
                style={{ borderRadius: 14, border: '1px solid var(--line)', width: '100%' }} loading="lazy" />
            </div>
          </div>
        </Reveal>

        <Reveal delay={60}>
          <div style={{ marginTop: 38 }}>
            <h3>Generations at a glance</h3>
            <p className="small" style={{ marginBottom: 16 }}>{data.generations.intro}</p>
            <div className="grid3">
              {data.generations.rows.map((g) => (
                <div className="card" key={g.name} style={{ padding: 18 }}>
                  <p className="tag">{g.born}</p>
                  <h3 style={{ fontSize: '1.15rem', marginTop: 4 }}>{g.name}</h3>
                  <p style={{ fontSize: '.92rem' }}>{g.context}</p>
                </div>
              ))}
            </div>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
