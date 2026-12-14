import { Reveal } from './shared';
import sources from '../data/sources.json';

export default function Sources() {
  return (
    <footer id="sources">
      <div className="wrap">
        <Reveal>
          <h3>Sources & credits</h3>
          <p style={{ marginBottom: 18, maxWidth: '60em' }}>{sources.intro}</p>
          <ul className="src-list">
            {sources.facts.map((f) => (
              <li key={f.label}>
                <a href={f.url} target="_blank" rel="noreferrer">{f.label}</a>
                <br /><span className="small">Used for: {f.used}</span>
              </li>
            ))}
          </ul>
          <p className="small" style={{ marginTop: 18, maxWidth: '62em' }}>{sources.imagesNote}</p>
          <p className="small" style={{ marginTop: 22 }}>
            Personal data (birth dates, letters, streaks) is stored only in your browser's local storage and never sent anywhere.
            <br />Through Time — built with React, Vite & TypeScript. Content lives in <code>src/data/*.json</code> — add a story, a planet fact, or a photograph there and it appears here.
          </p>
        </Reveal>
      </div>
    </footer>
  );
}
