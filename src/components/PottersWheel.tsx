import { useCallback, useEffect, useId, useRef, useState, type KeyboardEvent, type MouseEvent, type PointerEvent } from 'react';
import { Reveal, SectionHead } from './shared';
import { useTime } from '../context/TimeContext';
import data from '../data/impermanence.json';
import '../styles/contemplative-chapters.css';

type ArtifactId = 'clay' | 'water' | 'millstones' | 'shawl';

type Ripple = {
  id: number;
  x: number;
  y: number;
  bornAt: number;
  seed: number;
};

const WATER_RIPPLE_LIFETIME_MS = 4600;
const STATIC_RIPPLES: Ripple[] = [
  { id: 1, x: 156, y: 186, bornAt: 0, seed: 0.25 },
  { id: 2, x: 268, y: 214, bornAt: 0, seed: 0.62 },
  { id: 3, x: 210, y: 156, bornAt: 0, seed: 0.45 },
];

function lerp(a: number, b: number, t: number): number {
  return a + (b - a) * t;
}

function clamp(v: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, v));
}

/* ============================================================================
   PLATE I — WET CLAY (Maati kahe kumhaar se)
   ============================================================================ */
function ClayPlate({ reduced }: { reduced: boolean }) {
  const sliderId = useId();
  const [shaping, setShaping] = useState(62);
  const [resting, setResting] = useState(false);
  const [wheelAngle, setWheelAngle] = useState(0);
  const draggingRef = useRef(false);
  const dragStartRef = useRef({ y: 0, startVal: 62 });
  const idleTimerRef = useRef<number | null>(null);

  const clearIdleTimer = useCallback(() => {
    if (idleTimerRef.current !== null) {
      window.clearTimeout(idleTimerRef.current);
      idleTimerRef.current = null;
    }
  }, []);

  const scheduleGentleSettle = useCallback(() => {
    clearIdleTimer();
    if (reduced) return;
    idleTimerRef.current = window.setTimeout(() => {
      setResting(true);
    }, 2600);
  }, [clearIdleTimer, reduced]);

  useEffect(() => () => clearIdleTimer(), [clearIdleTimer]);

  // Slow wheel rotation & gentle clay softening when resting
  useEffect(() => {
    if (reduced) return;
    let rafId = 0;
    let prev = performance.now();

    const tick = (now: number) => {
      const dt = Math.min((now - prev) / 1000, 0.08);
      prev = now;
      setWheelAngle((a) => (a + dt * 28) % 360);
      if (resting) {
        setShaping((val) => {
          const next = val - dt * 19;
          if (next <= 0.1) {
            setResting(false);
            return 0;
          }
          return next;
        });
      }
      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [reduced, resting]);

  const handlePointerDown = (e: PointerEvent<HTMLDivElement>) => {
    clearIdleTimer();
    setResting(false);
    draggingRef.current = true;
    dragStartRef.current = { y: e.clientY, startVal: shaping };
    e.currentTarget.setPointerCapture(e.pointerId);
  };

  const handlePointerMove = (e: PointerEvent<HTMLDivElement>) => {
    if (!draggingRef.current) return;
    const dy = dragStartRef.current.y - e.clientY;
    const next = clamp(dragStartRef.current.startVal + dy * 0.55, 0, 100);
    setShaping(next);
  };

  const handlePointerUp = () => {
    if (!draggingRef.current) return;
    draggingRef.current = false;
    if (shaping > 2) scheduleGentleSettle();
  };

  const handleRest = () => {
    clearIdleTimer();
    if (reduced) {
      setShaping(0);
      setResting(false);
    } else {
      setResting(true);
    }
  };

  const handleLift = () => {
    clearIdleTimer();
    setResting(false);
    setShaping(74);
  };

  // Sculpt parametric vessel profile from p in [0, 1]
  const p = clamp(shaping / 100, 0, 1);
  const cx = 210;
  const baseY = 228;
  const topY = lerp(196, 82, p);
  const baseHalf = lerp(66, 36, p);
  const bellyHalf = lerp(70, 58, p);
  const bellyY = lerp(212, 166, p);
  const neckHalf = lerp(42, 19, p);
  const neckY = lerp(201, 104, p);
  const rimHalf = lerp(20, 28, p);

  const vesselPath = [
    `M ${cx - baseHalf} ${baseY}`,
    `C ${cx - bellyHalf} ${baseY - 4}, ${cx - bellyHalf} ${bellyY + 12}, ${cx - bellyHalf * 0.92} ${bellyY}`,
    `C ${cx - bellyHalf * 0.84} ${lerp(bellyY, neckY, 0.55)}, ${cx - neckHalf} ${neckY + 14}, ${cx - neckHalf} ${neckY}`,
    `C ${cx - neckHalf} ${lerp(neckY, topY, 0.55)}, ${cx - rimHalf} ${topY + 6}, ${cx - rimHalf} ${topY}`,
    `L ${cx + rimHalf} ${topY}`,
    `C ${cx + rimHalf} ${topY + 6}, ${cx + neckHalf} ${lerp(neckY, topY, 0.55)}, ${cx + neckHalf} ${neckY}`,
    `C ${cx + neckHalf} ${neckY + 14}, ${cx + bellyHalf * 0.84} ${lerp(bellyY, neckY, 0.55)}, ${cx + bellyHalf * 0.92} ${bellyY}`,
    `C ${cx + bellyHalf} ${bellyY + 12}, ${cx + bellyHalf} ${baseY - 4}, ${cx + baseHalf} ${baseY}`,
    'Z',
  ].join(' ');

  const statusLabel =
    shaping < 8
      ? 'Raw earth'
      : resting
        ? 'Softening back to earth'
        : shaping > 72
          ? 'Shaped vessel'
          : 'Rising on the wheel';

  return (
    <div>
      <div
        className="pw-svg-frame pw-grabbable"
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        onPointerCancel={handlePointerUp}
      >
        <svg
          className="pw-svg"
          viewBox="0 0 420 300"
          role="img"
          aria-label={`Potter's wheel holding clay shaped to ${Math.round(shaping)} percent — ${statusLabel}`}
        >
          <defs>
            <radialGradient id="pw-clay-glow" cx="50%" cy="62%" r="55%">
              <stop offset="0%" stopColor="rgba(229, 164, 84, 0.22)" />
              <stop offset="100%" stopColor="rgba(11, 12, 18, 0)" />
            </radialGradient>
            <linearGradient id="pw-terracotta" x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stopColor="#6b3e26" />
              <stop offset="32%" stopColor="#b96d40" />
              <stop offset="56%" stopColor="#e09a63" />
              <stop offset="82%" stopColor="#8f4f2f" />
              <stop offset="100%" stopColor="#4f2c1b" />
            </linearGradient>
            <linearGradient id="pw-wheel-stone" x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stopColor="#1b1a20" />
              <stop offset="50%" stopColor="#2c2a32" />
              <stop offset="100%" stopColor="#16151b" />
            </linearGradient>
          </defs>

          <rect width="420" height="300" fill="url(#pw-clay-glow)" />

          {/* Architectural vertical height guide */}
          <line x1="56" y1="82" x2="56" y2="228" stroke="rgba(243,237,226,0.14)" strokeDasharray="2 4" />
          <circle cx="56" cy={topY} r="3" fill="#e5a454" />
          <text x="46" y="86" textAnchor="end" fill="rgba(243,237,226,0.42)" fontSize="8" fontFamily="var(--mono)">
            FORM
          </text>
          <text x="46" y="230" textAnchor="end" fill="rgba(243,237,226,0.42)" fontSize="8" fontFamily="var(--mono)">
            EARTH
          </text>

          {/* Potter's wheel pedestal & stone disc */}
          <rect x="196" y="242" width="28" height="34" rx="4" fill="#18171e" stroke="rgba(243,237,226,0.12)" />
          <ellipse cx={cx} cy="240" rx="116" ry="22" fill="#141319" stroke="rgba(243,237,226,0.14)" />
          <ellipse cx={cx} cy="233" rx="116" ry="22" fill="url(#pw-wheel-stone)" stroke="rgba(243,237,226,0.22)" />
          <ellipse cx={cx} cy="233" rx="88" ry="15" fill="none" stroke="rgba(243,237,226,0.1)" />

          {/* Subtle rotating wheel marker ticks */}
          {[0, 90, 180, 270].map((offset) => {
            const rad = ((wheelAngle + offset) * Math.PI) / 180;
            const x1 = cx + Math.cos(rad) * 92;
            const y1 = 233 + Math.sin(rad) * 16;
            const x2 = cx + Math.cos(rad) * 108;
            const y2 = 233 + Math.sin(rad) * 19;
            return (
              <line
                key={offset}
                x1={x1}
                y1={y1}
                x2={x2}
                y2={y2}
                stroke="rgba(242,190,118,0.34)"
                strokeWidth="1.2"
                strokeLinecap="round"
              />
            );
          })}

          {/* Contact shadow beneath clay */}
          <ellipse cx={cx} cy={baseY + 2} rx={baseHalf + 6} ry="8" fill="rgba(0,0,0,0.45)" />

          {/* Sculpted clay vessel silhouette */}
          <path d={vesselPath} fill="url(#pw-terracotta)" stroke="rgba(243,237,226,0.24)" strokeWidth="1" />

          {/* Fine throwing grooves across vessel body */}
          {[0.28, 0.5, 0.72].map((frac, idx) => {
            const ry = lerp(baseY - 6, topY + 12, frac);
            const hw = lerp(baseHalf * 0.92, rimHalf * 0.85, frac) + Math.sin(frac * Math.PI) * p * 12;
            return (
              <path
                key={idx}
                d={`M ${cx - hw} ${ry} Q ${cx} ${ry + 5} ${cx + hw} ${ry}`}
                fill="none"
                stroke="rgba(243,237,226,0.16)"
                strokeWidth="0.85"
                opacity={0.35 + p * 0.55}
              />
            );
          })}

          {/* Rim aperture */}
          <ellipse
            cx={cx}
            cy={topY}
            rx={rimHalf}
            ry={lerp(3, 6.5, p)}
            fill="#28160d"
            stroke="#f2be76"
            strokeOpacity={0.35 + p * 0.4}
            strokeWidth="1"
          />
        </svg>

        <div className="pw-canvas-caption">
          <span className="pw-canvas-pill">{statusLabel}</span>
          <span>Drag up or down on clay</span>
        </div>
      </div>

      <div className="pw-controls">
        <div>
          <div className="pw-slider-head">
            <label className="field" htmlFor={sliderId}>
              Shape the wet clay
            </label>
            <span className="pw-slider-val">{Math.round(shaping)}% form</span>
          </div>
          <input
            id={sliderId}
            type="range"
            min={0}
            max={100}
            value={Math.round(shaping)}
            onChange={(e) => {
              clearIdleTimer();
              setResting(false);
              setShaping(Number(e.target.value));
            }}
            onPointerUp={() => {
              if (shaping > 2) scheduleGentleSettle();
            }}
            aria-label="Shape the ceramic vessel from raw earth to tall form"
          />
        </div>

        <div className="pw-actions">
          <div className="pw-actions-group">
            <button
              type="button"
              className="btn primary"
              onClick={handleRest}
              disabled={shaping < 1 && !resting}
            >
              Let it rest
            </button>
            <button type="button" className="btn subtle" onClick={handleLift}>
              Lift vessel
            </button>
          </div>
          <p className="pw-hint">
            {reduced
              ? 'Reduced motion active — use the slider or buttons to shape and rest.'
              : 'Release the wheel or press “Let it rest” to watch the form soften back into earth.'}
          </p>
        </div>
      </div>
    </div>
  );
}

/* ============================================================================
   PLATE II — DAWN WATER (Paani kera budbuda)
   ============================================================================ */
function WaterPlate({ reduced }: { reduced: boolean }) {
  const [ripples, setRipples] = useState<Ripple[]>(() =>
    reduced ? STATIC_RIPPLES : [{ id: 1, x: 210, y: 196, bornAt: performance.now(), seed: 0.4 }]
  );
  const [now, setNow] = useState(() => performance.now());
  const nextIdRef = useRef(10);

  const spawnAt = useCallback(
    (x: number, y: number) => {
      const clampedX = clamp(x, 44, 376);
      const clampedY = clamp(y, 128, 268);
      const id = nextIdRef.current++;
      const seed = ((id * 37) % 100) / 100;
      const t = performance.now();
      setRipples((prev) => {
        const next = [...prev, { id, x: clampedX, y: clampedY, bornAt: t, seed }];
        return next.slice(reduced ? -4 : -8);
      });
    },
    [reduced]
  );

  const dropAccessibleRipple = useCallback(() => {
    const step = nextIdRef.current;
    const x = 96 + ((step * 73) % 228);
    const y = 148 + ((step * 41) % 104);
    spawnAt(x, y);
  }, [spawnAt]);

  useEffect(() => {
    if (reduced) return;
    let rafId = 0;

    const tick = (t: number) => {
      setNow(t);
      setRipples((prev) => {
        const alive = prev.filter((r) => t - r.bornAt < WATER_RIPPLE_LIFETIME_MS);
        return alive.length === prev.length ? prev : alive;
      });
      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [reduced]);

  // Occasional serene ambient ripple if the surface is empty
  useEffect(() => {
    if (reduced) return;
    const timer = window.setInterval(() => {
      setRipples((prev) => {
        if (prev.length > 0) return prev;
        const id = nextIdRef.current++;
        const seed = ((id * 29) % 100) / 100;
        return [
          {
            id,
            x: 130 + ((id * 67) % 160),
            y: 162 + ((id * 31) % 78),
            bornAt: performance.now(),
            seed,
          },
        ];
      });
    }, 3200);
    return () => window.clearInterval(timer);
  }, [reduced]);

  const handleCanvasClick = (e: MouseEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const x = ((e.clientX - rect.left) / rect.width) * 420;
    const y = ((e.clientY - rect.top) / rect.height) * 300;
    spawnAt(x, y);
  };

  const handleCanvasKeyDown = (e: KeyboardEvent<HTMLDivElement>) => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      dropAccessibleRipple();
    }
  };

  return (
    <div>
      <div
        className="pw-svg-frame pw-interactive"
        role="button"
        tabIndex={0}
        onClick={handleCanvasClick}
        onKeyDown={handleCanvasKeyDown}
        aria-label="Calm dawn water surface. Activate or click anywhere to drop a ripple and watch bubbles rise and fade."
      >
        <svg className="pw-svg" viewBox="0 0 420 300" aria-hidden="true">
          <defs>
            <linearGradient id="pw-dawn-sky" x1="0%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stopColor="#090b14" />
              <stop offset="56%" stopColor="#171b2d" />
              <stop offset="88%" stopColor="#3c2b26" />
              <stop offset="100%" stopColor="#7a4f30" />
            </linearGradient>
            <linearGradient id="pw-dawn-water" x1="0%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stopColor="#262022" />
              <stop offset="28%" stopColor="#121622" />
              <stop offset="100%" stopColor="#090b11" />
            </linearGradient>
            <radialGradient id="pw-horizon-glow" cx="50%" cy="0%" r="65%">
              <stop offset="0%" stopColor="rgba(242, 190, 118, 0.32)" />
              <stop offset="100%" stopColor="rgba(242, 190, 118, 0)" />
            </radialGradient>
          </defs>

          {/* Dawn sky & water split */}
          <rect x="0" y="0" width="420" height="108" fill="url(#pw-dawn-sky)" />
          <rect x="0" y="108" width="420" height="192" fill="url(#pw-dawn-water)" />
          <rect x="0" y="108" width="420" height="90" fill="url(#pw-horizon-glow)" />

          {/* Horizon hairline */}
          <line x1="0" y1="108" x2="420" y2="108" stroke="rgba(242,190,118,0.42)" strokeWidth="0.9" />

          {/* Dawn star (taara parbhaat) */}
          <g opacity="0.85">
            <circle cx="312" cy="46" r="2.2" fill="#faf6ef" />
            <circle cx="312" cy="46" r="8" fill="rgba(242,190,118,0.16)" />
            <line x1="302" y1="46" x2="322" y2="46" stroke="rgba(242,190,118,0.45)" strokeWidth="0.7" />
            <line x1="312" y1="36" x2="312" y2="56" stroke="rgba(242,190,118,0.45)" strokeWidth="0.7" />
          </g>

          {/* Subtle still-water sheen lines */}
          {[132, 166, 208, 250].map((y, i) => (
            <line
              key={y}
              x1={60 + i * 24}
              y1={y}
              x2={360 - i * 24}
              y2={y}
              stroke="rgba(243,237,226,0.06)"
              strokeWidth="0.8"
            />
          ))}

          {/* Concentric ripples & rising dawn bubbles */}
          {ripples.map((r) => {
            const age = reduced ? 0.42 : clamp((now - r.bornAt) / WATER_RIPPLE_LIFETIME_MS, 0, 1);
            const fade = reduced ? 0.72 : Math.sin(age * Math.PI);
            const rx1 = 10 + age * 76;
            const ry1 = 3.5 + age * 22;
            const rx2 = 4 + age * 46;
            const ry2 = 1.6 + age * 13;

            const bubbles = [
              { dx: -10 + r.seed * 8, rise: 18 + age * 34, rad: 3.4 - age * 1.1 },
              { dx: 8 - r.seed * 6, rise: 10 + age * 46, rad: 2.5 - age * 0.8 },
              { dx: 1 + r.seed * 10, rise: 6 + age * 26, rad: 1.9 - age * 0.5 },
            ];

            return (
              <g key={r.id}>
                <ellipse
                  cx={r.x}
                  cy={r.y}
                  rx={rx1}
                  ry={ry1}
                  fill="none"
                  stroke="#f2be76"
                  strokeOpacity={fade * 0.52}
                  strokeWidth="1.1"
                />
                <ellipse
                  cx={r.x}
                  cy={r.y}
                  rx={rx2}
                  ry={ry2}
                  fill="none"
                  stroke="#74bba9"
                  strokeOpacity={fade * 0.36}
                  strokeWidth="0.9"
                />
                {bubbles.map((b, bi) => {
                  const by = r.y - b.rise;
                  const br = Math.max(0.9, b.rad);
                  return (
                    <g key={bi} opacity={fade * 0.9}>
                      <circle
                        cx={r.x + b.dx}
                        cy={by}
                        r={br}
                        fill="rgba(242,190,118,0.16)"
                        stroke="#f2be76"
                        strokeWidth="0.85"
                      />
                      <circle cx={r.x + b.dx - br * 0.3} cy={by - br * 0.3} r={br * 0.25} fill="#faf6ef" />
                    </g>
                  );
                })}
              </g>
            );
          })}
        </svg>

        <div className="pw-canvas-caption">
          <span className="pw-canvas-pill">Tap anywhere on water</span>
          <span>Taara Parbhaat · Dawn Star</span>
        </div>
      </div>

      <div className="pw-controls">
        <div className="pw-actions">
          <div className="pw-actions-group">
            <button type="button" className="btn primary" onClick={dropAccessibleRipple}>
              Drop a ripple
            </button>
            {ripples.length > 0 && (
              <button type="button" className="btn subtle" onClick={() => setRipples([])}>
                Still the surface
              </button>
            )}
          </div>
          <p className="pw-hint">
            Each bubble catches morning light for a breath and returns cleanly to the water.
          </p>
        </div>
      </div>
    </div>
  );
}

/* ============================================================================
   PLATE III — TWO MILLSTONES (Chaaki chalti dekhi kai)
   ============================================================================ */
function MillstonesPlate({ reduced, millWords }: { reduced: boolean; millWords: string[] }) {
  const [turning, setTurning] = useState(!reduced);
  const [angle, setAngle] = useState(18);

  useEffect(() => {
    if (reduced || !turning) return;
    let rafId = 0;
    let prev = performance.now();

    const tick = (now: number) => {
      const dt = Math.min((now - prev) / 1000, 0.08);
      prev = now;
      setAngle((a) => (a + dt * 15) % 360);
      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [reduced, turning]);

  const cx = 210;
  const cy = 150;

  return (
    <div>
      <div className="pw-svg-frame">
        <svg
          className="pw-svg"
          viewBox="0 0 420 300"
          role="img"
          aria-label="Geometric hand millstones turning slowly while empires, titles, trends, and applause dissolve into dust around a still golden center spindle"
        >
          <defs>
            <radialGradient id="pw-mill-glow" cx="50%" cy="50%" r="55%">
              <stop offset="0%" stopColor="rgba(242, 190, 118, 0.24)" />
              <stop offset="42%" stopColor="rgba(229, 164, 84, 0.05)" />
              <stop offset="100%" stopColor="rgba(11, 12, 18, 0)" />
            </radialGradient>
          </defs>

          <rect width="420" height="300" fill="url(#pw-mill-glow)" />

          {/* Drifting fine dust specks emerging around outer mill rim */}
          {Array.from({ length: 24 }, (_, i) => {
            const baseDeg = i * 15 + (angle * 0.45);
            const rad = (baseDeg * Math.PI) / 180;
            const dist = 104 + ((i * 11) % 24);
            const x = cx + Math.cos(rad) * dist;
            const y = cy + Math.sin(rad) * dist;
            return (
              <circle
                key={i}
                cx={x}
                cy={y}
                r={i % 3 === 0 ? 1.5 : 0.9}
                fill="#e5a454"
                opacity={0.18 + ((i % 4) * 0.12)}
              />
            );
          })}

          {/* Stationary lower millstone */}
          <circle cx={cx} cy={cy} r="102" fill="#17161d" stroke="rgba(243,237,226,0.2)" strokeWidth="1.2" />
          <circle cx={cx} cy={cy} r="95" fill="none" stroke="rgba(243,237,226,0.08)" strokeDasharray="3 5" />

          {/* Turning upper millstone */}
          <g transform={`rotate(${angle} ${cx} ${cy})`}>
            <circle cx={cx} cy={cy} r="84" fill="#201e27" stroke="rgba(243,237,226,0.26)" strokeWidth="1.2" />
            {Array.from({ length: 12 }, (_, i) => {
              const rad = (i * 30 * Math.PI) / 180;
              return (
                <line
                  key={i}
                  x1={cx + Math.cos(rad) * 26}
                  y1={cy + Math.sin(rad) * 26}
                  x2={cx + Math.cos(rad) * 78}
                  y2={cy + Math.sin(rad) * 78}
                  stroke="rgba(243,237,226,0.12)"
                  strokeWidth="1"
                />
              );
            })}
            {/* Wooden turning peg */}
            <circle cx={cx + 62} cy={cy} r="6.5" fill="#8f5832" stroke="#f2be76" strokeWidth="1.1" />
          </g>

          {/* Passing titles / status markers dissolving along outer grinding path */}
          {millWords.map((word, idx) => {
            const deg = (angle * 0.8 + idx * 90) % 360;
            const rad = (deg * Math.PI) / 180;
            const dist = 126;
            const x = cx + Math.cos(rad) * dist;
            const y = cy + Math.sin(rad) * dist;
            // Fade softly near bottom arc as though turning into fine dust
            const dustOpacity = clamp(0.86 - Math.max(0, Math.sin(rad)) * 0.56, 0.24, 0.88);
            return (
              <g key={word} opacity={dustOpacity}>
                <text
                  x={x}
                  y={y}
                  textAnchor="middle"
                  dominantBaseline="middle"
                  fill="#f3ede2"
                  fontSize="10.5"
                  fontFamily="var(--mono)"
                  letterSpacing="0.1em"
                >
                  {word.toUpperCase()}
                </text>
              </g>
            );
          })}

          {/* Quiet golden center spindle (remains completely still) */}
          <circle cx={cx} cy={cy} r="22" fill="#0d0e14" stroke="rgba(242,190,118,0.45)" strokeWidth="1.1" />
          <circle cx={cx} cy={cy} r="13" fill="rgba(242,190,118,0.16)" stroke="#f2be76" strokeWidth="1.2" />
          <circle cx={cx} cy={cy} r="4.5" fill="#f2be76" />

          {/* Stillness callout annotation */}
          <line x1={cx + 14} y1={cy - 14} x2="316" y2="50" stroke="rgba(242,190,118,0.5)" strokeWidth="0.9" />
          <text x="322" y="48" fill="#f2be76" fontSize="9.5" fontFamily="var(--mono)" letterSpacing="0.08em">
            STILL CENTER
          </text>
          <text x="322" y="61" fill="rgba(243,237,226,0.58)" fontSize="8.2" fontFamily="var(--mono)">
            UNMOVED SPINDLE
          </text>
        </svg>

        <div className="pw-canvas-caption">
          <span className="pw-canvas-pill">{turning && !reduced ? 'Stones turning' : 'Stones paused'}</span>
          <span>Center spindle · Still</span>
        </div>
      </div>

      <div className="pw-controls">
        <div className="pw-actions">
          <div className="pw-actions-group">
            {!reduced ? (
              <button type="button" className="btn primary" onClick={() => setTurning((t) => !t)}>
                {turning ? 'Pause millstones' : 'Turn millstones'}
              </button>
            ) : (
              <button
                type="button"
                className="btn primary"
                onClick={() => setAngle((a) => (a + 30) % 360)}
              >
                Turn stone 30°
              </button>
            )}
          </div>
          <p className="pw-hint">
            Outer titles grind into fine dust; the center spindle does not turn. (The center-spindle reply is noted as later oral folk lore.)
          </p>
        </div>
      </div>
    </div>
  );
}

/* ============================================================================
   PLATE IV — WOVEN SHAWL (Jhini jhini bini chadariya)
   ============================================================================ */
function ShawlPlate() {
  const sliderId = useId();
  const [care, setCare] = useState(68);

  const tension = (100 - care) / 100; // 1 = tangled & rushed, 0 = serene symmetry
  const warpCount = 15;
  const weftCount = 11;
  const leftX = 76;
  const rightX = 344;
  const topY = 58;
  const botY = 236;

  const buildWarpPath = (idx: number) => {
    const baseX = lerp(leftX, rightX, idx / (warpCount - 1));
    const phase = idx * 1.15;
    const amp = tension * 13;
    const mid1X = baseX + Math.sin(phase) * amp;
    const mid2X = baseX - Math.cos(phase * 0.85) * amp;
    const endX = baseX + Math.sin(phase * 1.3) * amp * 0.45;
    return `M ${baseX} ${topY} C ${mid1X} ${topY + 58}, ${mid2X} ${botY - 58}, ${endX} ${botY}`;
  };

  const buildWeftPath = (idx: number) => {
    const baseY = lerp(topY + 14, botY - 14, idx / (weftCount - 1));
    const phase = idx * 1.37 + 0.6;
    const amp = tension * 11;
    const mid1Y = baseY + Math.cos(phase) * amp;
    const mid2Y = baseY - Math.sin(phase * 0.9) * amp;
    const endY = baseY + Math.cos(phase * 1.2) * amp * 0.4;
    return `M ${leftX - 8} ${baseY} C ${leftX + 86} ${mid1Y}, ${rightX - 86} ${mid2Y}, ${rightX + 8} ${endY}`;
  };

  const careState =
    care >= 80 ? 'Luminous stewardship' : care >= 45 ? 'Mending the weave' : 'Rushed & tangled';

  return (
    <div>
      <div className="pw-svg-frame">
        <svg
          className="pw-svg"
          viewBox="0 0 420 300"
          role="img"
          aria-label={`Woven shawl loom at ${care} percent care — ${careState}`}
        >
          <defs>
            <radialGradient id="pw-shawl-glow" cx="50%" cy="50%" r="58%">
              <stop offset="0%" stopColor={`rgba(116, 187, 169, ${0.06 + (1 - tension) * 0.14})`} />
              <stop offset="65%" stopColor={`rgba(242, 190, 118, ${0.04 + (1 - tension) * 0.09})`} />
              <stop offset="100%" stopColor="rgba(11, 12, 18, 0)" />
            </radialGradient>
          </defs>

          <rect width="420" height="300" fill="url(#pw-shawl-glow)" />

          {/* Top & bottom loom timber beams */}
          <rect x="52" y="46" width="316" height="9" rx="4.5" fill="#2b2320" stroke="rgba(242,190,118,0.28)" />
          <rect x="52" y="240" width="316" height="9" rx="4.5" fill="#2b2320" stroke="rgba(242,190,118,0.28)" />

          {/* Delicate fringes below lower beam */}
          {Array.from({ length: warpCount }, (_, i) => {
            const x = lerp(leftX, rightX, i / (warpCount - 1));
            const drift = Math.sin(i * 1.4) * tension * 5;
            return (
              <line
                key={`fringe-${i}`}
                x1={x}
                y1="249"
                x2={x + drift}
                y2="266"
                stroke="rgba(242,190,118,0.34)"
                strokeWidth="0.9"
              />
            );
          })}

          {/* Vertical warp threads */}
          {Array.from({ length: warpCount }, (_, i) => (
            <path
              key={`warp-${i}`}
              d={buildWarpPath(i)}
              fill="none"
              stroke={i % 4 === 0 ? '#f2be76' : 'rgba(243,237,226,0.44)'}
              strokeOpacity={0.34 + (1 - tension) * 0.5}
              strokeWidth={i % 4 === 0 ? 1.25 : 0.9}
            />
          ))}

          {/* Horizontal weft threads */}
          {Array.from({ length: weftCount }, (_, i) => (
            <path
              key={`weft-${i}`}
              d={buildWeftPath(i)}
              fill="none"
              stroke={i % 3 === 0 ? '#74bba9' : 'rgba(243,237,226,0.38)'}
              strokeOpacity={0.32 + (1 - tension) * 0.52}
              strokeWidth={i % 3 === 0 ? 1.2 : 0.85}
            />
          ))}

          {/* Luminous central woven diamond motif emerging as care increases */}
          <g opacity={clamp((care - 30) / 70, 0, 1)}>
            <polygon
              points="210,112 248,147 210,182 172,147"
              fill="rgba(242,190,118,0.08)"
              stroke="#f2be76"
              strokeWidth="1.2"
            />
            <polygon
              points="210,126 232,147 210,168 188,147"
              fill="none"
              stroke="#74bba9"
              strokeWidth="1"
            />
            <circle cx="210" cy="147" r="3" fill="#f2be76" />
          </g>
        </svg>

        <div className="pw-canvas-caption">
          <span className="pw-canvas-pill">{careState}</span>
          <span>Warp &amp; Weft · Borrowed Garment</span>
        </div>
      </div>

      <div className="pw-controls">
        <div>
          <div className="pw-slider-head">
            <label className="field" htmlFor={sliderId}>
              Wear with care
            </label>
            <span className="pw-slider-val">{care}% steadiness</span>
          </div>
          <input
            id={sliderId}
            type="range"
            min={0}
            max={100}
            value={care}
            onChange={(e) => setCare(Number(e.target.value))}
            aria-label="Wear with care — shift threads from rushed tension into serene symmetry"
          />
        </div>

        <div className="pw-actions">
          <div className="pw-actions-group">
            <button type="button" className="chip" aria-pressed={care <= 25} onClick={() => setCare(14)}>
              Rushed
            </button>
            <button
              type="button"
              className="chip"
              aria-pressed={care > 25 && care < 80}
              onClick={() => setCare(56)}
            >
              Mending
            </button>
            <button type="button" className="chip" aria-pressed={care >= 80} onClick={() => setCare(96)}>
              Worn with care
            </button>
          </div>
          <p className="pw-hint">
            Aging reframed not as ruin, but as returning a delicate shawl with grace.
          </p>
        </div>
      </div>
    </div>
  );
}

/* ============================================================================
   MAIN CHAPTER — THE POTTER'S WHEEL (AN IMPERMANENCE GALLERY)
   ============================================================================ */
export default function PottersWheel() {
  const { reduced } = useTime();
  const artifacts = data.pottersWheel.artifacts;
  const [activeId, setActiveId] = useState<ArtifactId>('clay');

  const activeIndex = Math.max(
    0,
    artifacts.findIndex((a) => a.id === activeId)
  );
  const artifact = artifacts[activeIndex];

  const handleTabKeyDown = (e: KeyboardEvent<HTMLButtonElement>, idx: number) => {
    let nextIdx = idx;
    if (e.key === 'ArrowRight') nextIdx = (idx + 1) % artifacts.length;
    else if (e.key === 'ArrowLeft') nextIdx = (idx - 1 + artifacts.length) % artifacts.length;
    else if (e.key === 'Home') nextIdx = 0;
    else if (e.key === 'End') nextIdx = artifacts.length - 1;
    else return;

    e.preventDefault();
    const nextId = artifacts[nextIdx].id as ArtifactId;
    setActiveId(nextId);
    const nextEl = document.getElementById(`pw-tab-${nextId}`);
    nextEl?.focus();
  };

  return (
    <section id="impermanence" className="chapter band-alt">
      <div className="wrap">
        <SectionHead
          kicker="Impermanence Gallery · Kabir · Anicca · Marcus Aurelius"
          title={
            <>
              The Potter&rsquo;s Wheel —
              <br />
              <em>An Impermanence Gallery</em>
            </>
          }
          lede={data.pottersWheel.intro}
          hint="Explore all four museum plates — touch clay, dawn water, stone, and woven thread"
        />

        <Reveal>
          {/* 4-Artifact Museum Plate Selector */}
          <div className="tab-strip pw-tabs" role="tablist" aria-label="Impermanence gallery artifacts">
            {artifacts.map((item, idx) => {
              const selected = item.id === activeId;
              return (
                <button
                  key={item.id}
                  id={`pw-tab-${item.id}`}
                  type="button"
                  role="tab"
                  className="tab-btn"
                  aria-selected={selected}
                  aria-controls={`pw-panel-${item.id}`}
                  tabIndex={selected ? 0 : -1}
                  onClick={() => setActiveId(item.id as ArtifactId)}
                  onKeyDown={(e) => handleTabKeyDown(e, idx)}
                >
                  <span className="tab-meta">0{idx + 1}</span>
                  <span>{item.tabLabel}</span>
                </button>
              );
            })}
          </div>

          {/* Active Artifact Stage */}
          <div
            id={`pw-panel-${artifact.id}`}
            role="tabpanel"
            aria-labelledby={`pw-tab-${artifact.id}`}
            className="pw-stage stagefade"
            key={artifact.id}
          >
            {/* Interactive SVG Plate */}
            <div className="pw-plate-card">
              <div className="pw-plate-head">
                <span>
                  <b>{artifact.plate}</b> · {artifact.tabLabel}
                </span>
                <span>Interactive Plate</span>
              </div>

              {artifact.id === 'clay' && <ClayPlate reduced={reduced} />}
              {artifact.id === 'water' && <WaterPlate reduced={reduced} />}
              {artifact.id === 'millstones' && (
                <MillstonesPlate reduced={reduced} millWords={artifact.millWords ?? ['Empire', 'Title', 'Trend', 'Applause']} />
              )}
              {artifact.id === 'shawl' && <ShawlPlate />}
            </div>

            {/* Verse, Provenance & Quiet Reflection */}
            <div className="pw-reading">
              <article className="pw-verse-card">
                <p className="eyebrow plain">
                  {artifact.plate} · Kabir Tradition
                </p>
                <h3 className="pw-verse-title">{artifact.title}</h3>

                <blockquote className="pw-hindi" lang="hi-Latn">
                  {artifact.hindiLines.map((line) => (
                    <span key={line}>{line}</span>
                  ))}
                </blockquote>

                {artifact.variantNote && <p className="pw-variant">{artifact.variantNote}</p>}

                <p className="pw-translation">{artifact.translation}</p>

                <div className="pw-provenance">
                  <span className="pw-provenance-k">Provenance</span>
                  <span>{artifact.provenance}</span>
                </div>

                <p className="pw-reflection">{artifact.reflection}</p>

                <div className="pw-parallel">
                  <p className="pw-parallel-label">{artifact.parallel.tradition}</p>
                  <p>{artifact.parallel.note}</p>
                </div>
              </article>

              <aside className="pw-question" aria-label="Quiet reflection question">
                <p className="pw-question-k">Quiet Reflection</p>
                <p className="pw-question-text">{artifact.question}</p>
              </aside>
            </div>
          </div>

          <p className="pw-provenance-foot">{data.pottersWheel.provenanceNote}</p>
        </Reveal>
      </div>
    </section>
  );
}
