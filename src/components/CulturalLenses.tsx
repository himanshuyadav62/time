import { useState } from 'react';
import { SectionHead, Reveal, Credit } from './shared';
import { commonsImg } from '../lib/time';
import data from '../data/cultures.json';

export default function CulturalLenses() {
  const [flipIdx, setFlipIdx] = useState(0);
  const activeFlip = data.flips[flipIdx];

  return (
    <section id="cultures">
      <div className="wrap">
        <SectionHead
          kicker="03 · Around the world"
          title={<>Same human,<br /><em>different map</em></>}
          lede={data.intro}
          hint="Explore how beauty changes across regions, then tap a topic below to see ideas flip 180°"
        />

        <Reveal>
          <p style={{ color: 'var(--ink2)', marginTop: 22, maxWidth: '50em' }}>{data.beautyIntro}</p>
        </Reveal>

        <div className="grid3" style={{ marginTop: 20 }}>
          {data.beautyRegions.map((item, i) => (
            <Reveal key={item.region} delay={(i % 3) * 65}>
              <article className="card" style={{ height: '100%', display: 'flex', flexDirection: 'column' }}>
                <img
                  className="culture-img"
                  src={commonsImg(item.photo.file, 800)}
                  alt={`${item.title} — ${item.region}`}
                  loading="lazy"
                />
                <p className="tag">{item.region}</p>
                <h3 style={{ marginTop: 4 }}>{item.title}</h3>
                <p style={{ fontWeight: 600, color: 'var(--ink)', fontSize: '.92rem', marginBottom: 6 }}>{item.lens}</p>
                <p style={{ fontSize: '.93rem', flex: 1 }}>{item.text}</p>
                <Credit photo={item.photo} />
              </article>
            </Reveal>
          ))}
        </div>

        <Reveal>
          <div className="card" style={{ marginTop: 22 }}>
            <div className="grid2" style={{ alignItems: 'center' }}>
              <div>
                <p className="tag" style={{ color: 'var(--teal)' }}>{data.kintsugi.tag}</p>
                <h3 style={{ marginTop: 6 }}>{data.kintsugi.title}</h3>
                <p>{data.kintsugi.text}</p>
                <Credit photo={data.kintsugi.photo} />
              </div>
              <img
                src={commonsImg(data.kintsugi.photo.file, 900)}
                alt="16th-century tea bowl repaired with gold lacquer (kintsugi)"
                style={{ borderRadius: 14, border: '1px solid var(--line)', width: '100%', aspectRatio: '4/3', objectFit: 'cover' }}
                loading="lazy"
              />
            </div>
          </div>
        </Reveal>

        <Reveal delay={60}>
          <div style={{ marginTop: 42 }}>
            <h3>Ideas that flipped 180°</h3>
            <p className="small" style={{ marginBottom: 10 }}>{data.flipsIntro}</p>
            <div className="chiprow" role="tablist" aria-label="Choose an idea that flipped across place or history">
              {data.flips.map((f, i) => (
                <button
                  key={f.id}
                  type="button"
                  className="chip"
                  role="tab"
                  aria-selected={i === flipIdx}
                  aria-pressed={i === flipIdx}
                  onClick={() => setFlipIdx(i)}
                >
                  {f.topic}
                </button>
              ))}
            </div>

            <div className="card stagefade" key={activeFlip.id}>
              <div className="vs-box">
                <div style={{ background: 'var(--bg2)', padding: 18, borderRadius: 14, border: '1px solid var(--line2)' }}>
                  <p className="tag">{activeFlip.leftTitle}</p>
                  <h3 style={{ marginTop: 6, fontSize: '1.25rem' }}>{activeFlip.leftLead}</h3>
                  <p style={{ fontSize: '.95rem' }}>{activeFlip.leftText}</p>
                </div>
                <div className="vs-mid" aria-hidden="true">↔</div>
                <div style={{ background: 'var(--bg2)', padding: 18, borderRadius: 14, border: '1px solid var(--line2)' }}>
                  <p className="tag" style={{ color: 'var(--violet)' }}>{activeFlip.rightTitle}</p>
                  <h3 style={{ marginTop: 6, fontSize: '1.25rem' }}>{activeFlip.rightLead}</h3>
                  <p style={{ fontSize: '.95rem' }}>{activeFlip.rightText}</p>
                </div>
              </div>
              <p style={{ marginTop: 16, fontFamily: 'var(--disp)', fontStyle: 'italic', fontSize: '1.18rem', color: 'var(--ink)' }}>
                Takeaway: {activeFlip.takeaway}
              </p>
            </div>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
