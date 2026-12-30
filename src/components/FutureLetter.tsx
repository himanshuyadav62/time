import { useEffect, useMemo, useState } from 'react';
import { SectionHead, Reveal } from './shared';

type Sealed = { text: string; years: number; deliverISO: string; sealedISO: string };

const PROMPTS = [
  'What does a good ordinary day look like right now?',
  'Who do I never want to take for granted?',
  'What small habit do I hope I kept?',
  'One honest sentence I hope stays true.',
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
  };

  const unseal = () => {
    localStorage.removeItem('tt-letter-sealed');
    setDraft(sealed?.text ?? '');
    setSealed(null);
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
          lede="Leave a short, honest note for yourself years from now. It stays strictly on this device — and you can download a plain-text copy to keep forever."
          hint="Tap a prompt chip below to begin on the archival sheet"
          centered
        />

        <Reveal>
          {!sealed ? (
            <div className="stationery">
              <div className="stationery-masthead">
                <span>Archival Time Capsule · Local Private Edition</span>
                <span>Target · {openYear}</span>
              </div>

              <div className="chip-row" style={{ marginBottom: 18 }} aria-label="Insert a writing prompt">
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
                placeholder="Write what today feels like, who matters most, and what you hope you never forget…"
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
                <span>Open around {sealed.deliverISO}</span>
              </div>

              <div className="letter-sealed-body">
                {`Dear future me (open around ${sealed.deliverISO}) —\n\n${sealed.text}`}
              </div>

              <div
                style={{
                  display: 'flex',
                  gap: 12,
                  flexWrap: 'wrap',
                  paddingTop: 18,
                  borderTop: '1px solid var(--line-soft)',
                }}
              >
                <button type="button" className="btn primary" onClick={download}>
                  Download letter (.txt)
                </button>
                <button type="button" className="btn" onClick={unseal}>
                  Unseal & edit
                </button>
              </div>
            </div>
          )}
        </Reveal>
      </div>
    </section>
  );
}
