import { SectionHead, Reveal, DragCompare } from './shared';
import { commonsImg } from '../lib/time';
import data from '../data/world.json';

export default function WorldNow() {
  return (
    <section id="world">
      <div className="wrap">
        <SectionHead kicker="07 · The world, then & now" title={<>Everything changed<br /><em>within one lifetime</em></>} lede={data.intro} />

        <Reveal>
          <div style={{ marginTop: 30, maxWidth: 860, marginInline: 'auto' }}>
            <DragCompare before={data.flight.before} after={data.flight.after} caption={data.flight.caption} initial={0.5} />
          </div>
        </Reveal>

        <div className="grid2" style={{ marginTop: 26 }}>
          {data.milestones.map((m, i) => (
            <Reveal key={m.title} delay={(i % 2) * 80}>
              <article className="card">
                <p className="tag">{m.area}</p>
                <h3 style={{ marginTop: 6 }}>{m.title}</h3>
                <p>{m.text}</p>
                <p style={{ marginTop: 12, fontFamily: 'var(--grotesk)', fontWeight: 600, color: 'var(--accent)' }}>{m.fact}</p>
              </article>
            </Reveal>
          ))}
        </div>

        <Reveal>
          <div className="card" style={{ marginTop: 26 }}>
            <div className="grid2" style={{ alignItems: 'center' }}>
              <div>
                <p className="tag">Nature · the pale dot check</p>
                <h3 style={{ marginTop: 6 }}>From 6 billion kilometres away</h3>
                <p>
                  In 1990 NASA turned the Voyager 1 camera home from about 6 billion km. Everyone you love lived on that faint speck —
                  "a mote of dust suspended in a sunbeam" (Carl Sagan). Then-vs-now has a final zoom-out.
                </p>
                <p className="credit" style={{ marginTop: 10 }}>
                  Pale Blue Dot — Voyager 1, NASA, 6 June 1990 · Public domain ·{' '}
                  <a href="https://commons.wikimedia.org/wiki/File:Pale_Blue_Dot.png" target="_blank" rel="noreferrer">Commons file page</a>
                </p>
              </div>
              <img src={commonsImg('Pale Blue Dot.png', 900)} alt="Earth as a pale blue dot in a band of scattered sunlight, Voyager 1, 1990"
                style={{ borderRadius: 16, border: '1px solid var(--line)', width: '100%' }} loading="lazy" />
            </div>
          </div>
        </Reveal>

        <Reveal delay={60}>
          <div style={{ marginTop: 44 }}>
            <h3>Generations — launch windows</h3>
            <p className="lede" style={{ marginBottom: 18 }}>{data.generations.intro}</p>
            <div className="grid3">
              {data.generations.rows.map((g) => (
                <div className="card" key={g.name}>
                  <p className="tag">{g.born}</p>
                  <h3 style={{ fontSize: '1.25rem', marginTop: 6 }}>{g.name}</h3>
                  <p>{g.context}</p>
                </div>
              ))}
            </div>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
