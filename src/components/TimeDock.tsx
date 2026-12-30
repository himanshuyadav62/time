import { useState } from 'react';
import { useTime } from '../context/TimeContext';
import { skyAt } from '../lib/time';

const STOPS = [
  { t: 0.06, label: 'Child · Dawn' },
  { t: 0.22, label: 'Youth · Morning' },
  { t: 0.5, label: 'Adult · Noon' },
  { t: 0.8, label: 'Old · Dusk' },
  { t: 0.98, label: 'Gone · Night' },
] as const;

/** The one master slider: dawn → night / birth → old age. Collapsible so reading stays uncluttered. */
export default function TimeDock() {
  const { t, setT, playing, togglePlay, reduced } = useTime();
  const [minimized, setMinimized] = useState(false);
  const sky = skyAt(t);
  const age = Math.round(t * 90);

  if (minimized) {
    return (
      <div className="dock minimized" role="group" aria-label="Master time slider (minimized)">
        <div className="dock-row">
          <button type="button" className="dock-play" style={{ width: 32, height: 32, fontSize: '.8rem' }} onClick={togglePlay} disabled={reduced}
            aria-label={playing ? 'Pause time' : 'Play time'}>
            {playing ? '❚❚' : '▶'}
          </button>
          <span className="dock-readout" style={{ display: 'inline' }}><b>{sky.clock}</b> · age {age}</span>
          <button type="button" className="btn" style={{ padding: '5px 12px', fontSize: '.8rem' }} onClick={() => setMinimized(false)}>
            Show slider ▲
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="dock" role="group" aria-label="Master time slider">
      <div className="dock-row">
        <button type="button" className="dock-play" onClick={togglePlay} disabled={reduced}
          aria-label={playing ? 'Pause time' : reduced ? 'Time playback paused (reduced motion)' : 'Play time: animate dawn to night'}>
          {playing ? '❚❚' : '▶'}
        </button>
        <input
          type="range" min={0} max={1000} value={Math.round(t * 1000)}
          onChange={(e) => setT(Number(e.target.value) / 1000)}
          aria-label="Time slider — move from dawn and birth toward night and old age"
        />
        <span className="dock-readout" aria-live="polite"><b>{sky.clock}</b> · age {age}</span>
        <button type="button" className="dock-mini-btn" onClick={() => setMinimized(true)} title="Minimize time slider" aria-label="Minimize time slider">
          ▾
        </button>
      </div>
      <div className="dock-labels">
        {STOPS.map((s) => (
          <button key={s.label} type="button" className={Math.abs(t - s.t) < 0.12 ? 'active' : undefined} onClick={() => setT(s.t)}>
            {s.label}
          </button>
        ))}
      </div>
    </div>
  );
}
