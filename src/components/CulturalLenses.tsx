import { useState } from 'react';
import { SectionHead, Reveal, Credit } from './shared';
import { commonsImg } from '../lib/time';
import data from '../data/cultures.json';

export default function CulturalLenses() {
  const [flipIdx, setFlipIdx] = useState(0);
  const [rouletteIdx, setRouletteIdx] = useState(0);
  const [placeIdx, setPlaceIdx] = useState(0);

  const activeFlip = data.flips[flipIdx];
  const activeInsecurity = data.roulette[rouletteIdx];
  const activePlace = activeInsecurity.places[placeIdx % activeInsecurity.places.length];

  const pickInsecurity = (idx: number) => {
    setRouletteIdx(idx);
    setPlaceIdx(0);
  };

  const spinRoulette = () => {
    setPlaceIdx((prev) => (prev + 1) % activeInsecurity.places.length);
  };

  return (
    <section id="cultures" className="chapter">
      <div className="wrap">
        <SectionHead
          kicker="Act II · Chapter 03 · Around the World"
          title={
            <>
              Same human,
              <br />
              <em>different map</em>
            </>
          }
          lede={data.intro}
          hint="Explore regional portraits, then compare ideas that flipped 180°"
        />

        <Reveal>
          <p className="culture-intro-note">{data.beautyIntro}</p>
        </Reveal>

        {/* Editorial magazine photography spread */}
        <div className="magazine-grid">
          {data.beautyRegions.map((item, i) => (
            <Reveal key={item.region} delay={(i % 3) * 60}>
              <article className="mag-figure">
                <div className="mag-photo-frame">
                  <img
                    src={commonsImg(item.photo.file, 800)}
                    alt={`${item.title} — ${item.region}`}
                    loading="lazy"
                  />
                  <div className="mag-photo-overlay">
                    <span className="mag-region">{item.region}</span>
                  </div>
                </div>
                <div className="mag-body">
                  <h3>{item.title}</h3>
                  <p className="mag-lens">{item.lens}</p>
                  <p className="mag-text">{item.text}</p>
                  <Credit photo={item.photo} />
                </div>
              </article>
            </Reveal>
          ))}
        </div>

        {/* Distinct Kintsugi Feature Band */}
        <Reveal>
          <article className="kintsugi-band">
            <div>
              <p className="eyebrow plain" style={{ color: '#f2be76' }}>
                {data.kintsugi.tag}
              </p>
              <h3>{data.kintsugi.title}</h3>
              <p>{data.kintsugi.text}</p>
              <Credit photo={data.kintsugi.photo} />
            </div>
            <img
              className="kintsugi-img"
              src={commonsImg(data.kintsugi.photo.file, 900)}
              alt="16th-century Korean Joseon tea bowl repaired with Japanese gold lacquer (kintsugi)"
              loading="lazy"
            />
          </article>
        </Reveal>

        {/* High-Contrast 180° Flips Comparison Board */}
        <Reveal delay={50}>
          <div className="flips-section">
            <div className="flips-head">
              <div>
                <p className="eyebrow">180° Inversions</p>
                <h3 style={{ marginTop: 10, fontSize: 'clamp(1.9rem, 3.6vw, 2.8rem)' }}>
                  Ideas that flipped <em>completely</em>
                </h3>
              </div>
              <p className="small" style={{ maxWidth: '42ch' }}>
                {data.flipsIntro}
              </p>
            </div>

            <div className="tab-strip" role="tablist" aria-label="Choose an idea that flipped across place or history">
              {data.flips.map((f, i) => (
                <button
                  key={f.id}
                  type="button"
                  className="tab-btn"
                  role="tab"
                  aria-selected={i === flipIdx}
                  onClick={() => setFlipIdx(i)}
                >
                  {f.topic}
                </button>
              ))}
            </div>

            <div className="flips-board stagefade" key={activeFlip.id}>
              <div className="flips-diptych">
                <div className="flip-col left">
                  <p className="eyebrow plain">Then / Here · {activeFlip.leftTitle}</p>
                  <h4>{activeFlip.leftLead}</h4>
                  <p>{activeFlip.leftText}</p>
                </div>

                <div className="flip-axis" aria-hidden="true">
                  <span className="flip-badge">180°</span>
                </div>

                <div className="flip-col right">
                  <p className="eyebrow plain dusk">Now / There · {activeFlip.rightTitle}</p>
                  <h4>{activeFlip.rightLead}</h4>
                  <p>{activeFlip.rightText}</p>
                </div>
              </div>

              <div className="flip-takeaway">
                <span className="flip-takeaway-label">Takeaway</span>
                <p className="flip-takeaway-text">{activeFlip.takeaway}</p>
              </div>
            </div>
          </div>
        </Reveal>

        {/* Interactive Birthplace Roulette */}
        <Reveal delay={70}>
          <div className="inquiry-box" style={{ marginTop: 44 }}>
            <div className="flips-head">
              <div>
                <p className="eyebrow plain sage">Interactive · Birthplace Roulette</p>
                <h3 style={{ marginTop: 8, fontSize: 'clamp(1.7rem, 3vw, 2.35rem)' }}>
                  Watch a modern insecurity <em>invert into a virtue</em>
                </h3>
              </div>
              <button type="button" className="btn subtle" onClick={spinRoulette}>
                Spin map & century ({placeIdx + 1}/{activeInsecurity.places.length}) ↻
              </button>
            </div>

            <p className="small" style={{ marginTop: 8, maxWidth: '58ch' }}>
              If your birthplace wrote your aesthetic and status rules, who wrote your insecurities?
              Pick one below and flip across places and eras.
            </p>

            <div className="chip-row" style={{ marginTop: 18 }} role="tablist" aria-label="Pick a modern insecurity">
              {data.roulette.map((item, i) => (
                <button
                  key={item.id}
                  type="button"
                  className="chip"
                  role="tab"
                  aria-selected={i === rouletteIdx}
                  onClick={() => pickInsecurity(i)}
                >
                  {item.insecurity}
                </button>
              ))}
            </div>

            <div
              key={`${activeInsecurity.id}-${placeIdx}`}
              className="stagefade"
              style={{
                marginTop: 22,
                display: 'grid',
                gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))',
                gap: 18,
              }}
            >
              <div
                style={{
                  padding: '20px 22px',
                  borderRadius: 'var(--radius)',
                  background: 'var(--bg)',
                  border: '1px solid var(--line)',
                }}
              >
                <p className="eyebrow plain">Today’s script</p>
                <p style={{ marginTop: 10, color: 'var(--ink-2)', fontSize: '0.95rem' }}>
                  {activeInsecurity.modernScript}
                </p>
              </div>

              <div
                style={{
                  padding: '20px 22px',
                  borderRadius: 'var(--radius)',
                  background: 'var(--sage-soft)',
                  border: '1px solid color-mix(in srgb, var(--sage) 40%, transparent)',
                }}
              >
                <p className="eyebrow plain sage">
                  {activePlace.where} · {activePlace.when}
                </p>
                <p
                  className="serif"
                  style={{
                    marginTop: 10,
                    fontSize: 'clamp(1.25rem, 2.2vw, 1.55rem)',
                    lineHeight: 1.32,
                    color: 'var(--ink)',
                  }}
                >
                  {activePlace.virtue}
                </p>
              </div>
            </div>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
