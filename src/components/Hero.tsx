import { useTime } from '../context/TimeContext';
import { skyAt, commonsImg, lerp } from '../lib/time';

export default function Hero() {
  const { t, setT } = useTime();
  const sky = skyAt(t);
  const brightness = lerp(0.75, 1.05, Math.sin(Math.min(1, t * 1.12) * Math.PI) ** 1.2);
  return (
    <section className="hero" id="top">
      <div className="hero-sky" style={{ background: `linear-gradient(180deg, ${sky.top} 0%, ${sky.mid} 55%, ${sky.horizon} 100%)` }} aria-hidden="true" />
      <div className="wrap" style={{ position: 'relative' }}>
        <p className="kicker" style={{ justifyContent: 'center' }}>Interactive visual journey</p>
        <h1>Through <em>Time</em></h1>
        <p className="sub">
          See how a human life, beauty, culture, habits and planets change with time — and which beliefs we only borrowed along the way.
        </p>
        <img
          className="hero-orb"
          src={commonsImg('Earthrise.jpg', 900)}
          alt="Earthrise over the Moon, Apollo 8, 24 December 1968"
          style={{ filter: `brightness(${brightness}) saturate(${lerp(0.85, 1.12, t)})` }}
        />
        <p className="credit">Earthrise — Apollo 8 crew, NASA, 24 Dec 1968 · Public domain · <a href="https://commons.wikimedia.org/wiki/File:Earthrise.jpg" target="_blank" rel="noreferrer">Commons</a></p>
        <div>
          <span className="hero-clock" role="status" aria-live="polite">
            <span aria-hidden="true">{sky.label === 'Night' ? '☾' : '☀'}</span>
            <b>{sky.clock}</b><span>{sky.label}</span><span aria-hidden="true">·</span><span>age {Math.round(t * 90)}</span>
          </span>
        </div>
        <div style={{ maxWidth: 680, margin: '18px auto 0', display: 'flex', gap: 10, justifyContent: 'center', flexWrap: 'wrap' }}>
          <button type="button" className="btn primary" onClick={() => { setT(0.06); document.getElementById('life')?.scrollIntoView({ behavior: 'smooth' }); }}>
            ↓ Start the journey
          </button>
          <a className="btn" href="#cultures">Around the world</a>
          <a className="btn" href="#conditioning">Borrowed or yours?</a>
          <a className="btn" href="#weeks">My life in weeks</a>
        </div>
        <p className="scrollhint">Scroll down — or move the sun slider below ↓</p>
      </div>
    </section>
  );
}
