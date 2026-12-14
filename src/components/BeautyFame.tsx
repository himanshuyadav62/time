import { SectionHead, Reveal, DragCompare } from './shared';
import beauty from '../data/beauty.json';

export default function BeautyFame() {
  return (
    <section id="beauty">
      <div className="wrap">
        <SectionHead kicker="02 · Beauty & fame" title={<>Famous faces,<br /><em>kept by time</em></>} lede={beauty.intro} />
        <Reveal>
          <div className="card" style={{ marginTop: 26, borderLeft: '4px solid var(--violet)' }}>
            <p className="tag" style={{ color: 'var(--violet)' }}>A note on standards</p>
            <p style={{ marginTop: 8 }}>{beauty.note}</p>
          </div>
        </Reveal>
        <div className="grid2" style={{ marginTop: 26 }}>
          {beauty.figures.map((f, i) => (
            <Reveal key={f.name} delay={(i % 2) * 90}>
              <article className="card">
                <h3>{f.name}</h3>
                <p className="small" style={{ marginBottom: 12 }}>{f.years} · {f.role}</p>
                <DragCompare before={f.young} after={f.old} initial={0.45} />
                <p style={{ marginTop: 12 }}>{f.caption}</p>
              </article>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}
