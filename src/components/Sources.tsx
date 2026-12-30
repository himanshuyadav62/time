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
                Sources & Credits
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
              Personal entries (birth dates, sealed letters, daily check-ins) stay strictly in your
              browser’s local storage and are never sent anywhere.
              <br />
              <span style={{ color: 'var(--ink-2)' }}>
                Through Time — crafted with React, Vite & TypeScript. Content lives in{' '}
                <code className="mono-num">src/data/*.json</code>.
              </span>
            </p>
          </div>
        </Reveal>
      </div>
    </footer>
  );
}
