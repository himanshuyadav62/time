import { SectionHead, Reveal, DragCompare } from './shared';
import { commonsImg } from '../lib/time';
import data from '../data/world.json';

export default function WorldNow() {
  return (
    <section id="world" className="chapter">
      <div className="wrap">
        <SectionHead
          kicker="Act III · Chapter 09 · World: Then & Now"
          title={
            <>
              How fast the world
              <br />
              <em>changed around us</em>
            </>
          }
          lede={data.intro}
          hint="Drag the curtain across 1903 Kitty Hawk → Today"
        />

        <Reveal>
          <div className="flight-stage">
            <DragCompare
              before={data.flight.before}
              after={data.flight.after}
              caption={data.flight.caption}
              initial={0.5}
              wide
            />
          </div>
        </Reveal>

        {/* Editorial Then → Now Data Contrast Strips */}
        <Reveal delay={50}>
          <div className="contrast-ledger" aria-label="Historical contrast strips">
            {data.milestones.map((m) => (
              <article className="contrast-row" key={m.title}>
                <div className="contrast-title">
                  <p className="eyebrow plain">{m.area}</p>
                  <h3>{m.title}</h3>
                </div>
                <div>
                  <span className="contrast-col-label">Then · {m.thenLabel}</span>
                  <p className="contrast-text">{m.then}</p>
                </div>
                <div className="contrast-arrow" aria-hidden="true">
                  →
                </div>
                <div>
                  <span className="contrast-col-label now">Now · {m.nowLabel}</span>
                  <p className="contrast-text now">{m.now}</p>
                </div>
              </article>
            ))}
          </div>
        </Reveal>

        {/* Pale Blue Dot Feature */}
        <Reveal>
          <article className="pale-dot-band">
            <div>
              <p className="eyebrow plain" style={{ color: '#f2be76' }}>
                Final Zoom-Out · 6 Billion km Away
              </p>
              <h3>A mote of dust in a sunbeam</h3>
              <p>
                In 1990 Voyager 1 turned its camera back toward home. Every person you love, every
                border, and every passing trend happened on that single speck of blue light — “a
                mote of dust suspended in a sunbeam” (Carl Sagan).
              </p>
              <p className="credit" style={{ marginTop: 14 }}>
                Pale Blue Dot — Voyager 1, NASA, 1990 · Public domain ·{' '}
                <a
                  href="https://commons.wikimedia.org/wiki/File:Pale_Blue_Dot.png"
                  target="_blank"
                  rel="noreferrer"
                >
                  Commons
                </a>
              </p>
            </div>
            <img
              src={commonsImg('Pale Blue Dot.png', 900)}
              alt="Earth photographed as a pale blue dot in a sunbeam by Voyager 1 in 1990"
              loading="lazy"
            />
          </article>
        </Reveal>

        {/* Generations Timeline Strip */}
        <Reveal delay={60}>
          <div className="generations-strip">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', gap: 16, flexWrap: 'wrap' }}>
              <div>
                <p className="eyebrow plain">Living Memory</p>
                <h3 style={{ marginTop: 6 }}>Generations at a glance</h3>
              </div>
              <p className="small" style={{ maxWidth: '44ch' }}>
                {data.generations.intro}
              </p>
            </div>

            <div className="gen-grid">
              {data.generations.rows.map((g) => (
                <div className="gen-item" key={g.name}>
                  <p className="eyebrow plain">{g.born}</p>
                  <h4>{g.name}</h4>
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
