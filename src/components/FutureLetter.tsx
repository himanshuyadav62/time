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
    try { return JSON.parse(localStorage.getItem('tt-letter-sealed') || 'null'); } catch { return null; }
  });

  useEffect(() => { localStorage.setItem('tt-letter-draft', draft); }, [draft]);
  const openYear = useMemo(() => baseYear + years, [baseYear, years]);

  const insertPrompt = (p: string) => {
    setDraft((prev) => (prev.trim() ? `${prev.trim()}\n\n${p}\n` : `${p}\n`));
  };

  const seal = () => {
    const now = new Date();
    const deliver = new Date(now);
    deliver.setFullYear(deliver.getFullYear() + years);
    const s: Sealed = { text: draft.trim(), years, deliverISO: deliver.toISOString().slice(0, 10), sealedISO: now.toISOString().slice(0, 10) };
    localStorage.setItem('tt-letter-sealed', JSON.stringify(s));
    localStorage.removeItem('tt-letter-draft');
    setSealed(s);
  };
  const unseal = () => { localStorage.removeItem('tt-letter-sealed'); setDraft(sealed?.text ?? ''); setSealed(null); };

  const download = () => {
    if (!sealed) return;
    const blob = new Blob([`A letter to my future self\nSealed: ${sealed.sealedISO} · Open around: ${sealed.deliverISO}\n\n${sealed.text}\n`], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url; a.download = 'letter-to-future-me.txt'; a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <section id="letter">
      <div className="wrap">
        <SectionHead
          kicker="Extra · Letter to your future self"
          title={<>Write to the person<br />you’re <em>becoming</em></>}
          lede="Write a short note to yourself years from now. It stays only in your browser — and you can download a copy to keep forever."
          hint="Tap any prompt chip to start writing"
        />
        <Reveal>
          {!sealed ? (
            <div className="card" style={{ marginTop: 26 }}>
              <div className="chiprow" style={{ margin: '0 0 14px' }} aria-label="Click a prompt to insert it">
                {PROMPTS.map((p) => (
                  <button key={p} type="button" className="chip" style={{ fontSize: '.82rem', padding: '6px 12px' }} onClick={() => insertPrompt(p)}>
                    ＋ {p}
                  </button>
                ))}
              </div>
              <label className="field" htmlFor="letter-text">Dear future me…</label>
              <textarea id="letter-text" value={draft} onChange={(e) => setDraft(e.target.value)} placeholder="Write what today feels like, who matters most, and what you hope you remember…" />
              <div style={{ display: 'flex', gap: 18, alignItems: 'end', flexWrap: 'wrap', marginTop: 14 }}>
                <div style={{ flex: '1 1 240px' }}>
                  <label className="field" htmlFor="letter-years">Open in {years} year{years === 1 ? '' : 's'} (around {openYear})</label>
                  <input id="letter-years" className="plain" type="range" min={1} max={30} value={years} onChange={(e) => setYears(Number(e.target.value))} />
                </div>
                <button type="button" className="btn primary" disabled={!draft.trim()} onClick={seal}>✉ Seal this letter</button>
              </div>
              <p className="small" style={{ marginTop: 10 }}>Private: saved on this device only.</p>
            </div>
          ) : (
            <div style={{ marginTop: 26 }}>
              <div className="letter-paper" role="status">
                {`Dear future me (open around ${sealed.deliverISO}) —\n\n${sealed.text}`}
              </div>
              <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap', marginTop: 16 }}>
                <button type="button" className="btn primary" onClick={download}>↓ Download letter (.txt)</button>
                <button type="button" className="btn" onClick={unseal}>Unseal & edit</button>
              </div>
              <p className="small" style={{ marginTop: 10 }}>Sealed {sealed.sealedISO} · stored in this browser only.</p>
            </div>
          )}
        </Reveal>
      </div>
    </section>
  );
}
