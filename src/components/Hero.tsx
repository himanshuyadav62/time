import { useTime } from '../context/TimeContext';
import { skyAt, commonsImg, lerp } from '../lib/time';

export default function Hero() {
  const { t, setT } = useTime();
  const sky = skyAt(t);
  const brightness = lerp(0.72, 1.05, Math.sin(Math.min(1, t * 1.12) * Math.PI) ** 1.2);
  return (
    <div className="hero" id="top">
      <div className="hero-sky" style={{ background: `linear-gradient(180deg, ${sky.top} 0%, ${sky.mid} 55%, ${sky.horizon} 100%)` }} aria-hidden="true" />
      <div className="wrap" style={{ position: 'relative' }}>
        <p className="kicker" style={{ justifyContent: 'center' }}>One slider · Every scale of time</p>
        <h1>Through <em>Time</em></h1>
        <p className="sub">
          How people, beauty, habits, planets and the whole world change as the years move.
          Everything on this page listens to a single sun — drag it below, or press play, and watch a day become a life.
        </p>
        <img
          className="hero-orb"
          src={commonsImg('Earthrise.jpg', 900)}
          alt="Earthrise over the Moon, Apollo 8, 24 December 1968"
          style={{ filter: `brightness(${brightness}) saturate(${lerp(0.8, 1.12, t)})` }}
        />
        <p className="credit">Earthrise — Apollo 8 crew, NASA, 24 December 1968 · Public domain · <a href="https://commons.wikimedia.org/wiki/File:Earthrise.jpg" target="_blank" rel="noreferrer">Commons file page</a></p>
        <div>
          <span className="hero-clock" role="status" aria-live="polite">
            <span aria-hidden="true">{sky.label === 'Night' ? '☾' : '☀'}</span>
            <b>{sky.clock}</b><span>{sky.label}</span><span aria-hidden="true">·</span><span>life age ≈ {Math.round(t * 90)}</span>
          </span>
        </div>
        <div style={{ maxWidth: 640, margin: '18px auto 0', display: 'flex', gap: 12, justifyContent: 'center', flexWrap: 'wrap' }}>
          <button type="button" className="btn primary" onClick={() => { setT(0); document.getElementById('life')?.scrollIntoView({ behavior: 'smooth' }); }}>
            ↓ Start at birth
          </button>
          <a className="btn" href="#weeks">Jump to: my weeks, counted</a>
        </div>
        <p className="scrollhint">Scroll — time does the rest ↓</p>
      </div>
    </div>
  );
}
