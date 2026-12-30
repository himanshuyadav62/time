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
  const [text, setText] = useState('');
  const [today, setToday] = useState(() => todayISO());
  const [doneDates, setDoneDates] = useState<string[]>(() => {
    try {
      return JSON.parse(localStorage.getItem('tt-days') || '[]');
    } catch {
      return [];
    }
  });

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
        setToday(todayISO());
        scheduleMidnightRefresh();
      }, delay);
    };

    const syncNow = () => {
      const current = todayISO();
      setToday((prev) => (prev === current ? prev : current));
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

  const streak = useMemo(() => {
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
    const currentDay = todayISO();
    setToday(currentDay);
    setDoneDates((prev) => {
      const next = Array.from(new Set([...prev, currentDay])).sort();
      localStorage.setItem('tt-days', JSON.stringify(next));
      return next;
    });
  };

  return (
    <section id="today" className="chapter ending-section">
      <div className="wrap">
        <Reveal>
          <p className="eyebrow plain">Act IV · Chapter 13 · The Closing Ritual</p>
          <h2 className="ending-headline">
            What will you do
            <br />
            with <em>today?</em>
          </h2>
          <p className="lede" style={{ margin: '18px auto 0' }}>
            Yesterday is memory. Tomorrow is imagination. The only time you ever actually hold in
            your hands is right now.
          </p>
        </Reveal>

        <div className="ending-spread">
          <Reveal>
            <div className="ritual-card">
              <div>
                <p className="eyebrow plain">Today · {today}</p>
                <h3 style={{ marginTop: 8 }}>Pick one small, real thing</h3>

                {doneToday ? (
                  <div className="stagefade" style={{ marginTop: 18 }}>
                    <p
                      className="serif"
                      style={{ fontSize: 'clamp(1.7rem, 3vw, 2.3rem)', fontStyle: 'italic', color: 'var(--sage)' }}
                    >
                      Checked in for today.
                    </p>
                    <p style={{ marginTop: 8, color: 'var(--ink-2)' }}>
                      Current streak:{' '}
                      <strong style={{ color: 'var(--ink)' }}>
                        {streak} day{streak === 1 ? '' : 's'}
                      </strong>{' '}
                      — quiet days add up.
                    </p>
                  </div>
                ) : (
                  <div style={{ marginTop: 18 }}>
                    <label className="field" htmlFor="today-thing">
                      Today I will…
                    </label>
                    <input
                      id="today-thing"
                      type="text"
                      value={text}
                      placeholder="e.g. walk 20 minutes · call Mum · read 10 pages"
                      onChange={(e) => setText(e.target.value)}
                    />
                    <button
                      type="button"
                      className="btn primary"
                      style={{ marginTop: 14 }}
                      disabled={!text.trim()}
                      onClick={markDone}
                    >
                      Mark today done
                    </button>
                    <p className="small" style={{ marginTop: 12 }}>
                      Stored privately on this device.{' '}
                      {streak > 0 ? `Active streak: ${streak} day${streak === 1 ? '' : 's'}.` : 'Begin day one today.'}
                    </p>
                  </div>
                )}

                {/* Subtle 7-day presence tracker */}
                <div className="week-dots" aria-label="Last seven days check-in record">
                  {recent7.map((d) => (
                    <div className="day-dot-wrap" key={d}>
                      <span
                        className={`day-dot${doneSet.has(d) ? ' done' : ''}${d === today ? ' today' : ''}`}
                        title={`${d}${doneSet.has(d) ? ' — done' : ''}`}
                      />
                      <span className="day-dot-lbl">{shortWeekday(d)}</span>
                    </div>
                  ))}
                </div>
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
                Apollo 11 bootprint — NASA, 21 July 1969 · Public domain. With no wind on the Moon,
                one small step can endure for millennia.
              </figcaption>
            </figure>
          </Reveal>
        </div>
      </div>
    </section>
  );
}
