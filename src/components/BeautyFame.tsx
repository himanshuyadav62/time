import { SectionHead, Reveal, DragCompare } from './shared';
import beauty from '../data/beauty.json';

export default function BeautyFame() {
  return (
    <section id="beauty" className="chapter band-alt">
      <div className="wrap">
        <SectionHead
          kicker="Act I · Chapter 02 · Beauty & Fame"
          title={
            <>
              Famous faces,
              <br />
              <em>changed by years</em>
            </>
          }
          lede={beauty.intro}
          hint="Drag the vertical curtain across any portrait — or use arrow keys"
        />

        <div className="gallery-spread">
          {beauty.figures.map((f, i) => (
            <Reveal key={f.name} delay={(i % 2) * 80}>
              <article className="portrait-plate">
                <div className="portrait-plate-head">
                  <h3>{f.name}</h3>
                  <span className="portrait-years">
                    {f.role} · {f.years}
                  </span>
                </div>
                <DragCompare before={f.young} after={f.old} caption={f.caption} initial={0.48} />
              </article>
            </Reveal>
          ))}
        </div>

        <Reveal>
          <p className="gallery-footnote">{beauty.note}</p>
        </Reveal>
      </div>
    </section>
  );
}
