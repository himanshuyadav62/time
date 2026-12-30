import { useEffect, useMemo, useState } from 'react';
import { SectionHead, Reveal } from './shared';

type Sealed = { text: string; years: number; deliverISO: string; sealedISO: string };

const PROMPTS = [
  'Which goal I’m chasing today might belong to the crowd?',
  'What ordinary morning joy do I hope I haven’t outgrown?',
  'Forgive yourself in advance for the illusions you couldn’t see yet.',
  'Who do I never want to take for granted?',
];

export default function FutureLetter() {
  const [draft, setDraft] = useState(() => localStorage.getItem('tt-letter-draft') ?? '');
  const [years, setYears] = useState(5);
  const [baseYear] = useState(() => new Date().getFullYear());
  const [sealed, setSealed] = useState<Sealed | null>(() => {
    try {
      return JSON.parse(localStorage.getItem('tt-letter-sealed') || 'null');
    } catch {
      return null;
    }
  });
  const [revealed, setRevealed] = useState(false);

  useEffect(() => {
    localStorage.setItem('tt-letter-draft', draft);
  }, [draft]);

  const openYear = useMemo(() => baseYear + years, [baseYear, years]);

  const insertPrompt = (p: string) => {
    setDraft((prev) => (prev.trim() ? `${prev.trim()}\n\n${p}\n` : `${p}\n`));
  };

  const seal = () => {
    const now = new Date();
    const deliver = new Date(now);
    deliver.setFullYear(deliver.getFullYear() + years);
    const s: Sealed = {
      text: draft.trim(),
      years,
      deliverISO: deliver.toISOString().slice(0, 10),
      sealedISO: now.toISOString().slice(0, 10),
    };
    localStorage.setItem('tt-letter-sealed', JSON.stringify(s));
    localStorage.removeItem('tt-letter-draft');
    setSealed(s);
    setRevealed(false);
  };

  const editAgain = () => {
    localStorage.removeItem('tt-letter-sealed');
    setDraft(sealed?.text ?? '');
    setSealed(null);
    setRevealed(false);
  };

  const download = () => {
    if (!sealed) return;
    const blob = new Blob(
      [
        `A letter to my future self\nSealed: ${sealed.sealedISO} · Open around: ${sealed.deliverISO}\n\n${sealed.text}\n`,
      ],
      { type: 'text/plain' }
    );
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'letter-to-future-me.txt';
    a.click();
    URL.revokeObjectURL(url);
  };

  const deliverYear = sealed ? sealed.deliverISO.slice(0, 4) : String(openYear);

  return (
    <section id="letter" className="chapter band-alt">
      <div className="wrap">
        <SectionHead
          kicker="Act IV · Chapter 12 · Letter to Future You"
          title={
            <>
              Write to the person
              <br />
              you’re <em>becoming</em>
            </>
          }
          lede="Leave a short, honest note for yourself years from now — not a performance checklist, just a human voice from today. It stays strictly on this device."
          hint="Tap a self-inquiry prompt below to begin on the archival sheet"
          centered
        />

        <Reveal>
          {!sealed ? (
            <div className="stationery">
              <div className="stationery-masthead">
                <span>Archival Time Capsule · Local Private Edition</span>
                <span>Target · {openYear}</span>
              </div>

              <div className="chip-row" style={{ marginBottom: 18 }} aria-label="Insert a self-inquiry prompt">
                {PROMPTS.map((p) => (
                  <button
                    key={p}
                    type="button"
                    className="chip"
                    onClick={() => insertPrompt(p)}
                  >
                    + {p}
                  </button>
                ))}
              </div>

              <label className="field" htmlFor="letter-text">
                Dear future me…
              </label>
              <textarea
                id="letter-text"
                value={draft}
                onChange={(e) => setDraft(e.target.value)}
                placeholder="Write what today feels like, which borrowed rush you want to drop, and what you hope you never forget…"
              />

              <div
                style={{
                  display: 'flex',
                  gap: 20,
                  alignItems: 'flex-end',
                  flexWrap: 'wrap',
                  marginTop: 20,
                }}
              >
                <div style={{ flex: '1 1 240px' }}>
                  <label className="field" htmlFor="letter-years">
                    Open in {years} year{years === 1 ? '' : 's'} · around {openYear}
                  </label>
                  <input
                    id="letter-years"
                    type="range"
                    min={1}
                    max={30}
                    value={years}
                    onChange={(e) => setYears(Number(e.target.value))}
                  />
                </div>
                <button
                  type="button"
                  className="btn primary"
                  disabled={!draft.trim()}
                  onClick={seal}
                >
                  Seal this letter
                </button>
              </div>
              <p className="small" style={{ marginTop: 14 }}>
                Private: saved only in this browser’s local storage and never transmitted.
              </p>
            </div>
          ) : (
            <div className="stationery stagefade" role="status">
              <div className="stationery-masthead">
                <span className="wax-stamp">Sealed · {sealed.sealedISO}</span>
                <span>Delivery year · {deliverYear}</span>
              </div>

              {!revealed ? (
                <div
                  style={{
                    padding: '28px 20px 30px',
                    textAlign: 'center',
                    borderRadius: 'var(--radius)',
                    background: 'var(--bg)',
                    border: '1px dashed var(--line)',
                    marginBottom: 22,
                  }}
                >
                  <p className="eyebrow plain" style={{ justifyContent: 'center' }}>
                    Sealed Envelope · Kept Private on This Device
                  </p>
                  <h3 style={{ marginTop: 12, fontSize: 'clamp(1.8rem, 3.4vw, 2.5rem)' }}>
                    Hold until <em>{deliverYear}</em>
                  </h3>
                  <p className="small" style={{ marginTop: 10, maxWidth: '46ch', marginInline: 'auto' }}>
                    Written on <span className="mono-num">{sealed.sealedISO}</span> for delivery
                    around <span className="mono-num">{sealed.deliverISO}</span> ({sealed.years}{' '}
                    year{sealed.years === 1 ? '' : 's'} ahead). Its words stay tucked inside the
                    envelope until you choose to unseal it.
                  </p>
                </div>
              ) : (
                <div className="letter-sealed-body stagefade">
                  {`Dear future me (open around ${sealed.deliverISO}) —\n\n${sealed.text}`}
                </div>
              )}

              <div
                style={{
                  display: 'flex',
                  gap: 12,
                  flexWrap: 'wrap',
                  paddingTop: 18,
                  borderTop: '1px solid var(--line-soft)',
                }}
              >
                <button
                  type="button"
                  className="btn primary"
                  onClick={() => setRevealed((r) => !r)}
                >
                  {revealed ? 'Reseal envelope' : 'Unseal & Read'}
                </button>
                <button type="button" className="btn subtle" onClick={download}>
                  Download copy (.txt)
                </button>
                <button type="button" className="btn" onClick={editAgain}>
                  Rewrite letter
                </button>
              </div>
            </div>
          )}
        </Reveal>
      </div>
    </section>
  );
}
