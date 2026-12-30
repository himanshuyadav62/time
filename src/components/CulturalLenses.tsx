import { useState } from 'react';
import { SectionHead, Reveal, Credit } from './shared';
import { commonsImg } from '../lib/time';
import data from '../data/cultures.json';

export default function CulturalLenses() {
  const [flipIdx, setFlipIdx] = useState(0);
  const activeFlip = data.flips[flipIdx];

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
              alt="16th-century tea bowl repaired with gold lacquer (kintsugi)"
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
      </div>
    </section>
  );
}
