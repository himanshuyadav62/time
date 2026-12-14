import { useTime } from '../context/TimeContext';
import { skyAt } from '../lib/time';

/** The one master slider: dawn → night / birth → old age. Drives hero sky, life figure & ambient wash. */
export default function TimeDock() {
  const { t, setT, playing, togglePlay, reduced } = useTime();
  const sky = skyAt(t);
  const age = Math.round(t * 90);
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
        <span className="dock-readout" aria-live="polite"><b>{sky.clock}</b> · {sky.label} · age {age}</span>
      </div>
      <div className="dock-labels" aria-hidden="true">
        <span>Birth · Dawn</span><span>Youth · Morning</span><span>Midlife · Noon</span><span>Old age · Dusk</span><span>Gone · Night</span>
      </div>
    </div>
  );
}
