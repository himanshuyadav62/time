import { useMemo } from 'react';
import { useTime } from '../context/TimeContext';
import { SectionHead, Reveal } from './shared';
import { lerp, skyAt, mixHex } from '../lib/time';
import life from '../data/life.json';

type Stage = (typeof life.stages)[number];

function stageAt(age: number): Stage {
  const a = Math.round(age);
  return life.stages.find((s) => a >= s.min && a <= s.max) ?? life.stages[life.stages.length - 1];
}

/** Parametric figure: grows, stands tall, bends with age; cane appears; finally lets go. */
function Figure({ age }: { age: number }) {
  const a = age;
  const grow = a < 18 ? lerp(0.42, 1, a / 18) : a > 70 ? lerp(1, 0.94, Math.min(1, (a - 70) / 20)) : 1;
  const headBoost = a < 20 ? lerp(1.3, 1, a / 20) : 1;
  const bendDeg = a < 50 ? 0 : lerp(0, 16, Math.min(1, (a - 50) / 35));
  const cane = a < 68 ? 0 : Math.min(1, (a - 68) / 10);
  const gone = a >= 86 ? Math.min(1, (a - 86) / 4) : 0;
  const hair = a < 35 ? '#6b4a2f' : a < 60 ? mixHex('#6b4a2f', '#b9b4a6', (a - 35) / 25) : '#d8d2c4';

  const groundY = 296;
  const legLen = 118 * grow;
  const torsoLen = 92 * grow;
  const headR = 21 * headBoost * (0.7 + 0.3 * grow);
  const hipX = 96, hipY = groundY - legLen;
  const bend = (bendDeg * Math.PI) / 180;
  const shX = hipX + Math.sin(bend) * torsoLen;
  const shY = hipY - Math.cos(bend) * torsoLen;
  const headDirX = Math.sin(bend * 0.55), headDirY = -Math.cos(bend * 0.55);
  const headCx = shX + headDirX * (headR + 6);
  const headCy = shY + headDirY * (headR + 6);
  const footSpread = 26 * grow;
  const kneeBend = a > 55 ? lerp(0, 8, Math.min(1, (a - 55) / 30)) : 0;
  const kneeY = hipY + legLen * 0.52;
  const footLx = hipX - footSpread, footRx = hipX + footSpread + kneeBend * 0.6;
  const handRx = shX + 44, handRy = shY + torsoLen * 0.78;
  const caneTopX = handRx + 6, caneTopY = handRy - 4;
  const caneBotX = caneTopX + 14, caneBotY = groundY;
  const armLx = shX - 34, armLy = shY + torsoLen * 0.72;

  const sky = skyAt(Math.min(1, a / 90));
  const opacity = lerp(1, 0.18, gone);

  return (
    <svg viewBox="0 0 200 320" role="img" aria-label={`Figure at about age ${Math.round(a)}`} style={{ width: '100%', height: 'auto' }}>
      <defs>
        <radialGradient id="figsun" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor={sky.horizon} stopOpacity="0.9" />
          <stop offset="100%" stopColor={sky.horizon} stopOpacity="0" />
        </radialGradient>
      </defs>
      <circle cx={lerp(24, 176, Math.min(1, a / 90))} cy={lerp(268, 40, Math.sin(Math.min(1, (a / 90) * 1.1) * Math.PI))} r="52" fill="url(#figsun)" />
      <line x1="8" y1={groundY} x2="192" y2={groundY} stroke="var(--line)" strokeWidth="2" strokeLinecap="round" />
      {[0.25, 0.5, 0.75].map((f) => (
        <circle key={f} cx="100" cy="150" r={120 * f + 30} fill="none" stroke="var(--line2)" strokeWidth="1" strokeDasharray="2 5" />
      ))}
      <g opacity={opacity} stroke="var(--ink)" strokeWidth="5" strokeLinecap="round" fill="none">
        <path d={`M${hipX} ${hipY} L${hipX - footSpread * 0.5} ${kneeY} L${footLx} ${groundY}`} />
        <path d={`M${hipX} ${hipY} L${hipX + footSpread * 0.45 + kneeBend * 0.4} ${kneeY + 2} L${footRx} ${groundY}`} />
        <path d={`M${hipX} ${hipY} L${shX} ${shY}`} />
        <path d={`M${shX} ${shY} L${armLx} ${armLy}`} />
        <path d={`M${shX} ${shY} L${handRx} ${handRy}`} />
      </g>
      <g opacity={(1 - cane) * opacity} stroke="var(--accent)" strokeWidth="4" strokeLinecap="round" fill="none">
        <path d={`M${handRx} ${handRy} L${handRx + 16} ${handRy + 30} L${handRx + 30} ${handRy + 34}`} />
      </g>
      <g opacity={cane * opacity}>
        <path d={`M${caneTopX} ${caneTopY} L${caneBotX} ${caneBotY}`} stroke="var(--accent)" strokeWidth="5" strokeLinecap="round" />
        <path d={`M${caneTopX - 12} ${caneTopY - 2} Q${caneTopX} ${caneTopY - 14} ${caneTopX + 12} ${caneTopY - 2}`} fill="none" stroke="var(--accent)" strokeWidth="5" strokeLinecap="round" />
      </g>
      <circle cx={headCx} cy={headCy} r={headR} fill="var(--card2)" stroke="var(--ink)" strokeWidth="4" opacity={opacity} />
      <path d={`M${headCx - headR} ${headCy + 2} A${headR} ${headR} 0 0 1 ${headCx + headR} ${headCy + 2} Z`} fill={hair} opacity={opacity} />
      {gone > 0 && (
        <g fill="var(--accent)">
          {[0, 1, 2, 3, 4].map((i) => (
            <circle key={i} cx={70 + i * 16} cy={150 - gone * (30 + i * 12)} r={3.2 - i * 0.3} opacity={gone * (1 - i * 0.13)} />
          ))}
        </g>
      )}
    </svg>
  );
}

export default function HumanLife() {
  const { t, setT } = useTime();
  const age = t * 90;
  const stage = useMemo(() => stageAt(age), [age]);
  const aspects = [
    ['Body', stage.bodyLead, stage.body],
    ['Mind', stage.mindLead, stage.mind],
    ['Priorities', stage.prioritiesLead, stage.priorities],
    ['Fears', stage.fearsLead, stage.fears],
  ] as const;

  return (
    <section id="life">
      <div className="wrap">
        <SectionHead
          kicker="01 · A human life"
          title={<>From first steps<br />to <em>final chapters</em></>}
          lede={life.intro}
          hint="Tap a stage below, or drag the slider"
        />

        <Reveal>
          <div className="chiprow" role="tablist" aria-label="Jump to a life stage">
            {life.stages.map((s) => (
              <button
                key={s.id}
                type="button"
                className="chip"
                role="tab"
                aria-selected={s.id === stage.id}
                aria-pressed={s.id === stage.id}
                onClick={() => setT(s.jumpT)}
              >
                {s.name} ({s.ages})
              </button>
            ))}
          </div>

          <div className="figure-stage">
            <div className="figure-box">
              <Figure age={age} />
              <input
                type="range" min={0} max={1000} value={Math.round(t * 1000)}
                onChange={(e) => setT(Number(e.target.value) / 1000)}
                aria-label="Life age slider — linked to the bottom dock"
              />
              <p className="life-age" role="status">Age {Math.round(age)} · {stage.name}</p>
            </div>
            <div key={stage.id} className="stagefade">
              <p className="life-stage-name">{stage.name}</p>
              <p style={{ fontFamily: 'var(--disp)', fontStyle: 'italic', fontSize: 'clamp(1.15rem,2.2vw,1.5rem)', color: 'var(--ink2)', margin: '6px 0 18px' }}>
                {stage.headline}
              </p>
              <div className="aspects">
                {aspects.map(([h, lead, p]) => (
                  <div className="aspect" key={h}>
                    <h4>{h}</h4>
                    <div className="aspect-lead">{lead}</div>
                    <p>{p}</p>
                  </div>
                ))}
              </div>
              <div className="milestones" aria-label="Key milestones">
                {stage.milestones.map((m) => <span key={m}>{m}</span>)}
              </div>
            </div>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
