import { Reveal } from './shared';
import sources from '../data/sources.json';

export default function Sources() {
  return (
    <footer id="sources" className="colophon">
      <div className="wrap">
        <Reveal>
          <div className="colophon-head">
            <div>
              <p className="eyebrow plain">Colophon · Verified References</p>
              <h3 style={{ marginTop: 8, fontSize: 'clamp(1.8rem, 3vw, 2.4rem)' }}>
                Sources &amp; Credits
              </h3>
            </div>
            <p className="small" style={{ maxWidth: '48ch' }}>
              {sources.intro}
            </p>
          </div>

          <ol className="src-grid">
            {sources.facts.map((f, i) => (
              <li className="src-item" key={f.label}>
                <span className="src-idx">{String(i + 1).padStart(2, '0')}</span>
                <div>
                  <a href={f.url} target="_blank" rel="noreferrer">
                    {f.label}
                  </a>
                  <p className="small" style={{ marginTop: 2 }}>
                    Used for: {f.used}
                  </p>
                </div>
              </li>
            ))}
          </ol>

          <div className="colophon-meta">
            <p className="small">{sources.imagesNote}</p>
            <p className="small">
              Personal entries — birth dates, sealed letters, and daily notes — stay strictly inside
              your own browser and are never transmitted or tracked.
            </p>
          </div>
        </Reveal>
      </div>
    </footer>
  );
}
