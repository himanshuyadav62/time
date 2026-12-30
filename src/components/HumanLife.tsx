import { useMemo, useState } from 'react';
import { useTime } from '../context/TimeContext';
import { SectionHead, Reveal } from './shared';
import { lerp, skyAt, clamp01 } from '../lib/time';
import life from '../data/life.json';

type Stage = (typeof life.stages)[number];

function stageAt(age: number): Stage {
  const a = Math.round(age);
  return life.stages.find((s) => a >= s.min && a <= s.max) ?? life.stages[life.stages.length - 1];
}

/**
 * Editorial exhibition plate: a solar life-arc dial (age 0 → 90) paired with a
 * graceful sculpted silhouette that grows from child to poised adult, leans
 * gently with a gold staff in elder years, and softens into warm twilight light.
 */
function LifeArcStage({ age }: { age: number }) {
  const frac = clamp01(age / 90);
  const sky = skyAt(frac);

  const arcCx = 160;
  const arcCy = 278;
  const arcRx = 126;
  const arcRy = 198;
  const theta = lerp(Math.PI, 0, frac);
  const sunX = arcCx + Math.cos(theta) * arcRx;
  const sunY = arcCy - Math.sin(theta) * arcRy;
  const arcStartX = arcCx - arcRx;
  const arcEndX = arcCx + arcRx;

  // Sculpted proportions across a 90-year arc
  const grow =
    age < 18
      ? lerp(0.48, 1, age / 18)
      : age > 72
        ? lerp(1, 0.92, Math.min(1, (age - 72) / 18))
        : 1;
  const headScale = age < 18 ? lerp(1.22, 1, age / 18) : 1;
  const leanDeg = age < 54 ? 0 : lerp(0, 14, Math.min(1, (age - 54) / 34));
  const lean = (leanDeg * Math.PI) / 180;
  const caneAlpha = age < 66 ? 0 : clamp01((age - 66) / 10);
  const fadeOut = age >= 86 ? clamp01((age - 86) / 4) : 0;
  const figOpacity = lerp(1, 0.34, fadeOut);
  const starAlpha = age > 68 ? clamp01((age - 68) / 20) : 0;

  const groundY = 278;
  const legH = 88 * grow;
  const torsoH = 74 * grow;
  const hipX = 158;
  const hipY = groundY - legH;
  const shX = hipX + Math.sin(lean) * torsoH;
  const shY = hipY - Math.cos(lean) * torsoH;
  const headR = 14.5 * headScale * (0.78 + 0.22 * grow);
  const neckH = 6 * grow;
  const headCx = shX + Math.sin(lean * 0.65) * (headR + neckH);
  const headCy = shY - Math.cos(lean * 0.65) * (headR + neckH);

  const shW = 19 * grow;
  const waistW = 11.5 * grow;
  const coatHemW = 20 * grow;
  const coatHemY = hipY + 26 * grow;

  const bodySilhouette = [
    `M ${shX - 4.5 * grow} ${shY - 2}`,
    `Q ${shX - shW * 0.9} ${shY + 1} ${shX - shW} ${shY + 11 * grow}`,
    `C ${shX - shW - 3 * grow} ${shY + torsoH * 0.56} ${hipX - coatHemW - 2} ${hipY + 4} ${hipX - coatHemW} ${coatHemY}`,
    `Q ${hipX} ${coatHemY + 4 * grow} ${hipX + coatHemW} ${coatHemY}`,
    `C ${hipX + coatHemW + 2} ${hipY + 4} ${shX + shW + 3 * grow} ${shY + torsoH * 0.56} ${shX + shW} ${shY + 11 * grow}`,
    `Q ${shX + shW * 0.9} ${shY + 1} ${shX + 4.5 * grow} ${shY - 2} Z`,
  ].join(' ');

  const leftLeg = [
    `M ${hipX - 11 * grow} ${coatHemY - 4}`,
    `L ${hipX - 13 * grow} ${groundY}`,
    `L ${hipX - 5 * grow} ${groundY}`,
    `L ${hipX - 2.5 * grow} ${coatHemY - 4} Z`,
  ].join(' ');

  const strideShift = age > 55 ? lerp(0, 5, (age - 55) / 35) : 0;
  const rightLeg = [
    `M ${hipX + 2.5 * grow} ${coatHemY - 4}`,
    `L ${hipX + 5.5 * grow + strideShift * 0.5} ${groundY}`,
    `L ${hipX + 13.5 * grow + strideShift} ${groundY}`,
    `L ${hipX + 11 * grow} ${coatHemY - 4} Z`,
  ].join(' ');

  const caneHandX = shX + shW + 11 * grow;
  const caneHandY = shY + torsoH * 0.58;
  const caneFootX = caneHandX + 11;

  const ticks = [0, 15, 30, 45, 60, 75, 90];

  return (
    <svg
      viewBox="0 0 320 324"
      role="img"
      aria-label={`Editorial solar life arc and human silhouette at age ${Math.round(age)}`}
      style={{ width: '100%', height: 'auto', display: 'block' }}
    >
      <defs>
        <radialGradient id="life-solar-glow" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor={sky.horizon} stopOpacity="0.52" />
          <stop offset="52%" stopColor="var(--accent)" stopOpacity="0.16" />
          <stop offset="100%" stopColor="var(--accent)" stopOpacity="0" />
        </radialGradient>
        <radialGradient id="life-aura" cx="50%" cy="46%" r="50%">
          <stop offset="0%" stopColor="var(--accent)" stopOpacity="0.12" />
          <stop offset="100%" stopColor="var(--accent)" stopOpacity="0" />
        </radialGradient>
        <linearGradient id="life-sil-grad" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="var(--ink)" stopOpacity="0.94" />
          <stop offset="100%" stopColor="var(--ink-2)" stopOpacity="0.72" />
        </linearGradient>
      </defs>

      {starAlpha > 0 && (
        <g fill="var(--accent)" opacity={starAlpha * 0.72}>
          {[
            [52, 62, 1.4],
            [92, 34, 1.1],
            [144, 24, 1.6],
            [218, 36, 1.2],
            [266, 68, 1.5],
            [284, 114, 1.0],
          ].map(([cx, cy, r], idx) => (
            <circle key={idx} cx={cx} cy={cy} r={r} />
          ))}
        </g>
      )}

      <circle cx={arcCx} cy={arcCy - 68} r="76" fill="url(#life-aura)" />
      <circle cx={arcCx} cy={arcCy} r="88" fill="none" stroke="var(--line-soft)" strokeDasharray="2 6" />
      <path
        d={`M ${arcStartX} ${arcCy} A ${arcRx} ${arcRy} 0 0 1 ${arcEndX} ${arcCy}`}
        fill="none"
        stroke="var(--line)"
        strokeWidth="1"
      />

      {frac > 0.01 && (
        <path
          d={`M ${arcStartX} ${arcCy} A ${arcRx} ${arcRy} 0 0 1 ${sunX.toFixed(1)} ${sunY.toFixed(1)}`}
          fill="none"
          stroke="var(--accent)"
          strokeWidth="2"
          strokeOpacity="0.78"
        />
      )}

      {ticks.map((mark) => {
        const th = lerp(Math.PI, 0, mark / 90);
        const x1 = arcCx + Math.cos(th) * (arcRx - 4);
        const y1 = arcCy - Math.sin(th) * (arcRy - 4);
        const x2 = arcCx + Math.cos(th) * (arcRx + 5);
        const y2 = arcCy - Math.sin(th) * (arcRy + 5);
        const lx = arcCx + Math.cos(th) * (arcRx + 16);
        const ly = arcCy - Math.sin(th) * (arcRy + 14);
        const reached = age >= mark;
        return (
          <g key={mark}>
            <line
              x1={x1}
              y1={y1}
              x2={x2}
              y2={y2}
              stroke={reached ? 'var(--accent)' : 'var(--line)'}
              strokeWidth={reached ? '1.5' : '1'}
            />
            <text
              x={lx}
              y={ly + 3}
              textAnchor="middle"
              fill={reached ? 'var(--ink-2)' : 'var(--muted)'}
              fontSize="9"
              fontFamily="var(--mono)"
            >
              {mark}
            </text>
          </g>
        );
      })}

      <circle cx={sunX} cy={sunY} r="42" fill="url(#life-solar-glow)" />
      <circle cx={sunX} cy={sunY} r="7" fill="var(--accent)" />
      <circle cx={sunX} cy={sunY} r="12.5" fill="none" stroke="var(--accent)" strokeOpacity="0.4" strokeWidth="1" />

      <line x1="18" y1={groundY} x2="302" y2={groundY} stroke="var(--line)" strokeWidth="1" />
      <ellipse cx={hipX} cy={groundY + 1} rx={28 * grow} ry="4" fill="var(--ink)" opacity={0.12 * figOpacity} />

      <g opacity={figOpacity}>
        <path d={leftLeg} fill="url(#life-sil-grad)" />
        <path d={rightLeg} fill="url(#life-sil-grad)" />
        <path d={bodySilhouette} fill="url(#life-sil-grad)" />

        {caneAlpha > 0 && (
          <path
            d={`M ${shX + shW - 3} ${shY + 12 * grow} Q ${shX + shW + 9 * grow} ${shY + torsoH * 0.36} ${caneHandX} ${caneHandY}`}
            stroke="url(#life-sil-grad)"
            strokeWidth={5.5 * grow}
            strokeLinecap="round"
            fill="none"
            opacity={caneAlpha}
          />
        )}

        <line
          x1={hipX - waistW}
          y1={hipY}
          x2={hipX + waistW}
          y2={hipY}
          stroke="var(--bg)"
          strokeOpacity="0.16"
          strokeWidth="1"
        />

        <circle cx={headCx} cy={headCy} r={headR} fill="url(#life-sil-grad)" />
        <path
          d={`M ${headCx - headR * 0.72} ${headCy - headR * 0.55} A ${headR} ${headR} 0 0 1 ${headCx + headR * 0.75} ${headCy - headR * 0.45}`}
          fill="none"
          stroke="var(--accent)"
          strokeWidth="1.6"
          strokeLinecap="round"
          opacity="0.72"
        />
      </g>

      {caneAlpha > 0 && (
        <g opacity={caneAlpha * figOpacity}>
          <path
            d={`M ${caneHandX} ${caneHandY - 2} L ${caneFootX} ${groundY}`}
            stroke="var(--accent)"
            strokeWidth="2.4"
            strokeLinecap="round"
          />
          <path
            d={`M ${caneHandX - 6.5} ${caneHandY - 1} A 6 6 0 0 1 ${caneHandX + 5} ${caneHandY - 2}`}
            fill="none"
            stroke="var(--accent)"
            strokeWidth="2.4"
            strokeLinecap="round"
          />
        </g>
      )}

      {fadeOut > 0 && (
        <g fill="var(--accent)">
          {[0, 1, 2, 3, 4, 5, 6].map((i) => {
            const mx = 122 + i * 13 + Math.sin(i * 1.9) * 6;
            const my = 212 - fadeOut * (36 + i * 18);
            return (
              <circle
                key={i}
                cx={mx}
                cy={my}
                r={Math.max(1.2, 3.2 - i * 0.25)}
                opacity={fadeOut * (0.95 - i * 0.1)}
              />
            );
          })}
        </g>
      )}

      <text x="28" y="302" fill="var(--muted)" fontSize="9.5" fontFamily="var(--mono)" letterSpacing="1.2">
        DAWN · 0
      </text>
      <text x="292" y="302" textAnchor="end" fill="var(--muted)" fontSize="9.5" fontFamily="var(--mono)" letterSpacing="1.2">
        DUSK · 90
      </text>
    </svg>
  );
}

export default function HumanLife() {
  const { t, setT } = useTime();
  const [showThread, setShowThread] = useState(false);
  const age = t * 90;
  const stage = useMemo(() => stageAt(age), [age]);

  const aspects = [
    ['01 / Body', stage.bodyLead, stage.body],
    ['02 / Mind', stage.mindLead, stage.mind],
    ['03 / Priorities', stage.prioritiesLead, stage.priorities],
    ['04 / Fears', stage.fearsLead, stage.fears],
  ] as const;

  return (
    <section id="life" className="chapter">
      <div className="wrap">
        <SectionHead
          kicker="Act I · Chapter 01 · A Human Life"
          title={
            <>
              From first steps
              <br />
              to <em>final chapters</em>
            </>
          }
          lede={life.intro}
          hint="Select a chapter below, or scrub the solar arc"
        />

        <Reveal>
          <div className="tab-strip" role="tablist" aria-label="Jump to a life chapter">
            {life.stages.map((s, idx) => (
              <button
                key={s.id}
                type="button"
                className="tab-btn"
                role="tab"
                aria-selected={s.id === stage.id}
                onClick={() => setT(s.jumpT)}
              >
                <span className="tab-meta">0{idx + 1}</span>
                <span>{s.name}</span>
                <span className="tab-meta">({s.ages})</span>
              </button>
            ))}
          </div>

          <div className="life-layout">
            <div className="life-stage-plate">
              <LifeArcStage age={age} />
              <div className="life-plate-foot">
                <div className="life-plate-meta" role="status">
                  <span>CHAPTER · {stage.name.toUpperCase()}</span>
                  <b>AGE {Math.round(age)}</b>
                </div>
                <input
                  type="range"
                  className="solar-track"
                  min={0}
                  max={1000}
                  value={Math.round(t * 1000)}
                  onChange={(e) => setT(Number(e.target.value) / 1000)}
                  aria-label="Life age slider — synchronised with the bottom time dock"
                />
              </div>
            </div>

            <div key={stage.id} className="stagefade">
              <div className="life-dossier-head">
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 12, flexWrap: 'wrap' }}>
                  <p className="eyebrow plain">Ages {stage.ages}</p>
                  <button
                    type="button"
                    className="sync-toggle"
                    aria-pressed={showThread}
                    onClick={() => setShowThread((v) => !v)}
                  >
                    <span aria-hidden="true">{showThread ? '●' : '○'}</span>
                    Thread of Awareness
                  </button>
                </div>
                <h3 className="life-stage-title">{stage.name}</h3>
                <p className="life-stage-epigraph">“{stage.headline}”</p>

                <div
                  style={{
                    marginTop: 14,
                    padding: '12px 16px',
                    borderLeft: '2px solid var(--sage)',
                    background: showThread ? 'var(--sage-soft)' : 'transparent',
                    borderRadius: '0 var(--radius-sm) var(--radius-sm) 0',
                    transition: 'background 0.25s ease',
                  }}
                >
                  <p className="small" style={{ color: 'var(--ink-2)', fontStyle: 'italic' }}>
                    {life.awarenessNote}
                  </p>
                  {showThread && (
                    <p className="small stagefade" style={{ marginTop: 6, color: 'var(--ink)' }}>
                      <span className="mono-num" style={{ color: 'var(--sage)', marginRight: 8 }}>
                        {stage.name.toUpperCase()} ·
                      </span>
                      {stage.awareness}
                    </p>
                  )}
                </div>
              </div>

              <div className="dossier-grid">
                {aspects.map(([label, lead, body]) => (
                  <div className="dossier-cell" key={label}>
                    <p className="dossier-k">{label}</p>
                    <p className="dossier-lead">{lead}</p>
                    <p>{body}</p>
                  </div>
                ))}
              </div>

              <div className="milestone-strip" aria-label="Key milestones">
                <span className="milestone-label">Markers</span>
                {stage.milestones.map((m) => (
                  <span className="milestone-item" key={m}>
                    {m}
                  </span>
                ))}
              </div>
            </div>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
