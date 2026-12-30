import { useTime } from '../context/TimeContext';
import { skyAt, commonsImg, lerp } from '../lib/time';

const STARS = [
  [12, 18, 1.3], [24, 32, 0.9], [37, 14, 1.5], [48, 26, 1.0], [63, 12, 1.2],
  [78, 22, 1.4], [88, 38, 1.0], [18, 52, 0.8], [32, 44, 1.1], [54, 19, 0.9],
  [71, 46, 1.2], [85, 16, 1.6], [92, 54, 1.0], [8, 36, 1.2], [44, 38, 0.8],
] as const;

export default function Hero() {
  const { t, setT } = useTime();
  const sky = skyAt(t);
  const age = Math.round(t * 90);
  const brightness = lerp(0.76, 1.06, Math.sin(Math.min(1, t * 1.12) * Math.PI) ** 1.15);
  const starOpacity = t < 0.14 ? lerp(0.65, 0, t / 0.14) : t > 0.7 ? lerp(0, 0.9, (t - 0.7) / 0.3) : 0;

  // Solar marker travels along the outer orbital bezel from dawn (-150°) to night (150°)
  const orbitDeg = lerp(-145, 145, t);
  const orbitRad = ((orbitDeg - 90) * Math.PI) / 180;
  const markerX = 200 + Math.cos(orbitRad) * 184;
  const markerY = 200 + Math.sin(orbitRad) * 184;

  return (
    <section className="hero" id="top">
      <div
        className="hero-sky"
        style={{
          background: `radial-gradient(ellipse 65% 55% at ${sky.sunX}% ${sky.sunY}%, ${sky.glow}, transparent 68%), linear-gradient(180deg, ${sky.top} 0%, ${sky.mid} 56%, ${sky.horizon} 100%)`,
        }}
        aria-hidden="true"
      />
      <svg
        className="hero-stars"
        viewBox="0 0 100 100"
        preserveAspectRatio="none"
        style={{ opacity: starOpacity }}
        aria-hidden="true"
      >
        {STARS.map(([cx, cy, r], i) => (
          <circle key={i} cx={cx} cy={cy} r={r * 0.16} fill="#faf6ef" opacity={0.75} />
        ))}
      </svg>
      <div className="hero-scrim" aria-hidden="true" />

      <div className="wrap">
        <div className="hero-grid">
          <div className="hero-copy">
            <p className="eyebrow">Interactive Exhibition · 4 Acts</p>
            <h1 className="hero-title">
              Through
              <br />
              <em>Time</em>
            </h1>
            <p className="hero-sub">
              How a human life, beauty, culture, habits, and planets change across the years — and
              which beliefs we only borrowed along the way.
            </p>
            <div className="hero-actions">
              <button
                type="button"
                className="btn hero-cta"
                onClick={() => {
                  setT(0.07);
                  document.getElementById('life')?.scrollIntoView({ behavior: 'smooth' });
                }}
              >
                Begin the Exhibition
                <span aria-hidden="true">↓</span>
              </button>
              <div className="hero-secondary-links">
                <a className="hero-link" href="#conditioning">
                  Borrowed or yours?
                </a>
                <a className="hero-link" href="#weeks">
                  Your life in weeks
                </a>
              </div>
            </div>
          </div>

          <div className="hero-plate">
            <div className="orbital-frame">
              <svg className="orbital-svg" viewBox="0 0 400 400" fill="none" aria-hidden="true">
                <circle cx="200" cy="200" r="184" stroke="rgba(246,241,232,0.18)" strokeWidth="1" />
                <circle
                  cx="200"
                  cy="200"
                  r="162"
                  stroke="rgba(246,241,232,0.14)"
                  strokeWidth="1"
                  strokeDasharray="2 7"
                />
                {[0, 45, 90, 135, 180, 225, 270, 315].map((deg) => {
                  const rad = (deg * Math.PI) / 180;
                  const x1 = 200 + Math.cos(rad) * 179;
                  const y1 = 200 + Math.sin(rad) * 179;
                  const x2 = 200 + Math.cos(rad) * 189;
                  const y2 = 200 + Math.sin(rad) * 189;
                  return (
                    <line
                      key={deg}
                      x1={x1}
                      y1={y1}
                      x2={x2}
                      y2={y2}
                      stroke="rgba(246,241,232,0.32)"
                      strokeWidth="1"
                    />
                  );
                })}
                <circle cx={markerX} cy={markerY} r="10" fill="rgba(242,190,118,0.25)" />
                <circle cx={markerX} cy={markerY} r="4.5" fill="#f2be76" />
              </svg>

              <div className="orbital-img-wrap">
                <img
                  src={commonsImg('Earthrise.jpg', 900)}
                  alt="Earthrise over the Moon, photographed by the Apollo 8 crew on 24 December 1968"
                  style={{
                    filter: `brightness(${brightness}) saturate(${lerp(0.86, 1.12, t)})`,
                  }}
                />
              </div>
            </div>

            <div className="hero-telemetry" role="status" aria-live="polite">
              <span>{sky.label.toUpperCase()}</span>
              <span aria-hidden="true">·</span>
              <b>{sky.clock}</b>
              <span aria-hidden="true">·</span>
              <span>AGE {age}</span>
            </div>

            <p className="hero-plate-credit">
              Plate 00 · Earthrise, Apollo 8, NASA (24 Dec 1968) · Public domain ·{' '}
              <a
                href="https://commons.wikimedia.org/wiki/File:Earthrise.jpg"
                target="_blank"
                rel="noreferrer"
              >
                Commons
              </a>
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
