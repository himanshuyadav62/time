import { useEffect, useMemo, useRef, useState } from 'react';
import { Reveal, SectionHead } from './shared';
import { useTime } from '../context/TimeContext';
import wisdom from '../data/wisdom.json';
import '../styles/wisdom-chapters.css';

type ReleaseState = 'idle' | 'running' | 'paused' | 'settled';

const RELEASE_TOTAL = wisdom.clockVsMind.release.duration;
const TICK_COUNT = 60;
const BEZEL_R = 104;
const CX = 120;
const CY = 120;

function pad2(n: number): string {
  return String(n).padStart(2, '0');
}

function formatClock(d: Date): string {
  return `${pad2(d.getHours())}:${pad2(d.getMinutes())}:${pad2(d.getSeconds())}`;
}

function formatLocalDate(d: Date): string {
  return d.toLocaleDateString('en-GB', {
    weekday: 'short',
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });
}

export default function ClockVsMind() {
  const { reduced } = useTime();
  const data = wisdom.clockVsMind;

  // Live local clock updated every second
  const [now, setNow] = useState<Date>(() => new Date());

  // Default to two familiar loops active so visitors immediately see the wings
  const [activeLoops, setActiveLoops] = useState<Record<string, boolean>>({
    embarrassment: true,
    'future-success': true,
    'waiting-friday': false,
    'comparing-peers': false,
    'better-me': false,
  });
  const [focusedLoopId, setFocusedLoopId] = useState<string>('future-success');

  // 10-second tactile release countdown state
  const [releaseState, setReleaseState] = useState<ReleaseState>('idle');
  const [elapsedMs, setElapsedMs] = useState(0);
  const elapsedRef = useRef(0);

  useEffect(() => {
    const id = window.setInterval(() => setNow(new Date()), 1000);
    return () => window.clearInterval(id);
  }, []);

  useEffect(() => {
    if (releaseState !== 'running') return;
    const stepMs = reduced ? 1000 : 100;
    const totalMs = RELEASE_TOTAL * 1000;
    const id = window.setInterval(() => {
      const next = Math.min(totalMs, elapsedRef.current + stepMs);
      elapsedRef.current = next;
      setElapsedMs(next);
      if (next >= totalMs) {
        window.clearInterval(id);
        setReleaseState('settled');
        setActiveLoops({
          embarrassment: false,
          'future-success': false,
          'waiting-friday': false,
          'comparing-peers': false,
          'better-me': false,
        });
      }
    }, stepMs);
    return () => window.clearInterval(id);
  }, [releaseState, reduced]);

  const toggleLoop = (id: string) => {
    if (releaseState === 'running' || releaseState === 'paused' || releaseState === 'settled') {
      elapsedRef.current = 0;
      setReleaseState('idle');
      setElapsedMs(0);
    }
    setFocusedLoopId(id);
    setActiveLoops((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const startRelease = () => {
    elapsedRef.current = 0;
    setElapsedMs(0);
    setReleaseState('running');
  };

  const togglePauseRelease = () => {
    setReleaseState((s) => (s === 'running' ? 'paused' : s === 'paused' ? 'running' : s));
  };

  const resetRelease = () => {
    elapsedRef.current = 0;
    setReleaseState('idle');
    setElapsedMs(0);
  };

  // Calculate raw past/future stretch from active mental loops
  const { pastPct, futurePct, nowPct, activeCount, pendulumAngle } = useMemo(() => {
    let rawPast = 0;
    let rawFuture = 0;
    let count = 0;
    for (const loop of data.loops) {
      if (!activeLoops[loop.id]) continue;
      count += 1;
      if (loop.direction === 'past') rawPast += loop.weight;
      else if (loop.direction === 'future') rawFuture += loop.weight;
      else {
        rawPast += loop.weight * 0.52;
        rawFuture += loop.weight * 0.52;
      }
    }

    // Dissolve wings smoothly across the 10-second release
    const dissolve =
      releaseState === 'settled'
        ? 1
        : releaseState === 'running' || releaseState === 'paused'
          ? Math.min(1, elapsedMs / (RELEASE_TOTAL * 1000))
          : 0;
    const remain = 1 - dissolve;

    // Scale so all 5 loops squeeze NOW down to a 4% hairline sliver
    const maxWingSum = 96;
    const rawSum = rawPast + rawFuture;
    const scale = rawSum > maxWingSum ? maxWingSum / rawSum : 1;

    const p = Math.round(rawPast * scale * remain);
    const f = Math.round(rawFuture * scale * remain);
    const normalizedP = p + f > 96 ? Math.round((p / (p + f)) * 96) : p;
    const normalizedF = p + f > 96 ? 96 - normalizedP : f;
    const normalizedN = count === 0 || dissolve >= 1 ? 100 : Math.max(4, 100 - normalizedP - normalizedF);

    // Pendulum swing angle: net bias + alternating gentle swing per second when motion allowed
    const loadRatio = (normalizedP + normalizedF) / 96;
    const bias = ((normalizedF - normalizedP) / 48) * 18;
    const swing =
      reduced || loadRatio < 0.04
        ? 0
        : Math.sin(now.getSeconds() * 0.9) * (24 * loadRatio);
    const angle = Math.max(-36, Math.min(36, bias + swing));

    return {
      pastPct: normalizedP,
      futurePct: normalizedF,
      nowPct: normalizedN,
      activeCount: count,
      pendulumAngle: angle,
    };
  }, [activeLoops, data.loops, elapsedMs, now, reduced, releaseState]);

  // Clock hand angles
  const seconds = now.getSeconds();
  const minutes = now.getMinutes() + seconds / 60;
  const hours = (now.getHours() % 12) + minutes / 60;
  const secDeg = seconds * 6;
  const minDeg = minutes * 6;
  const hrDeg = hours * 30;

  const elapsedSec = elapsedMs / 1000;
  const remainingSec = Math.max(0, Math.ceil(RELEASE_TOTAL - elapsedSec));
  const releaseProgressPct = Math.min(100, (elapsedMs / (RELEASE_TOTAL * 1000)) * 100);
  const breathCue =
    data.release.phases.find((p) => elapsedSec <= p.until)?.cue ??
    data.release.phases[data.release.phases.length - 1].cue;

  const focusedLoop = data.loops.find((l) => l.id === focusedLoopId) ?? data.loops[0];

  // Pendulum coordinates in viewBox 0 0 460 116
  const pivotX = 230;
  const pivotY = 14;
  const armLen = 78;
  const rad = (pendulumAngle * Math.PI) / 180;
  const bobX = pivotX + Math.sin(rad) * armLen;
  const bobY = pivotY + Math.cos(rad) * armLen;

  const bezelTicks = useMemo(
    () =>
      Array.from({ length: TICK_COUNT }, (_, i) => {
        const angle = (i * 6 * Math.PI) / 180;
        const isHour = i % 5 === 0;
        const r1 = isHour ? BEZEL_R - 11 : BEZEL_R - 5;
        const r2 = BEZEL_R - 1;
        return {
          i,
          isHour,
          x1: CX + Math.sin(angle) * r1,
          y1: CY - Math.cos(angle) * r1,
          x2: CX + Math.sin(angle) * r2,
          y2: CY - Math.cos(angle) * r2,
        };
      }),
    []
  );

  return (
    <section id="clock-mind" className="chapter">
      <div className="wrap">
        <SectionHead
          kicker="Act II · Chapter 07 · Clock Time vs. Mind Time"
          title={
            <>
              Clock Time vs.
              <br />
              <em>Mind Time</em>
            </>
          }
          lede={data.lede}
          hint={data.hint}
        />

        <Reveal>
          <div className="cm-stage">
            {/* LEFT INSTRUMENT — THE PRACTICAL CLOCK */}
            <div className="cm-clock-card">
              <div className="cm-clock-head">
                <p className="eyebrow plain sage">The Practical Clock</p>
                <span className="cm-live-pill">
                  <span className="cm-live-dot" aria-hidden="true" />
                  Live local
                </span>
              </div>

              <div className="cm-bezel-wrap">
                <svg
                  className="cm-bezel-svg"
                  viewBox="0 0 240 240"
                  role="img"
                  aria-label={`Live local clock showing ${formatClock(now)}`}
                >
                  {/* Outer quiet bezel */}
                  <circle
                    cx={CX}
                    cy={CY}
                    r={BEZEL_R + 6}
                    fill="var(--bg)"
                    stroke="var(--line)"
                    strokeWidth="1.2"
                  />
                  <circle
                    cx={CX}
                    cy={CY}
                    r={BEZEL_R}
                    fill="none"
                    stroke="var(--line-soft)"
                    strokeWidth="1"
                  />

                  {/* 60 minute/second calibration ticks */}
                  {bezelTicks.map((tk) => (
                    <line
                      key={tk.i}
                      x1={tk.x1}
                      y1={tk.y1}
                      x2={tk.x2}
                      y2={tk.y2}
                      stroke={tk.isHour ? 'var(--ink-2)' : 'var(--line)'}
                      strokeWidth={tk.isHour ? '1.8' : '1'}
                      strokeLinecap="round"
                    />
                  ))}

                  {/* Hour hand */}
                  <line
                    x1={CX}
                    y1={CY}
                    x2={CX}
                    y2={CY - 52}
                    stroke="var(--ink)"
                    strokeWidth="3.2"
                    strokeLinecap="round"
                    transform={`rotate(${hrDeg} ${CX} ${CY})`}
                  />

                  {/* Minute hand */}
                  <line
                    x1={CX}
                    y1={CY}
                    x2={CX}
                    y2={CY - 76}
                    stroke="var(--ink-2)"
                    strokeWidth="2.1"
                    strokeLinecap="round"
                    transform={`rotate(${minDeg} ${CX} ${CY})`}
                  />

                  {/* Second hand */}
                  <line
                    x1={CX}
                    y1={CY + 14}
                    x2={CX}
                    y2={CY - 86}
                    stroke="var(--sage)"
                    strokeWidth="1.3"
                    strokeLinecap="round"
                    transform={`rotate(${secDeg} ${CX} ${CY})`}
                  />

                  <circle cx={CX} cy={CY} r="4.5" fill="var(--surface)" stroke="var(--sage)" strokeWidth="2" />
                </svg>
              </div>

              <div>
                <p className="cm-digital" aria-live="off">
                  {formatClock(now)}
                </p>
                <p className="cm-date-sub">{formatLocalDate(now)}</p>
              </div>

              <p className="cm-clock-caption">{data.clockCaption}</p>
            </div>

            {/* RIGHT INSTRUMENT — THE MIND PENDULUM */}
            <div className="cm-mind-card">
              <div className="cm-mind-head">
                <p className="eyebrow plain">The Mind Pendulum</p>
                <p
                  className={`cm-now-readout${nowPct < 30 ? ' squeezed' : ''}`}
                  aria-live="polite"
                >
                  Present space: <strong>{nowPct}% NOW</strong>
                </p>
              </div>

              {/* SVG Pendulum Arc + Stretched Wings */}
              <div className="cm-pendulum-stage">
                <svg
                  className="cm-pendulum-svg"
                  viewBox="0 0 460 116"
                  role="img"
                  aria-label={`Mind pendulum: Yesterday ${pastPct} percent, Now ${nowPct} percent, Someday ${futurePct} percent.`}
                >
                  {/* Reference arc */}
                  <path
                    d="M 110 74 A 140 140 0 0 0 350 74"
                    fill="none"
                    stroke="var(--line)"
                    strokeWidth="1"
                    strokeDasharray="3 5"
                  />
                  {/* Center plumb line (stillness reference) */}
                  <line
                    x1={pivotX}
                    y1={pivotY}
                    x2={pivotX}
                    y2={pivotY + armLen + 14}
                    stroke="var(--sage)"
                    strokeWidth="1"
                    strokeDasharray="2 4"
                    opacity="0.6"
                  />

                  {/* Labels */}
                  <text
                    x="32"
                    y="34"
                    fill="var(--dusk)"
                    fontSize="10.5"
                    fontFamily="var(--mono)"
                  >
                    YESTERDAY ({pastPct}%)
                  </text>
                  <text
                    x={pivotX}
                    y="112"
                    textAnchor="middle"
                    fill="var(--sage)"
                    fontSize="10"
                    fontFamily="var(--mono)"
                  >
                    STILL CENTER · NOW
                  </text>
                  <text
                    x="428"
                    y="34"
                    textAnchor="end"
                    fill="var(--accent)"
                    fontSize="10.5"
                    fontFamily="var(--mono)"
                  >
                    SOMEDAY ({futurePct}%)
                  </text>

                  {/* Active pendulum arm */}
                  <line
                    x1={pivotX}
                    y1={pivotY}
                    x2={bobX}
                    y2={bobY}
                    stroke={nowPct > 85 ? 'var(--sage)' : 'var(--ink-2)'}
                    strokeWidth="1.8"
                  />
                  <circle cx={pivotX} cy={pivotY} r="3.5" fill="var(--muted)" />
                  <circle
                    cx={bobX}
                    cy={bobY}
                    r="9.5"
                    fill={nowPct > 85 ? 'var(--sage)' : 'var(--accent)'}
                    stroke="var(--bg)"
                    strokeWidth="2.5"
                  />
                </svg>

                <div className="cm-wings-legend" aria-hidden="true">
                  <span className="cm-wing-lbl-past">← Foggy Yesterday</span>
                  <span className="cm-wing-lbl-now">NOW ({nowPct}%)</span>
                  <span className="cm-wing-lbl-future">Anxious Someday →</span>
                </div>

                <div className="cm-wings-bar" aria-hidden="true">
                  <div
                    className="cm-wing past"
                    style={{ width: `${pastPct}%`, opacity: pastPct > 0 ? 1 : 0 }}
                  >
                    {pastPct >= 18 ? 'Past' : ''}
                  </div>
                  <div className="cm-wing now" style={{ width: `${nowPct}%` }}>
                    {nowPct >= 14 ? 'NOW' : ''}
                  </div>
                  <div
                    className="cm-wing future"
                    style={{ width: `${futurePct}%`, opacity: futurePct > 0 ? 1 : 0 }}
                  >
                    {futurePct >= 18 ? 'Someday' : ''}
                  </div>
                </div>
              </div>

              {/* Mental Loops Toggle List */}
              <div className="cm-loops-wrap">
                <p className="cm-loops-label">
                  Active mental loops ({activeCount} of {data.loops.length}) — toggle to test
                </p>
                <div className="cm-loops-list" role="group" aria-label="Toggle mental loops">
                  {data.loops.map((loop) => {
                    const isOn = !!activeLoops[loop.id];
                    return (
                      <button
                        key={loop.id}
                        type="button"
                        className={`cm-loop-btn${loop.direction === 'past' ? ' past-loop' : ''}`}
                        aria-pressed={isOn}
                        onClick={() => toggleLoop(loop.id)}
                      >
                        <span className="cm-loop-check" aria-hidden="true">
                          {isOn ? '✓' : ''}
                        </span>
                        <span className="cm-loop-text">{loop.label}</span>
                        <span className="cm-loop-tense">{loop.tense}</span>
                      </button>
                    );
                  })}
                </div>
                <p className="cm-loop-note" aria-live="polite">
                  {activeCount === 0
                    ? 'No mental loops held open — notice how wide the present moment feels alongside the ordinary clock.'
                    : focusedLoop.note}
                </p>
              </div>

              {/* Tactile 10-Second Release Console */}
              <div
                className={`cm-release${releaseState === 'running' || releaseState === 'settled' ? ' active' : ''}`}
              >
                <div className="cm-release-row">
                  <div>
                    <p className="eyebrow plain sage">Tactile Release</p>
                    <p className="small" style={{ marginTop: 4 }}>
                      {releaseState === 'running'
                        ? 'Dissolving yesterday and someday — stay with one slow breath.'
                        : releaseState === 'paused'
                          ? 'Countdown paused. Resume whenever ready, or reset.'
                          : 'Let the past and future wings dissolve for ten unhurried seconds.'}
                    </p>
                  </div>

                  <div className="cm-release-actions">
                    {releaseState === 'idle' || releaseState === 'settled' ? (
                      <button
                        type="button"
                        className="btn primary"
                        onClick={startRelease}
                      >
                        {data.release.startLabel}
                      </button>
                    ) : (
                      <>
                        <button
                          type="button"
                          className="btn subtle"
                          onClick={togglePauseRelease}
                        >
                          {releaseState === 'running'
                            ? data.release.pauseLabel
                            : data.release.resumeLabel}
                        </button>
                        <button
                          type="button"
                          className="btn"
                          onClick={resetRelease}
                        >
                          {data.release.resetLabel}
                        </button>
                      </>
                    )}
                  </div>
                </div>

                {(releaseState === 'running' || releaseState === 'paused') && (
                  <div className="cm-breath-box stagefade" aria-live="polite">
                    <div className="cm-breath-top">
                      <p className="cm-breath-cue">{breathCue}</p>
                      <span className="cm-breath-sec">{remainingSec}s</span>
                    </div>
                    <div
                      className="cm-breath-track"
                      role="progressbar"
                      aria-label="Ten second stillness release"
                      aria-valuemin={0}
                      aria-valuemax={RELEASE_TOTAL}
                      aria-valuenow={Math.round(elapsedSec)}
                    >
                      <div
                        className="cm-breath-fill"
                        style={{ width: `${releaseProgressPct}%` }}
                      />
                    </div>
                  </div>
                )}

                {releaseState === 'settled' && (
                  <div className="cm-settled stagefade" aria-live="polite">
                    <h4>{data.release.settledHeadline}</h4>
                    <p>{data.release.settledBody}</p>
                  </div>
                )}
              </div>
            </div>
          </div>
        </Reveal>

        {/* Contemplative Lenses */}
        <Reveal delay={80}>
          <div className="cm-lenses">
            {data.lenses.map((lens, idx) => (
              <article
                key={lens.attribution}
                className={`cm-lens${idx === 1 ? ' sage' : ''}`}
              >
                <p className={`eyebrow plain${idx === 1 ? ' sage' : ''}`}>{lens.attribution}</p>
                <h3>{lens.title}</h3>
                <p>{lens.summary}</p>
                <p className="cm-lens-takeaway">{lens.takeaway}</p>
              </article>
            ))}
          </div>
        </Reveal>
      </div>
    </section>
  );
}
