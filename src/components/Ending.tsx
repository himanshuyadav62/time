import { useEffect, useMemo, useState } from 'react';
import { Reveal } from './shared';
import { commonsImg } from '../lib/time';

function todayISO(): string {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}

function addDaysISO(iso: string, delta: number): string {
  const [y, m, d] = iso.split('-').map(Number);
  const dt = new Date(y, m - 1, d + delta);
  return `${dt.getFullYear()}-${String(dt.getMonth() + 1).padStart(2, '0')}-${String(dt.getDate()).padStart(2, '0')}`;
}

function shortWeekday(iso: string): string {
  const [y, m, d] = iso.split('-').map(Number);
  return new Date(y, m - 1, d).toLocaleDateString('en-GB', { weekday: 'narrow' });
}

export default function Ending() {
  const [today, setToday] = useState(() => todayISO());
  const [doneDates, setDoneDates] = useState<string[]>(() => {
    try {
      return JSON.parse(localStorage.getItem('tt-days') || '[]');
    } catch {
      return [];
    }
  });
  const [dayNotes, setDayNotes] = useState<Record<string, string>>(() => {
    try {
      const parsed = JSON.parse(localStorage.getItem('tt-day-notes') || '{}');
      return parsed && typeof parsed === 'object' ? parsed : {};
    } catch {
      return {};
    }
  });
  const [text, setText] = useState(() => dayNotes[todayISO()] ?? '');
  const [editingToday, setEditingToday] = useState(false);

  // Refresh local date automatically across local midnight and when returning to the tab
  useEffect(() => {
    let timer: ReturnType<typeof setTimeout> | null = null;

    const scheduleMidnightRefresh = () => {
      const now = new Date();
      const nextMidnight = new Date(
        now.getFullYear(),
        now.getMonth(),
        now.getDate() + 1,
        0,
        0,
        0,
        100
      );
      const delay = Math.max(1000, nextMidnight.getTime() - now.getTime());
      timer = setTimeout(() => {
        const nextDay = todayISO();
        setToday(nextDay);
        setEditingToday(false);
        scheduleMidnightRefresh();
      }, delay);
    };

    const syncNow = () => {
      const current = todayISO();
      setToday((prev) => {
        if (prev === current) return prev;
        setEditingToday(false);
        return current;
      });
    };

    const onVisibility = () => {
      if (document.visibilityState === 'visible') syncNow();
    };

    scheduleMidnightRefresh();
    document.addEventListener('visibilitychange', onVisibility);
    window.addEventListener('focus', syncNow);

    return () => {
      if (timer) clearTimeout(timer);
      document.removeEventListener('visibilitychange', onVisibility);
      window.removeEventListener('focus', syncNow);
    };
  }, []);

  const doneSet = useMemo(() => new Set(doneDates), [doneDates]);
  const doneToday = doneSet.has(today);
  const savedTodayNote = dayNotes[today] ?? '';

  const recentPresentDays = useMemo(() => {
    let n = 0;
    let cursor = doneSet.has(today) ? today : addDaysISO(today, -1);
    while (doneSet.has(cursor)) {
      n++;
      cursor = addDaysISO(cursor, -1);
    }
    return n;
  }, [doneSet, today]);

  const recent7 = useMemo(
    () => Array.from({ length: 7 }, (_, i) => addDaysISO(today, i - 6)),
    [today]
  );

  // Recompute current local date at click time so an open tab past midnight never logs yesterday
  const markDone = () => {
    const trimmed = text.trim();
    if (!trimmed) return;
    const currentDay = todayISO();
    setToday(currentDay);
    setDoneDates((prev) => {
      const next = Array.from(new Set([...prev, currentDay])).sort();
      localStorage.setItem('tt-days', JSON.stringify(next));
      return next;
    });
    setDayNotes((prev) => {
      const next = { ...prev, [currentDay]: trimmed };
      localStorage.setItem('tt-day-notes', JSON.stringify(next));
      return next;
    });
    setEditingToday(false);
  };

  return (
    <section id="today" className="chapter band-alt ending-section">
      <div className="wrap">
        <Reveal>
          <p className="eyebrow plain">Act IV · Chapter 18 · The Closing Ritual</p>
          <h2 className="ending-headline">
            What will you do
            <br />
            with <em>today?</em>
          </h2>
          <p className="lede" style={{ margin: '18px auto 0' }}>
            Yesterday is memory. Tomorrow is imagination. People rarely postpone living by twenty
            years — they postpone it by one day at a time.
          </p>
        </Reveal>

        <div className="ending-spread">
          <Reveal>
            <div className="ritual-card">
              <div>
                <p className="eyebrow plain">Today · {today}</p>
                <h3 style={{ marginTop: 8 }}>Break tomorrow’s loop — one small honest act today</h3>

                {doneToday && !editingToday ? (
                  <div className="stagefade" style={{ marginTop: 18 }}>
                    <p
                      className="serif"
                      style={{ fontSize: 'clamp(1.7rem, 3vw, 2.3rem)', fontStyle: 'italic', color: 'var(--sage)' }}
                    >
                      Today’s intention is set.
                    </p>
                    {savedTodayNote && (
                      <div
                        style={{
                          marginTop: 12,
                          padding: '12px 16px',
                          borderRadius: 'var(--radius-sm)',
                          background: 'var(--bg)',
                          border: '1px solid var(--line)',
                          borderLeft: '2px solid var(--sage)',
                        }}
                      >
                        <p className="mono-num" style={{ fontSize: '0.68rem', textTransform: 'uppercase', letterSpacing: '0.1em', color: 'var(--muted)' }}>
                          Saved for {today}
                        </p>
                        <p style={{ marginTop: 4, color: 'var(--ink)', fontSize: '1rem' }}>
                          “{savedTodayNote}”
                        </p>
                      </div>
                    )}
                    <div style={{ display: 'flex', alignItems: 'center', gap: 14, flexWrap: 'wrap', marginTop: 12 }}>
                      <p className="small">
                        {recentPresentDays > 1
                          ? `${recentPresentDays} quiet days met in a row — no score to chase, just today.`
                          : 'One unpostponed day, lived in the open.'}
                      </p>
                      <button
                        type="button"
                        className="btn subtle"
                        style={{ minHeight: 32, padding: '4px 12px', fontSize: '0.78rem' }}
                        onClick={() => {
                          setText(savedTodayNote);
                          setEditingToday(true);
                        }}
                      >
                        Edit note
                      </button>
                    </div>
                  </div>
                ) : (
                  <div style={{ marginTop: 18 }}>
                    <label className="field" htmlFor="today-thing">
                      One thing I won’t push to tomorrow…
                    </label>
                    <input
                      id="today-thing"
                      type="text"
                      value={text}
                      placeholder="e.g. call Mum unhurried · walk 20 minutes · say the honest thing"
                      onChange={(e) => setText(e.target.value)}
                    />
                    <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap', marginTop: 14 }}>
                      <button
                        type="button"
                        className="btn primary"
                        disabled={!text.trim()}
                        onClick={markDone}
                      >
                        {doneToday ? 'Save updated note' : 'Meet today'}
                      </button>
                      {editingToday && (
                        <button type="button" className="btn" onClick={() => setEditingToday(false)}>
                          Cancel
                        </button>
                      )}
                    </div>
                    <p className="small" style={{ marginTop: 12 }}>
                      Stored privately in this browser.{' '}
                      {recentPresentDays > 0
                        ? `Recent rhythm: ${recentPresentDays} day${recentPresentDays === 1 ? '' : 's'} met.`
                        : 'Begin with a 5-minute version right now.'}
                    </p>
                  </div>
                )}

                {/* Subtle 7-day presence record */}
                <div className="week-dots" aria-label="Last seven days presence record">
                  {recent7.map((d) => (
                    <div className="day-dot-wrap" key={d}>
                      <span
                        className={`day-dot${doneSet.has(d) ? ' done' : ''}${d === today ? ' today' : ''}`}
                        title={`${d}${dayNotes[d] ? ` — ${dayNotes[d]}` : doneSet.has(d) ? ' — met' : ''}`}
                      />
                      <span className="day-dot-lbl">{shortWeekday(d)}</span>
                    </div>
                  ))}
                </div>

                {/* Quiet closing epigraph: Kabir + Seneca */}
                <p
                  className="small"
                  style={{
                    marginTop: 20,
                    paddingTop: 14,
                    borderTop: '1px solid var(--line-soft)',
                    color: 'var(--ink-2)',
                  }}
                >
                  <em>“Heera janam amol tha, kaudi badle jaay”</em> — this birth is a priceless
                  diamond, not to be traded away on autopilot (Kabir, <em>Kavita Kaumudi</em> 1918
                  &amp; <em>Granthavali</em> tradition). As Seneca wrote in{' '}
                  <em>De Brevitate Vitae</em>: live immediately.
                </p>
              </div>

              <div
                style={{
                  display: 'flex',
                  gap: 16,
                  flexWrap: 'wrap',
                  paddingTop: 18,
                  borderTop: '1px solid var(--line-soft)',
                }}
              >
                <a className="text-link" href="#letter">
                  Write to future-you
                </a>
                <a className="text-link" href="#top">
                  Return to dawn ↑
                </a>
              </div>
            </div>
          </Reveal>

          <Reveal delay={80}>
            <figure className="bootprint-plate">
              <img
                src={commonsImg('Apollo 11 bootprint.jpg', 900)}
                alt="Buzz Aldrin's bootprint in lunar dust, Apollo 11, 21 July 1969"
                loading="lazy"
              />
              <figcaption className="credit">
                Apollo 11 bootprint — NASA / Buzz Aldrin, 21 July 1969 · Public domain. With no wind
                on the Moon, one small step can endure for millennia.
              </figcaption>
            </figure>
          </Reveal>
        </div>
      </div>
    </section>
  );
}
