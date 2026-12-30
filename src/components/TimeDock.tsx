import { useState } from 'react';
import { useTime } from '../context/TimeContext';
import { skyAt } from '../lib/time';

const STOPS = [
  { t: 0.06, label: 'Dawn' },
  { t: 0.24, label: 'Morning' },
  { t: 0.5, label: 'Midday' },
  { t: 0.78, label: 'Dusk' },
  { t: 0.98, label: 'Night' },
] as const;

/** Master Time Dock: dawn → night / birth → old age. Sleek, collapsible frosted-glass instrument. */
export default function TimeDock() {
  const { t, setT, playing, togglePlay, reduced } = useTime();
  const [minimized, setMinimized] = useState(false);
  const sky = skyAt(t);
  const age = Math.round(t * 90);

  const playIcon = playing ? (
    <svg width="12" height="12" viewBox="0 0 12 12" fill="none" aria-hidden="true">
      <rect x="2" y="1.5" width="2.8" height="9" rx="0.8" fill="currentColor" />
      <rect x="7.2" y="1.5" width="2.8" height="9" rx="0.8" fill="currentColor" />
    </svg>
  ) : (
    <svg width="12" height="12" viewBox="0 0 12 12" fill="none" aria-hidden="true">
      <path d="M3 1.8L10.2 6L3 10.2V1.8Z" fill="currentColor" />
    </svg>
  );

  if (minimized) {
    return (
      <div className="dock minimized" role="group" aria-label="Master time slider (minimized)">
        <div className="dock-row" style={{ gap: 8 }}>
          <button
            type="button"
            className="dock-play compact"
            onClick={togglePlay}
            disabled={reduced}
            aria-label={playing ? 'Pause time' : 'Play time'}
          >
            {playIcon}
          </button>
          <span className="dock-readout">
            <b>{sky.clock}</b>
            <span aria-hidden="true">·</span>
            <span>Age {age}</span>
          </span>
          <button
            type="button"
            className="dock-expand-btn"
            onClick={() => setMinimized(false)}
            aria-label="Expand time slider"
          >
            Time
            <svg width="10" height="10" viewBox="0 0 10 10" fill="none" aria-hidden="true">
              <path d="M2 6.5L5 3.5L8 6.5" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="dock" role="group" aria-label="Master time slider">
      <div className="dock-row">
        <button
          type="button"
          className="dock-play"
          onClick={togglePlay}
          disabled={reduced}
          aria-label={
            playing
              ? 'Pause time'
              : reduced
                ? 'Time playback disabled while reduced motion is on'
                : 'Play time from dawn to night'
          }
        >
          {playIcon}
        </button>

        <div className="dock-slider-col">
          <input
            type="range"
            className="solar-track"
            min={0}
            max={1000}
            value={Math.round(t * 1000)}
            onChange={(e) => setT(Number(e.target.value) / 1000)}
            aria-label="Time slider — scrub from dawn and birth to night and old age"
          />
          <div className="dock-stages">
            {STOPS.map((s) => (
              <button
                key={s.label}
                type="button"
                className={Math.abs(t - s.t) < 0.13 ? 'active' : undefined}
                onClick={() => setT(s.t)}
              >
                {s.label}
              </button>
            ))}
          </div>
        </div>

        <span className="dock-readout" aria-live="polite">
          <b className="dock-clock">{sky.clock}</b>
          <span className="dock-sep" aria-hidden="true">·</span>
          <span>Age {age}</span>
        </span>

        <button
          type="button"
          className="dock-toggle"
          onClick={() => setMinimized(true)}
          title="Collapse time dock"
          aria-label="Collapse time dock"
        >
          <svg width="12" height="12" viewBox="0 0 12 12" fill="none" aria-hidden="true">
            <path d="M2.5 4.5L6 8L9.5 4.5" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </button>
      </div>
    </div>
  );
}
