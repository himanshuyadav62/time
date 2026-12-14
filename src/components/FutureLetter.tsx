import { useEffect, useState } from 'react';
import { SectionHead, Reveal } from './shared';

type Sealed = { text: string; years: number; deliverISO: string; sealedISO: string };

const PROMPTS = [
  'What does an ordinary good Tuesday look like right now?',
  'Who do you never want to take for granted?',
  'What are you avoiding that future-you will thank you for starting?',
  'One sentence you hope stays true.',
];

export default function FutureLetter() {
  const [draft, setDraft] = useState(() => localStorage.getItem('tt-letter-draft') ?? '');
  const [years, setYears] = useState(5);
  const [sealed, setSealed] = useState<Sealed | null>(() => {
    try { return JSON.parse(localStorage.getItem('tt-letter-sealed') || 'null'); } catch { return null; }
  });

  useEffect(() => { localStorage.setItem('tt-letter-draft', draft); }, [draft]);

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
    const blob = new Blob([`A letter to my future self\nSealed: ${sealed.sealedISO} · To open around: ${sealed.deliverISO}\n\n${sealed.text}\n`], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url; a.download = 'letter-to-future-me.txt'; a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <section id="letter">
      <div className="wrap">
        <SectionHead kicker="Extra · Letter to your future self" title={<>Write to the person<br />you're <em>becoming</em></>} lede="Seal a letter to yourself a few years from now. It lives only in this browser (download it to keep it safe) — the ceremony is the point." />
        <Reveal>
          {!sealed ? (
            <div className="card" style={{ marginTop: 28 }}>
              <div className="milestones" style={{ marginBottom: 16 }} aria-label="Writing prompts">
                {PROMPTS.map((p) => <span key={p}>{p}</span>)}
              </div>
              <label className="field" htmlFor="letter-text">Dear future me…</label>
              <textarea id="letter-text" value={draft} onChange={(e) => setDraft(e.target.value)} placeholder="Start with today: what the light looks like, who was at the table, what you are hoping for…" />
              <div style={{ display: 'flex', gap: 18, alignItems: 'end', flexWrap: 'wrap', marginTop: 16 }}>
                <div style={{ flex: '1 1 260px' }}>
                  <label className="field" htmlFor="letter-years">Open it in {years} year{years === 1 ? '' : 's'} (around {new Date(new Date().setFullYear(new Date().getFullYear() + years)).toISOString().slice(0, 10)})</label>
                  <input id="letter-years" className="plain" type="range" min={1} max={30} value={years} onChange={(e) => setYears(Number(e.target.value))} />
                </div>
                <button type="button" className="btn primary" disabled={!draft.trim()} onClick={seal}>✉ Seal this letter</button>
              </div>
              <p className="small" style={{ marginTop: 10 }}>Draft autosaves on this device only. Nothing is sent anywhere.</p>
            </div>
          ) : (
            <div style={{ marginTop: 28 }}>
              <div className="letter-paper" role="status">
                {`Dear future me (to be opened around ${sealed.deliverISO}) —\n\n${sealed.text}`}
              </div>
              <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap', marginTop: 16 }}>
                <button type="button" className="btn primary" onClick={download}>↓ Download my letter (.txt)</button>
                <button type="button" className="btn" onClick={unseal}>Unseal & edit</button>
              </div>
              <p className="small" style={{ marginTop: 10 }}>Sealed {sealed.sealedISO} · stored only in this browser · download a copy before clearing site data.</p>
            </div>
          )}
        </Reveal>
      </div>
    </section>
  );
}
