import { useEffect, useId, useMemo, useRef, useState, type FormEvent } from 'react';
import { Reveal, SectionHead } from './shared';
import { useTime } from '../context/TimeContext';
import data from '../data/impermanence.json';
import '../styles/contemplative-chapters.css';

type ViewMode = 'inside' | 'witness';

type ThoughtLoop = {
  id: string;
  tag: string;
  inside: string;
  witness: string;
  custom?: boolean;
};

const STILLNESS_SECONDS = 60;
const MAX_SELECTED = 4;

const SKY_STARS = [
  { x: 14, y: 18, r: 0.55, o: 0.65 },
  { x: 28, y: 34, r: 0.4, o: 0.45 },
  { x: 42, y: 14, r: 0.65, o: 0.72 },
  { x: 61, y: 26, r: 0.45, o: 0.5 },
  { x: 78, y: 12, r: 0.6, o: 0.68 },
  { x: 98, y: 22, r: 0.42, o: 0.52 },
  { x: 117, y: 15, r: 0.7, o: 0.76 },
  { x: 134, y: 28, r: 0.45, o: 0.48 },
  { x: 148, y: 16, r: 0.55, o: 0.6 },
  { x: 21, y: 68, r: 0.4, o: 0.32 },
  { x: 70, y: 74, r: 0.45, o: 0.35 },
  { x: 126, y: 64, r: 0.42, o: 0.38 },
];

const LANE_DURATIONS_S = [30, 38, 34, 42];
const LANE_DELAYS_S = [-6, -19, -12, -26];

function formatWitnessPhrase(raw: string): string {
  const cleaned = raw
    .trim()
    .replace(/^["'“”‘’]+|["'“”‘’]+$/g, '')
    .replace(/[.!?]+$/, '');
  const stripped = cleaned.replace(/^(i am |i'm |i’m |i )/i, '');
  const core = stripped.length >= 4 ? stripped : cleaned;
  const lowered = core.charAt(0).toLowerCase() + core.slice(1);
  return `A thought is passing: ‘${lowered}’`;
}

function formatSeconds(sec: number): string {
  const whole = Math.max(0, Math.ceil(sec));
  const mins = Math.floor(whole / 60);
  const rem = whole % 60;
  return `${String(mins).padStart(2, '0')}:${String(rem).padStart(2, '0')}`;
}

export default function WitnessMode() {
  const { reduced } = useTime();
  const customInputId = useId();

  const [loops, setLoops] = useState<ThoughtLoop[]>(() => data.witnessMode.loops);
  const [selectedIds, setSelectedIds] = useState<string[]>(['behind', 'time', 'approval']);
  const [customText, setCustomText] = useState('');
  const [feedback, setFeedback] = useState('');
  const [mode, setMode] = useState<ViewMode>('inside');

  // Optional 60-second Stillness timer
  const [elapsedMs, setElapsedMs] = useState(0);
  const [running, setRunning] = useState(false);
  const lastTickRef = useRef<number | null>(null);

  const totalMs = STILLNESS_SECONDS * 1000;
  const completed = elapsedMs >= totalMs;
  const remainingSec = Math.max(0, (totalMs - elapsedMs) / 1000);
  const progressPct = Math.min(100, (elapsedMs / totalMs) * 100);

  useEffect(() => {
    if (!running) {
      lastTickRef.current = null;
      return;
    }

    lastTickRef.current = performance.now();
    const id = window.setInterval(() => {
      const now = performance.now();
      const prev = lastTickRef.current ?? now;
      lastTickRef.current = now;
      const dt = Math.min(now - prev, 1000);

      setElapsedMs((curr) => {
        const next = curr + dt;
        if (next >= totalMs) {
          setRunning(false);
          return totalMs;
        }
        return next;
      });
    }, 200);

    return () => window.clearInterval(id);
  }, [running, totalMs]);

  const activeLoops = useMemo(
    () =>
      selectedIds
        .map((id) => loops.find((l) => l.id === id))
        .filter((item): item is ThoughtLoop => Boolean(item)),
    [loops, selectedIds]
  );

  const toggleLoop = (id: string) => {
    setFeedback('');
    setSelectedIds((prev) => {
      if (prev.includes(id)) {
        if (prev.length <= 1) {
          setFeedback('Keep at least one thought in the sky to notice how it moves.');
          return prev;
        }
        return prev.filter((item) => item !== id);
      }
      if (prev.length >= MAX_SELECTED) {
        setFeedback('Up to 4 thoughts drift at once — deselect one or add a custom thought to replace the earliest.');
        return prev;
      }
      return [...prev, id];
    });
  };

  const handleAddCustom = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const trimmed = customText.trim();
    if (!trimmed) return;

    const id = `custom-${Date.now()}`;
    const entry: ThoughtLoop = {
      id,
      tag: 'Yours',
      inside: trimmed,
      witness: formatWitnessPhrase(trimmed),
      custom: true,
    };

    setLoops((prev) => [...prev, entry]);
    setSelectedIds((prev) => {
      const next = prev.length >= MAX_SELECTED ? [...prev.slice(1), id] : [...prev, id];
      return next;
    });
    setCustomText('');
    setFeedback(`Added “${trimmed}” to the sky.`);
  };

  const handleBeginOrToggleTimer = () => {
    if (completed) {
      setElapsedMs(0);
      setMode('witness');
      setRunning(true);
      return;
    }
    if (!running && elapsedMs === 0) {
      setMode('witness');
    }
    setRunning((r) => !r);
  };

  const handleResetTimer = () => {
    setRunning(false);
    setElapsedMs(0);
  };

  return (
    <section id="witness" className="chapter">
      <div className="wrap">
        <SectionHead
          kicker="Attention Instrument · Osho · Advaita Drig-Drishya · Krishnamurti"
          title={
            <>
              Witness Mode
              <br />
              <em>(Sakshi)</em>
            </>
          }
          lede={data.witnessMode.intro}
          hint="Select 2–4 familiar thoughts, then switch between Inside the Thought and Witness View"
        />

        {/* Three Contemplative Lineages */}
        <Reveal>
          <div className="wm-lineage">
            {data.witnessMode.lineages.map((item, idx) => (
              <article className="wm-lineage-item" key={item.source}>
                <p className={`eyebrow plain${idx === 1 ? ' sage' : idx === 2 ? ' dusk' : ''}`}>
                  {item.source}
                </p>
                <h3 className="wm-lineage-title">{item.concept}</h3>
                <p className="wm-lineage-note">{item.note}</p>
              </article>
            ))}
          </div>
        </Reveal>

        {/* Step 1: Select recurring mental loops or add your own */}
        <Reveal delay={40}>
          <div className="wm-picker">
            <div className="wm-picker-head">
              <div>
                <p className="eyebrow plain">Step 01 · Recurring Mental Loops</p>
                <h3 style={{ marginTop: 6, fontSize: 'clamp(1.45rem, 2.4vw, 1.85rem)' }}>
                  Which thoughts visit you most often?
                </h3>
              </div>
              <p className="wm-picker-count">
                <b>{selectedIds.length}</b> of {MAX_SELECTED} active · choose 2–4 loops
              </p>
            </div>

            <div className="wm-loops-grid" role="group" aria-label="Choose recurring thoughts to place in the sky">
              {loops.map((loop) => {
                const pressed = selectedIds.includes(loop.id);
                return (
                  <button
                    key={loop.id}
                    type="button"
                    className="wm-loop-chip"
                    aria-pressed={pressed}
                    onClick={() => toggleLoop(loop.id)}
                  >
                    <span className="wm-loop-dot" aria-hidden="true" />
                    <span>{loop.inside}</span>
                  </button>
                );
              })}
            </div>

            <form className="wm-custom-form" onSubmit={handleAddCustom}>
              <div className="wm-custom-field">
                <label className="field" htmlFor={customInputId}>
                  Or add a recurring thought of your own
                </label>
                <input
                  id={customInputId}
                  type="text"
                  maxLength={90}
                  value={customText}
                  onChange={(e) => setCustomText(e.target.value)}
                  placeholder="e.g. I should have figured this out by now"
                />
              </div>
              <button type="submit" className="btn subtle" disabled={!customText.trim()}>
                Place in sky
              </button>
            </form>

            {feedback && (
              <p className="small" role="status" aria-live="polite" style={{ marginTop: 10 }}>
                {feedback}
              </p>
            )}
          </div>
        </Reveal>

        {/* Step 2: Perceptual Mode Switch + Archival Sky Canvas + Optional 60s Stillness */}
        <Reveal delay={80}>
          <div className="wm-exhibit">
            <div className="wm-mode-bar">
              <div className="wm-mode-switch" role="group" aria-label="Perceptual framing mode">
                <button
                  type="button"
                  className="wm-mode-btn inside"
                  aria-pressed={mode === 'inside'}
                  onClick={() => setMode('inside')}
                >
                  Inside the Thought
                </button>
                <button
                  type="button"
                  className="wm-mode-btn witness"
                  aria-pressed={mode === 'witness'}
                  onClick={() => setMode('witness')}
                >
                  Witness View (Sakshi)
                </button>
              </div>

              <p className="wm-mode-desc" aria-live="polite">
                {mode === 'inside'
                  ? 'First-person identification: the thought fills the frame and feels urgent, close, and personal.'
                  : 'Witness view (Sakshi): the exact same words become weather crossing a quiet, unhurried sky.'}
              </p>
            </div>

            {/* Archival Dark-Linen Sky Exhibit */}
            <div
              className="wm-sky"
              data-mode={mode}
              aria-label={`Perceptual sky showing ${activeLoops.length} thoughts in ${
                mode === 'inside' ? 'Inside the Thought' : 'Witness View'
              } mode`}
            >
              <svg className="wm-sky-stars" viewBox="0 0 160 100" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
                {SKY_STARS.map((s, idx) => (
                  <circle key={idx} cx={s.x} cy={s.y} r={s.r} fill="#faf6ef" opacity={s.o} />
                ))}
              </svg>

              {reduced ? (
                <div className="wm-static-grid">
                  {activeLoops.map((loop) => (
                    <div key={loop.id} className={`wm-static-card ${mode}`}>
                      {mode === 'inside' ? (
                        <>“{loop.inside}”</>
                      ) : (
                        <>
                          <span className="wm-cloud-prefix">Sakshi</span>
                          {loop.witness}
                        </>
                      )}
                    </div>
                  ))}
                </div>
              ) : (
                <div className="wm-lanes">
                  {activeLoops.map((loop, idx) => {
                    const duration = LANE_DURATIONS_S[idx % LANE_DURATIONS_S.length];
                    const delay = LANE_DELAYS_S[idx % LANE_DELAYS_S.length];
                    return (
                      <div className="wm-lane" key={loop.id}>
                        <div
                          className={`wm-cloud ${mode}`}
                          style={{
                            animationDuration: `${duration}s`,
                            animationDelay: `${delay}s`,
                          }}
                        >
                          {mode === 'inside' ? (
                            <>“{loop.inside}”</>
                          ) : (
                            <>
                              <span className="wm-cloud-prefix">Witness</span>
                              {loop.witness}
                            </>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}

              <div className="wm-sky-horizon">
                <span className="wm-sky-horizon-mode">
                  {mode === 'inside' ? 'Identified · First-Person' : 'Observed · Sakshi (Inside Mirror)'}
                </span>
                <span>{reduced ? 'Calm stillness view' : 'Open sky'}</span>
              </div>
            </div>

            {/* Optional 60-Second Stillness Timer */}
            <div className="wm-stillness">
              <div className="wm-stillness-row">
                <div className="wm-stillness-actions">
                  <button type="button" className="btn primary" onClick={handleBeginOrToggleTimer}>
                    {running
                      ? 'Pause stillness'
                      : completed
                        ? 'Sit for 60s again'
                        : elapsedMs > 0
                          ? 'Resume stillness'
                          : 'Begin 60s Stillness'}
                  </button>
                  {(elapsedMs > 0 || running) && (
                    <button type="button" className="btn subtle" onClick={handleResetTimer}>
                      Reset
                    </button>
                  )}
                </div>

                <p className="wm-timer-readout" aria-live="off">
                  {completed ? (
                    <>
                      <b>00:00</b> · 60s stillness complete
                    </>
                  ) : running ? (
                    <>
                      <b>{formatSeconds(remainingSec)}</b> remaining · breathe naturally
                    </>
                  ) : elapsedMs > 0 ? (
                    <>
                      <b>{formatSeconds(remainingSec)}</b> paused
                    </>
                  ) : (
                    <>
                      <b>01:00</b> optional stillness · zero scores
                    </>
                  )}
                </p>
              </div>

              <div
                className="wm-hairline-track"
                role="progressbar"
                aria-label="60 second stillness progress"
                aria-valuemin={0}
                aria-valuemax={STILLNESS_SECONDS}
                aria-valuenow={Math.round(elapsedMs / 1000)}
              >
                <div className="wm-hairline-fill" style={{ width: `${progressPct}%` }} />
              </div>

              <div className={`wm-closing${completed ? ' complete' : ''}`} aria-live="polite">
                <p className="wm-closing-quote">“{data.witnessMode.closingLine}”</p>
                <p className="wm-closing-note">
                  {completed ? data.witnessMode.completedNote : data.witnessMode.stillnessPrompt}
                </p>
              </div>
            </div>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
