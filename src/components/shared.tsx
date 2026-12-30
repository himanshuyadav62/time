import { useEffect, useRef, useState, type ReactNode } from 'react';
import { commonsImg, commonsPage } from '../lib/time';

/** Reveal-on-scroll wrapper (disabled under reduced motion via CSS). */
export function Reveal({
  children,
  delay = 0,
  className = '',
}: {
  children: ReactNode;
  delay?: number;
  className?: string;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const [inView, setInView] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(
      (es) =>
        es.forEach((e) => {
          if (e.isIntersecting) {
            setInView(true);
            io.disconnect();
          }
        }),
      { threshold: 0.06 }
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  return (
    <div
      ref={ref}
      className={`reveal ${inView ? 'in' : ''} ${className}`}
      style={{ transitionDelay: `${delay}ms` }}
    >
      {children}
    </div>
  );
}

export function SectionHead({
  kicker,
  title,
  lede,
  hint,
  centered = false,
}: {
  kicker: string;
  title: ReactNode;
  lede?: string;
  hint?: string;
  centered?: boolean;
}) {
  return (
    <Reveal>
      <header className={`section-head${centered ? ' centered' : ''}`}>
        <div className="section-head-title">
          <p className={`eyebrow${centered ? ' plain' : ''}`}>{kicker}</p>
          <h2>{title}</h2>
        </div>
        {(lede || hint) && (
          <div className="section-head-meta">
            {lede ? <p className="lede">{lede}</p> : null}
            {hint ? (
              <p className="cue-line">
                <span className="cue-dot" aria-hidden="true" />
                {hint}
              </p>
            ) : null}
          </div>
        )}
      </header>
    </Reveal>
  );
}

export type PhotoRef = { file: string; label: string; credit: string; licence: string };

export function Credit({ photo, className = '' }: { photo: PhotoRef; className?: string }) {
  return (
    <p className={`credit ${className}`} style={{ marginTop: 10 }}>
      {photo.credit} · {photo.licence} ·{' '}
      <a href={commonsPage(photo.file)} target="_blank" rel="noreferrer">
        Commons
      </a>
    </p>
  );
}

/** Gallery-grade two-image split-curtain comparison. Full keyboard & touch support. */
export function DragCompare({
  before,
  after,
  caption,
  initial = 0.5,
  wide = false,
}: {
  before: PhotoRef;
  after: PhotoRef;
  caption?: string;
  initial?: number;
  wide?: boolean;
}) {
  const [split, setSplit] = useState(initial);

  return (
    <div>
      <div
        className={`dragcompare${wide ? ' wide' : ''}`}
        style={{ ['--split' as string]: `${split * 100}%` }}
      >
        <img
          className="before"
          src={commonsImg(before.file, 1200)}
          alt={`${before.label} — earlier photograph`}
          loading="lazy"
        />
        <img
          className="after"
          src={commonsImg(after.file, 1200)}
          alt={`${after.label} — later photograph`}
          loading="lazy"
        />
        <div className="drag-tags">
          <span>{before.label}</span>
          <span>{after.label}</span>
        </div>
        <div className="drag-handle" aria-hidden="true">
          <div className="drag-knob">
            <svg width="18" height="18" viewBox="0 0 18 18" fill="none">
              <path
                d="M6.5 4.5L2.5 9L6.5 13.5M11.5 4.5L15.5 9L11.5 13.5"
                stroke="currentColor"
                strokeWidth="1.6"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          </div>
        </div>
        <input
          type="range"
          min={0}
          max={100}
          value={Math.round(split * 100)}
          onChange={(e) => setSplit(Number(e.target.value) / 100)}
          aria-label={`Drag to compare ${before.label} with ${after.label}`}
        />
      </div>
      <p className="credit" style={{ marginTop: 10 }}>
        Left: {before.credit} ({before.licence}) · Right: {after.credit} ({after.licence}) ·{' '}
        <a href={commonsPage(before.file)} target="_blank" rel="noreferrer">
          Before
        </a>{' '}
        ·{' '}
        <a href={commonsPage(after.file)} target="_blank" rel="noreferrer">
          After
        </a>
      </p>
      {caption ? <p className="portrait-caption">{caption}</p> : null}
    </div>
  );
}
