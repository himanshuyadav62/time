import { useMemo, useState } from 'react';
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

export default function Ending() {
  const [text, setText] = useState('');
  const [today] = useState(() => todayISO());
  const [doneDates, setDoneDates] = useState<string[]>(() => {
    try { return JSON.parse(localStorage.getItem('tt-days') || '[]'); } catch { return []; }
  });
  const doneToday = doneDates.includes(today);

  const streak = useMemo(() => {
    let n = 0;
    let cursor = doneDates.includes(today) ? today : addDaysISO(today, -1);
    const set = new Set(doneDates);
    while (set.has(cursor)) { n++; cursor = addDaysISO(cursor, -1); }
    return n;
  }, [doneDates, today]);

  const markDone = () => {
    const next = Array.from(new Set([...doneDates, today])).sort();
    setDoneDates(next);
    localStorage.setItem('tt-days', JSON.stringify(next));
  };

  return (
    <section id="today" style={{ textAlign: 'center' }}>
      <div className="wrap">
        <Reveal>
          <p className="kicker" style={{ justifyContent: 'center' }}>The ending</p>
          <h2 className="ending-big">What will you do<br />with <em>today?</em></h2>
          <p className="lede" style={{ margin: '14px auto 0' }}>
            Yesterday is memory. Tomorrow is imagination. The only time you ever actually hold in your hands is right now.
          </p>
        </Reveal>

        <div className="grid2" style={{ marginTop: 32, textAlign: 'left', alignItems: 'stretch' }}>
          <Reveal>
            <div className="card" style={{ height: '100%' }}>
              <p className="tag">Today · {today}</p>
              <h3 style={{ marginTop: 6 }}>Pick one small, real thing</h3>
              {doneToday ? (
                <>
                  <p className="persp-quote" style={{ fontSize: '1.4rem', marginTop: 8 }}>Done for today. ✓</p>
                  <p style={{ marginTop: 8 }}>Streak: <b>{streak} day{streak === 1 ? '' : 's'}</b> — small days add up.</p>
                </>
              ) : (
                <>
                  <label className="field" htmlFor="today-thing">Today I will…</label>
                  <input id="today-thing" type="text" value={text} placeholder="e.g. walk 20 minutes · call Mum · read 10 pages" onChange={(e) => setText(e.target.value)} />
                  <button type="button" className="btn primary" style={{ marginTop: 14 }} disabled={!text.trim()} onClick={markDone}>
                    ✓ I did it today
                  </button>
                  <p className="small" style={{ marginTop: 10 }}>Stored on this device only. {streak > 0 ? `Streak: ${streak} day(s).` : 'Start day one today.'}</p>
                </>
              )}
              <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap', marginTop: 16 }}>
                <a className="btn" href="#letter">✉ Write to future-you</a>
                <a className="btn" href="#top">↑ Back to dawn</a>
              </div>
            </div>
          </Reveal>
          <Reveal delay={80}>
            <figure className="card" style={{ height: '100%', padding: 16 }}>
              <img src={commonsImg('Apollo 11 bootprint.jpg', 900)} alt="Buzz Aldrin's bootprint in lunar dust, Apollo 11, 1969"
                style={{ borderRadius: 12, width: '100%', height: '100%', minHeight: 220, objectFit: 'cover' }} loading="lazy" />
              <figcaption className="credit" style={{ marginTop: 8 }}>
                Apollo 11 bootprint — NASA, 21 July 1969 · Public domain. With no wind on the Moon, one small step can last millennia.
              </figcaption>
            </figure>
          </Reveal>
        </div>
      </div>
    </section>
  );
}
