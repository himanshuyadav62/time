import { useEffect, useMemo, useState } from 'react';
import { Reveal, SectionHead } from './shared';
import { useTime } from '../context/TimeContext';
import { ageYears, parseLocalDate } from '../lib/time';
import wisdom from '../data/wisdom.json';
import '../styles/wisdom-chapters.css';

const HORIZON_AGE = wisdom.postponedLife.horizonAge;
const STEP_YEARS = wisdom.postponedLife.stepYears;
const MAX_ARRIVALS = wisdom.postponedLife.maxArrivals;
const MIN_START_AGE = 16;
const MAX_START_AGE = 73;

const SVG_W = 680;
const SVG_H = 124;
const TRACK_X1 = 36;
const TRACK_X2 = 644;
const TRACK_Y = 58;

function clampStartAge(a: number): number {
  return Math.min(MAX_START_AGE, Math.max(MIN_START_AGE, Math.round(a)));
}

function formatTodayLabel(): string {
  return new Date().toLocaleDateString('en-GB', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  });
}

export default function PostponedLife() {
  const { birth } = useTime();
  const data = wisdom.postponedLife;

  const birthAge = useMemo(() => {
    const parsed = parseLocalDate(birth);
    if (!parsed) return null;
    return clampStartAge(ageYears(parsed));
  }, [birth]);

  const [syncedBirth, setSyncedBirth] = useState(true);
  const [manualStartAge, setManualStartAge] = useState(25);
  const [milestoneId, setMilestoneId] = useState(data.milestones[0].id);
  const [arrivals, setArrivals] = useState(0);
  const [steppedOutEarly, setSteppedOutEarly] = useState(false);
  const [reclaimId, setReclaimId] = useState<string>(() =>
    typeof localStorage !== 'undefined' ? (localStorage.getItem('tt-reclaim-choice') ?? '') : ''
  );

  useEffect(() => {
    if (reclaimId) localStorage.setItem('tt-reclaim-choice', reclaimId);
  }, [reclaimId]);

  const startAge = birthAge !== null && syncedBirth ? birthAge : manualStartAge;
  const milestone = data.milestones.find((m) => m.id === milestoneId) ?? data.milestones[0];

  const hasSnappedBack = steppedOutEarly || arrivals >= MAX_ARRIVALS;
  const simulatedYearsSpent = arrivals * STEP_YEARS;
  const activeDisplayAge = hasSnappedBack ? startAge : Math.min(HORIZON_AGE, startAge + simulatedYearsSpent);
  const summersRemaining = Math.max(0, HORIZON_AGE - activeDisplayAge);
  const simulatedSummersAtEnd = Math.max(0, HORIZON_AGE - Math.min(HORIZON_AGE, startAge + simulatedYearsSpent));

  const todayFormatted = useMemo(() => formatTodayLabel(), []);

  const selectMilestone = (id: string) => {
    setMilestoneId(id);
    setArrivals(0);
    setSteppedOutEarly(false);
  };

  const handleFastForward = () => {
    if (arrivals >= MAX_ARRIVALS) return;
    setSteppedOutEarly(false);
    setArrivals((prev) => Math.min(MAX_ARRIVALS, prev + 1));
  };

  const handleStepOut = () => {
    setSteppedOutEarly(true);
  };

  const handleReplay = () => {
    setArrivals(0);
    setSteppedOutEarly(false);
  };

  // Map age along SVG horizontal timeline from startAge to HORIZON_AGE
  const span = Math.max(12, HORIZON_AGE - startAge);
  const ageToX = (a: number) => {
    const ratio = Math.min(1, Math.max(0, (a - startAge) / span));
    return TRACK_X1 + ratio * (TRACK_X2 - TRACK_X1);
  };

  const currentHorizonAge = Math.min(HORIZON_AGE, startAge + (arrivals + 1) * STEP_YEARS);
  const pointerAge = hasSnappedBack ? startAge : Math.min(HORIZON_AGE, startAge + simulatedYearsSpent);
  const pointerX = ageToX(pointerAge);
  const nextFinishX = ageToX(currentHorizonAge);

  const currentTargetGoal =
    arrivals < milestone.chain.length ? milestone.chain[arrivals].goal : milestone.nextHorizon;

  const latestArrivalNote =
    arrivals > 0 ? milestone.chain[Math.min(arrivals - 1, milestone.chain.length - 1)].arrivalNote : null;

  const selectedReclaim = data.reclaimOptions.find((r) => r.id === reclaimId) ?? null;

  return (
    <section id="postponed" className="chapter band-alt">
      <div className="wrap">
        <SectionHead
          kicker="Act II · Chapter 08 · The Postponed Life Machine"
          title={
            <>
              The Postponed
              <br />
              <em>Life Machine</em>
            </>
          }
          lede={data.lede}
          hint={data.hint}
        />

        {/* Setup Row: Milestone Picker + Starting Age */}
        <Reveal>
          <div className="pl-setup">
            <div>
              <p className="field" id="pl-milestone-label">
                Choose a familiar waiting-room milestone
              </p>
              <div className="chip-row" role="group" aria-labelledby="pl-milestone-label">
                {data.milestones.map((m) => (
                  <button
                    key={m.id}
                    type="button"
                    className="chip"
                    aria-pressed={milestone.id === m.id}
                    onClick={() => selectMilestone(m.id)}
                  >
                    {m.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="pl-age-box">
              <div className="pl-age-head">
                <label className="field" htmlFor="pl-start-age" style={{ marginBottom: 0 }}>
                  Starting age
                </label>
                <span className="pl-age-val">{startAge}</span>
              </div>
              <input
                id="pl-start-age"
                type="range"
                min={MIN_START_AGE}
                max={MAX_START_AGE}
                value={startAge}
                aria-valuetext={`Starting age ${startAge}`}
                onChange={(e) => {
                  setSyncedBirth(false);
                  setManualStartAge(clampStartAge(Number(e.target.value)));
                }}
              />
              {birthAge !== null && (
                <button
                  type="button"
                  className="sync-toggle"
                  style={{ marginTop: 6 }}
                  aria-pressed={syncedBirth}
                  onClick={() => setSyncedBirth((s) => !s)}
                >
                  <span aria-hidden="true">{syncedBirth ? '●' : '○'}</span>
                  Use your birth-date age ({birthAge})
                </button>
              )}
            </div>
          </div>
        </Reveal>

        {/* Moving-Horizon Simulator */}
        <Reveal delay={60}>
          <div className="pl-simulator">
            <div className="pl-stats" aria-live="polite">
              <div className="pl-stat">
                <p className={`pl-stat-num${hasSnappedBack ? ' sage' : ''}`}>
                  {hasSnappedBack ? `Age ${startAge}` : `Age ${activeDisplayAge}`}
                </p>
                <p className="pl-stat-lbl">
                  {hasSnappedBack ? `Back to Today · ${todayFormatted}` : 'Simulated timeline position'}
                </p>
              </div>

              <div className="pl-stat">
                <p className="pl-stat-num">
                  {hasSnappedBack ? '0 yrs' : `${simulatedYearsSpent} yrs`}
                </p>
                <p className="pl-stat-lbl">
                  {hasSnappedBack
                    ? simulatedYearsSpent > 0
                      ? `${simulatedYearsSpent} simulated waiting years returned`
                      : 'Stepped out before postponing'
                    : `Arrivals crossed (${arrivals} of ${MAX_ARRIVALS})`}
                </p>
              </div>

              <div className="pl-stat">
                <p className={`pl-stat-num ${hasSnappedBack ? 'sage' : 'accent'}`}>
                  {summersRemaining}
                </p>
                <p className="pl-stat-lbl">
                  Unhurried summers remaining (to {HORIZON_AGE})
                </p>
              </div>
            </div>

            {/* Interactive SVG Moving-Horizon Timeline */}
            <div className="pl-timeline-wrap">
              <svg
                className="pl-timeline-svg"
                viewBox={`0 0 ${SVG_W} ${SVG_H}`}
                role="img"
                aria-label={
                  hasSnappedBack
                    ? `Timeline snapped back to today at age ${startAge}, with ${summersRemaining} unhurried summers remaining to age ${HORIZON_AGE}.`
                    : `Timeline at simulated age ${activeDisplayAge} with ${summersRemaining} unhurried summers left to age ${HORIZON_AGE}. Next finish line at age ${currentHorizonAge}.`
                }
              >
                {/* Base horizon rail */}
                <line
                  x1={TRACK_X1}
                  y1={TRACK_Y}
                  x2={TRACK_X2}
                  y2={TRACK_Y}
                  stroke="var(--line)"
                  strokeWidth="2.5"
                  strokeLinecap="round"
                />

                {/* Waiting-room span consumed so far */}
                {!hasSnappedBack && arrivals > 0 && (
                  <line
                    x1={TRACK_X1}
                    y1={TRACK_Y}
                    x2={pointerX}
                    y2={TRACK_Y}
                    stroke="var(--accent)"
                    strokeWidth="3.5"
                    strokeLinecap="round"
                  />
                )}

                {/* Dotted line to the next invented finish line */}
                {!hasSnappedBack && (
                  <line
                    x1={pointerX}
                    y1={TRACK_Y}
                    x2={nextFinishX}
                    y2={TRACK_Y}
                    stroke="var(--accent)"
                    strokeWidth="2"
                    strokeDasharray="4 5"
                    opacity="0.75"
                  />
                )}

                {/* Checked-off arrival markers */}
                {Array.from({ length: arrivals }, (_, idx) => {
                  const mAge = Math.min(HORIZON_AGE, startAge + (idx + 1) * STEP_YEARS);
                  const mx = ageToX(mAge);
                  return (
                    <g key={idx}>
                      <circle
                        cx={mx}
                        cy={TRACK_Y}
                        r="6.5"
                        fill="var(--surface)"
                        stroke={hasSnappedBack ? 'var(--line)' : 'var(--sage)'}
                        strokeWidth="2"
                      />
                      <text
                        x={mx}
                        y={TRACK_Y + 26}
                        textAnchor="middle"
                        fill="var(--muted)"
                        fontSize="10"
                        fontFamily="var(--mono)"
                      >
                        ✓ {mAge}
                      </text>
                    </g>
                  );
                })}

                {/* Today anchor */}
                <circle
                  cx={TRACK_X1}
                  cy={TRACK_Y}
                  r={hasSnappedBack ? 9 : 6}
                  fill={hasSnappedBack ? 'var(--sage)' : 'var(--surface)'}
                  stroke={hasSnappedBack ? 'var(--bg)' : 'var(--ink-2)'}
                  strokeWidth="2.5"
                />
                <text
                  x={TRACK_X1}
                  y={hasSnappedBack ? TRACK_Y - 22 : TRACK_Y + 28}
                  textAnchor="start"
                  fill={hasSnappedBack ? 'var(--sage)' : 'var(--ink-2)'}
                  fontSize="10.5"
                  fontFamily="var(--mono)"
                  fontWeight={hasSnappedBack ? '600' : '400'}
                >
                  TODAY · AGE {startAge}
                </text>

                {/* Active simulated position marker (while fast-forwarding) */}
                {!hasSnappedBack && arrivals > 0 && (
                  <circle
                    cx={pointerX}
                    cy={TRACK_Y}
                    r="8"
                    fill="var(--accent)"
                    stroke="var(--bg)"
                    strokeWidth="2.5"
                  />
                )}

                {/* Moving finish line marker */}
                {!hasSnappedBack && (
                  <g>
                    <line
                      x1={nextFinishX}
                      y1={TRACK_Y - 16}
                      x2={nextFinishX}
                      y2={TRACK_Y + 14}
                      stroke="var(--accent)"
                      strokeWidth="2"
                    />
                    <circle cx={nextFinishX} cy={TRACK_Y - 16} r="4.5" fill="var(--accent)" />
                    <text
                      x={Math.min(TRACK_X2 - 58, Math.max(TRACK_X1 + 92, nextFinishX))}
                      y={TRACK_Y - 26}
                      textAnchor="middle"
                      fill="var(--accent)"
                      fontSize="10.5"
                      fontFamily="var(--mono)"
                    >
                      NEXT FINISH LINE (AGE {currentHorizonAge})
                    </text>
                  </g>
                )}

                {/* Age 85 horizon end cap */}
                <circle cx={TRACK_X2} cy={TRACK_Y} r="4.5" fill="var(--muted)" />
                <text
                  x={TRACK_X2}
                  y={TRACK_Y + 26}
                  textAnchor="end"
                  fill="var(--muted)"
                  fontSize="10.5"
                  fontFamily="var(--mono)"
                >
                  HORIZON · AGE {HORIZON_AGE}
                </text>
              </svg>
            </div>

            {/* Active Waiting-Room Status Card */}
            <div
              className={`pl-horizon-card stagefade${hasSnappedBack ? ' reclaimed' : ''}`}
              key={`${milestone.id}-${arrivals}-${hasSnappedBack ? 'out' : 'in'}`}
              aria-live="polite"
            >
              {!hasSnappedBack ? (
                <>
                  <p className="eyebrow plain">
                    {arrivals === 0
                      ? `Waiting-Room Promise · ${milestone.tag}`
                      : `Arrival ${arrivals} Crossed — New Finish Line Appeared`}
                  </p>
                  <p className="pl-horizon-goal">“{currentTargetGoal}”</p>
                  <p className="pl-horizon-note">
                    {latestArrivalNote ??
                      `Right now this feels like the final hurdle before real life begins. Fast-forward ${STEP_YEARS} years to see what happens the morning after you arrive.`}
                  </p>
                </>
              ) : (
                <>
                  <p className="eyebrow plain sage">
                    {data.snapBack.eyebrow} · {todayFormatted}
                  </p>
                  <p className="pl-horizon-goal">{data.snapBack.headline}</p>
                  <p className="pl-horizon-note">
                    {arrivals >= MAX_ARRIVALS
                      ? `After three consecutive arrivals, the simulator had trimmed your horizon from ${summersRemaining} down to ${simulatedSummersAtEnd} summers — and still had “${milestone.nextHorizon}” queued next. `
                      : ''}
                    {data.snapBack.body}
                  </p>
                </>
              )}
            </div>

            {/* Checked-Off Milestone Trail */}
            {arrivals > 0 && (
              <ul className="pl-history" aria-label="Crossed waiting-room milestones">
                {milestone.chain.slice(0, arrivals).map((item, idx) => (
                  <li key={item.goal}>
                    <span className="pl-check-mark" aria-hidden="true">
                      ✓
                    </span>
                    <span className="pl-history-goal">{item.goal}</span>
                    <span className="pl-history-age">
                      Reached at age {Math.min(HORIZON_AGE, startAge + (idx + 1) * STEP_YEARS)}
                    </span>
                  </li>
                ))}
              </ul>
            )}

            {/* Simulator Actions */}
            <div className="pl-actions">
              <div className="pl-actions-left">
                {!hasSnappedBack ? (
                  <>
                    <button
                      type="button"
                      className="btn primary"
                      onClick={handleFastForward}
                    >
                      Fast-Forward to Arrival (+{STEP_YEARS} yrs)
                    </button>
                    <button
                      type="button"
                      className="btn subtle"
                      onClick={handleStepOut}
                    >
                      Step Out Today
                    </button>
                  </>
                ) : (
                  <button
                    type="button"
                    className="btn subtle"
                    onClick={handleReplay}
                  >
                    Replay waiting-room simulation
                  </button>
                )}
              </div>

              <span className="small mono-num">
                {hasSnappedBack
                  ? `Today · ${todayFormatted}`
                  : `Step ${arrivals} of ${MAX_ARRIVALS} · +${STEP_YEARS} yrs per arrival`}
              </span>
            </div>
          </div>
        </Reveal>

        {/* Snap-Back Reflection: Kabir Couplet + Reclaim One Thing This Week */}
        {hasSnappedBack && (
          <div className="pl-snapback stagefade">
            <article className="pl-kabir-plate">
              <p className="eyebrow plain">{data.snapBack.kabir.eyebrow}</p>
              <p className="pl-kabir-hindi">{data.snapBack.kabir.hindi}</p>
              <p className="pl-kabir-eng">“{data.snapBack.kabir.english}”</p>
              <p className="pl-kabir-prov">{data.snapBack.kabir.provenance}</p>
            </article>

            <div className="pl-reclaim-box">
              <p className="eyebrow plain sage">Zero Future Permission Required</p>
              <h3>{data.reclaimTitle}</h3>
              <p className="small" style={{ marginTop: 8, maxWidth: '58ch' }}>
                {data.reclaimIntro}
              </p>

              <div
                className="pl-reclaim-grid"
                role="radiogroup"
                aria-label={data.reclaimTitle}
                onKeyDown={(e) => {
                  const opts = data.reclaimOptions;
                  const idx = opts.findIndex((o) => o.id === reclaimId);
                  if (e.key === 'ArrowRight' || e.key === 'ArrowDown') {
                    e.preventDefault();
                    setReclaimId(opts[(idx + 1 + opts.length) % opts.length].id);
                  } else if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') {
                    e.preventDefault();
                    setReclaimId(opts[(idx - 1 + opts.length) % opts.length].id);
                  }
                }}
              >
                {data.reclaimOptions.map((opt) => {
                  const chosen = reclaimId === opt.id;
                  return (
                    <button
                      key={opt.id}
                      type="button"
                      role="radio"
                      aria-checked={chosen}
                      className="pl-reclaim-card"
                      onClick={() => setReclaimId(opt.id)}
                    >
                      <div>
                        <p className="pl-reclaim-title">{opt.title}</p>
                        <p className="pl-reclaim-sub" style={{ marginTop: 8 }}>
                          {opt.subtitle}
                        </p>
                      </div>
                      <span className="pl-reclaim-state">
                        {chosen ? '● Reclaimed for this week' : '○ Choose this'}
                      </span>
                    </button>
                  );
                })}
              </div>

              {selectedReclaim && (
                <div className="pl-reclaim-confirm stagefade" aria-live="polite">
                  <p>
                    <strong>This week:</strong> {selectedReclaim.affirmation}
                  </p>
                </div>
              )}
            </div>
          </div>
        )}

        {/* Contemplative Lenses */}
        <Reveal delay={90}>
          <div className="pl-lenses">
            {data.lenses.map((lens, idx) => (
              <article
                key={lens.attribution}
                className={`pl-lens${idx === 1 ? ' sage' : ''}`}
              >
                <p className={`eyebrow plain${idx === 1 ? ' sage' : ''}`}>{lens.attribution}</p>
                <h3>{lens.title}</h3>
                <p>{lens.summary}</p>
                <p className="pl-lens-takeaway">{lens.takeaway}</p>
              </article>
            ))}
          </div>
        </Reveal>
      </div>
    </section>
  );
}
