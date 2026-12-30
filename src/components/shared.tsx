import { useEffect, useRef, useState, type ReactNode } from 'react';
import { commonsImg, commonsPage } from '../lib/time';

/** Reveal-on-scroll wrapper (disabled under reduced motion via CSS). */
export function Reveal({ children, delay = 0, className = '' }: { children: ReactNode; delay?: number; className?: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const [inView, setInView] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(
      (es) => es.forEach((e) => { if (e.isIntersecting) { setInView(true); io.disconnect(); } }),
      { threshold: 0.08 }
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);
  return (
    <div ref={ref} className={`reveal ${inView ? 'in' : ''} ${className}`} style={{ transitionDelay: `${delay}ms` }}>
      {children}
    </div>
  );
}

export function SectionHead({ kicker, title, lede, hint, id }: { kicker: string; title: ReactNode; lede?: string; hint?: string; id?: string }) {
  return (
    <Reveal>
      <div id={id} style={{ scrollMarginTop: 84 }}>
        <p className="kicker">{kicker}</p>
        <h2>{title}</h2>
        {lede ? <p className="lede">{lede}</p> : null}
        {hint ? <p className="hint-bar"><b>Try:</b> {hint}</p> : null}
      </div>
    </Reveal>
  );
}

export type PhotoRef = { file: string; label: string; credit: string; licence: string };

export function Credit({ photo }: { photo: PhotoRef }) {
  return (
    <p className="credit" style={{ marginTop: 8 }}>
      {photo.credit} · {photo.licence} ·{' '}
      <a href={commonsPage(photo.file)} target="_blank" rel="noreferrer">Commons</a>
    </p>
  );
}

/** Two-image drag comparison. Keyboard accessible via the invisible range input. */
export function DragCompare({
  before, after, caption, initial = 0.5,
}: { before: PhotoRef; after: PhotoRef; caption?: string; initial?: number }) {
  const [split, setSplit] = useState(initial);
  return (
    <div>
      <div className="dragcompare" style={{ ['--split' as string]: `${split * 100}%` }}>
        <img className="before" src={commonsImg(before.file, 1200)} alt={`${before.label} — before`} loading="lazy" />
        <img className="after" src={commonsImg(after.file, 1200)} alt={`${after.label} — after`} loading="lazy" />
        <div className="drag-tags"><span>{before.label}</span><span>{after.label}</span></div>
        <div className="drag-handle" aria-hidden="true"><div className="drag-knob">◂▸</div></div>
        <input
          type="range" min={0} max={100} value={Math.round(split * 100)}
          onChange={(e) => setSplit(Number(e.target.value) / 100)}
          aria-label={`Drag to compare ${before.label} with ${after.label}`}
        />
      </div>
      <p className="credit" style={{ marginTop: 8 }}>
        Left: {before.credit} ({before.licence}) · Right: {after.credit} ({after.licence}) ·{' '}
        <a href={commonsPage(before.file)} target="_blank" rel="noreferrer">Before</a> ·{' '}
        <a href={commonsPage(after.file)} target="_blank" rel="noreferrer">After</a>
      </p>
      {caption ? <p style={{ color: 'var(--ink2)', marginTop: 8 }}>{caption}</p> : null}
    </div>
  );
}
