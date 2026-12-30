import { SectionHead, Reveal, DragCompare } from './shared';
import beauty from '../data/beauty.json';

export default function BeautyFame() {
  return (
    <section id="beauty">
      <div className="wrap">
        <SectionHead
          kicker="02 · Beauty & fame"
          title={<>Famous faces,<br /><em>changed by years</em></>}
          lede={beauty.intro}
          hint="Drag the orange handle left ↔ right on any photo"
        />
        <div className="grid2" style={{ marginTop: 26 }}>
          {beauty.figures.map((f, i) => (
            <Reveal key={f.name} delay={(i % 2) * 80}>
              <article className="card">
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', gap: 10, flexWrap: 'wrap', marginBottom: 10 }}>
                  <h3 style={{ margin: 0 }}>{f.name}</h3>
                  <span className="small">{f.role} · {f.years}</span>
                </div>
                <DragCompare before={f.young} after={f.old} initial={0.48} />
                <p style={{ marginTop: 10 }}>{f.caption}</p>
              </article>
            </Reveal>
          ))}
        </div>
        <Reveal>
          <p className="small" style={{ marginTop: 18 }}>{beauty.note}</p>
        </Reveal>
      </div>
    </section>
  );
}
