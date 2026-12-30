import { useEffect, useMemo, useState } from 'react';
import { useTime } from '../context/TimeContext';
import { ACTS, ALL_CHAPTERS } from '../lib/acts';

export default function Nav() {
  const { theme, toggleTheme, reduced, toggleReduced } = useTime();
  const [open, setOpen] = useState(false);
  const [progress, setProgress] = useState(0);
  const [activeId, setActiveId] = useState<string>('top');

  useEffect(() => {
    const ids = [...ALL_CHAPTERS.map((c) => c.id), 'sources'];
    const onScroll = () => {
      const h = document.documentElement.scrollHeight - window.innerHeight;
      setProgress(h > 0 ? Math.min(100, Math.max(0, (window.scrollY / h) * 100)) : 0);
      let cur = 'top';
      for (const id of ids) {
        const el = document.getElementById(id);
        if (el && el.getBoundingClientRect().top <= 160) cur = id;
      }
      setActiveId(cur);
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpen(false);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open]);

  const activeActId = useMemo(() => {
    const found = ACTS.find((act) => act.chapters.some((c) => c.id === activeId));
    return found?.id ?? null;
  }, [activeId]);

  const activeChapter = useMemo(
    () => ALL_CHAPTERS.find((c) => c.id === activeId) ?? null,
    [activeId]
  );

  return (
    <>
      <header className="nav">
        <div className="wrap nav-inner">
          <a className="logo" href="#top" aria-label="Through Time — return to top">
            <svg className="logo-mark" viewBox="0 0 24 24" fill="none" aria-hidden="true">
              <circle cx="12" cy="12" r="9.5" stroke="currentColor" strokeOpacity="0.3" strokeWidth="1.2" />
              <circle cx="12" cy="12" r="5.5" fill="var(--accent)" />
              <circle cx="14.5" cy="10.2" r="4.8" fill="var(--bg)" />
            </svg>
            <span>Through Time</span>
          </a>

          <nav className="act-nav" aria-label="Exhibition acts">
            {ACTS.map((act) => (
              <a
                key={act.id}
                href={act.href}
                className={`act-link${activeActId === act.id ? ' active' : ''}`}
              >
                <span className="act-roman">{act.roman}.</span>
                <span>{act.title}</span>
              </a>
            ))}
          </nav>

          <div className="nav-actions">
            {activeChapter && (
              <span className="nav-chapter-badge" aria-live="polite">
                {activeChapter.num} / {ALL_CHAPTERS.length}
              </span>
            )}
            <button
              type="button"
              className="nav-index-btn"
              onClick={() => setOpen(true)}
              aria-expanded={open}
              aria-controls="story-map-drawer"
            >
              <svg width="14" height="14" viewBox="0 0 14 14" fill="none" aria-hidden="true">
                <path d="M1.5 3.5H12.5M1.5 7H12.5M1.5 10.5H8.5" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round" />
              </svg>
              <span>Chapters</span>
            </button>
            <button
              type="button"
              className="iconbtn"
              onClick={toggleReduced}
              aria-pressed={reduced}
              title={reduced ? 'Motion reduced — click for full motion' : 'Reduce motion'}
              aria-label={reduced ? 'Motion reduced — enable full motion' : 'Reduce motion'}
            >
              {reduced ? (
                <svg width="15" height="15" viewBox="0 0 16 16" fill="none" aria-hidden="true">
                  <rect x="4" y="3.5" width="2.5" height="9" rx="1" fill="currentColor" />
                  <rect x="9.5" y="3.5" width="2.5" height="9" rx="1" fill="currentColor" />
                </svg>
              ) : (
                <svg width="15" height="15" viewBox="0 0 16 16" fill="none" aria-hidden="true">
                  <path
                    d="M2 8C3.5 5 5.5 5 7 8C8.5 11 10.5 11 12 8C12.8 6.5 13.5 6 14 6"
                    stroke="currentColor"
                    strokeWidth="1.4"
                    strokeLinecap="round"
                  />
                </svg>
              )}
            </button>
            <button
              type="button"
              className="iconbtn"
              onClick={toggleTheme}
              title={theme === 'dark' ? 'Switch to light archival theme' : 'Switch to dark obsidian theme'}
              aria-label={theme === 'dark' ? 'Switch to light theme' : 'Switch to dark theme'}
            >
              {theme === 'dark' ? (
                <svg width="15" height="15" viewBox="0 0 16 16" fill="none" aria-hidden="true">
                  <circle cx="8" cy="8" r="3" stroke="currentColor" strokeWidth="1.4" />
                  <path
                    d="M8 1.8V3.2M8 12.8V14.2M1.8 8H3.2M12.8 8H14.2M3.6 3.6L4.6 4.6M11.4 11.4L12.4 12.4M12.4 3.6L11.4 4.6M4.6 11.4L3.6 12.4"
                    stroke="currentColor"
                    strokeWidth="1.3"
                    strokeLinecap="round"
                  />
                </svg>
              ) : (
                <svg width="15" height="15" viewBox="0 0 16 16" fill="none" aria-hidden="true">
                  <path
                    d="M12.8 9.8A5.2 5.2 0 0 1 6.2 3.2a5.2 5.2 0 1 0 6.6 6.6Z"
                    stroke="currentColor"
                    strokeWidth="1.4"
                    strokeLinejoin="round"
                  />
                </svg>
              )}
            </button>
          </div>
        </div>
        <div className="read-progress" style={{ width: `${progress}%` }} aria-hidden="true" />
      </header>

      {/* Minimal Chapter Progress Rail on wide screens */}
      <nav className="chapter-rail" aria-label="Chapter progress">
        {ALL_CHAPTERS.map((ch) => (
          <a
            key={ch.id}
            href={ch.href}
            className={`rail-dot${activeId === ch.id ? ' active' : ''}`}
            aria-label={`Chapter ${ch.num}: ${ch.title}`}
            aria-current={activeId === ch.id ? 'location' : undefined}
          >
            <span className="rail-label">
              {ch.num} · {ch.short}
            </span>
            <span className="rail-tick" aria-hidden="true" />
          </a>
        ))}
      </nav>

      {/* Story Map / Chapters Drawer */}
      {open && (
        <div className="drawer-backdrop" onClick={() => setOpen(false)}>
          <aside
            id="story-map-drawer"
            className="drawer"
            role="dialog"
            aria-modal="true"
            aria-label="Exhibition Story Map"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="drawer-header">
              <div>
                <p className="eyebrow plain">Exhibition Index</p>
                <h3 style={{ marginTop: 6 }}>Story Map</h3>
              </div>
              <button
                type="button"
                className="iconbtn"
                onClick={() => setOpen(false)}
                aria-label="Close Story Map"
              >
                <svg width="14" height="14" viewBox="0 0 14 14" fill="none" aria-hidden="true">
                  <path d="M3 3L11 11M11 3L3 11" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" />
                </svg>
              </button>
            </div>
            <p className="small" style={{ marginTop: 12 }}>
              Four acts, thirteen chapters. Read straight through or open any room on its own.
            </p>

            {ACTS.map((act) => (
              <div className="drawer-act" key={act.id}>
                <p className="drawer-act-title">
                  Act {act.roman} · {act.title}
                </p>
                <ul className="drawer-list">
                  {act.chapters.map((ch) => (
                    <li key={ch.id}>
                      <a
                        href={ch.href}
                        className={activeId === ch.id ? 'active' : undefined}
                        onClick={() => setOpen(false)}
                      >
                        <span className="drawer-num">{ch.num}</span>
                        <span className="drawer-ch-title">{ch.title}</span>
                        <span className="drawer-ch-sub">{ch.summary}</span>
                      </a>
                    </li>
                  ))}
                </ul>
              </div>
            ))}

            <div className="drawer-act">
              <p className="drawer-act-title">Colophon</p>
              <ul className="drawer-list">
                <li>
                  <a
                    href="#sources"
                    className={activeId === 'sources' ? 'active' : undefined}
                    onClick={() => setOpen(false)}
                  >
                    <span className="drawer-num">·</span>
                    <span className="drawer-ch-title">Sources & Credits</span>
                    <span className="drawer-ch-sub">Verified datasets, NASA & Wikimedia Commons licences</span>
                  </a>
                </li>
              </ul>
            </div>
          </aside>
        </div>
      )}
    </>
  );
}
