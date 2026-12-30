import { useEffect, useState } from 'react';
import { useTime } from '../context/TimeContext';

const CHAPTERS = [
  ['#life', '01', 'A Human Life'],
  ['#beauty', '02', 'Beauty & Fame'],
  ['#cultures', '03', 'Around the World'],
  ['#perspective', '04', 'Age & Perspective'],
  ['#conditioning', '05', 'Borrowed or Yours?'],
  ['#goals', '06', 'Goals & Dreams'],
  ['#habits', '07', 'Habits'],
  ['#planets', '08', 'Planets'],
  ['#world', '09', 'World: Then & Now'],
  ['#weeks', '★', 'Life in Weeks & Parents'],
  ['#cosmic', '★', 'Cosmic Calendar'],
  ['#letter', '★', 'Letter to Future Self'],
  ['#today', '★', 'What About Today?'],
  ['#sources', '·', 'Sources & Credits'],
] as const;

const TOP_LINKS = [
  ['#life', 'Life'],
  ['#beauty', 'Beauty'],
  ['#cultures', 'Cultures'],
  ['#perspective', 'Perspective'],
  ['#conditioning', 'Conditioning'],
  ['#habits', 'Habits'],
  ['#planets', 'Planets'],
  ['#weeks', 'Your Weeks'],
] as const;

export default function Nav() {
  const { theme, toggleTheme, reduced, toggleReduced } = useTime();
  const [open, setOpen] = useState(false);
  const [progress, setProgress] = useState(0);
  const [active, setActive] = useState('#top');

  useEffect(() => {
    const onScroll = () => {
      const h = document.documentElement.scrollHeight - window.innerHeight;
      setProgress(h > 0 ? Math.min(100, Math.max(0, (window.scrollY / h) * 100)) : 0);
      const ids = CHAPTERS.map(([href]) => href.slice(1));
      let cur = '#top';
      for (const id of ids) {
        const el = document.getElementById(id);
        if (el && el.getBoundingClientRect().top <= 140) cur = `#${id}`;
      }
      setActive(cur);
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') setOpen(false); };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open]);

  return (
    <>
      <header className="nav">
        <div className="wrap nav-inner">
          <a className="logo" href="#top" aria-label="Through Time — home"><span className="orb" aria-hidden="true" />Through&nbsp;Time</a>
          <nav className="nav-links" aria-label="Quick sections">
            {TOP_LINKS.map(([href, label]) => (
              <a key={href} href={href} className={active === href ? 'active' : undefined}>{label}</a>
            ))}
          </nav>
          <div style={{ marginLeft: 'auto', display: 'flex', gap: 8, alignItems: 'center' }}>
            <button type="button" className="chapters-btn" onClick={() => setOpen(true)} aria-expanded={open} aria-controls="chapter-drawer">
              <span aria-hidden="true">☰</span> Chapters
            </button>
            <button type="button" className="iconbtn" onClick={toggleReduced} aria-pressed={reduced} title={reduced ? 'Motion reduced — tap for full motion' : 'Reduce motion'} aria-label="Toggle reduced motion">
              {reduced ? '⏸' : '∼'}
            </button>
            <button type="button" className="iconbtn" onClick={toggleTheme} title={theme === 'dark' ? 'Switch to light theme' : 'Switch to dark theme'} aria-label={theme === 'dark' ? 'Switch to light theme' : 'Switch to dark theme'}>
              {theme === 'dark' ? '☀' : '☾'}
            </button>
          </div>
        </div>
        <div className="read-progress" style={{ width: `${progress}%` }} aria-hidden="true" />
      </header>

      {open && (
        <div className="drawer-backdrop" onClick={() => setOpen(false)}>
          <aside id="chapter-drawer" className="drawer" role="dialog" aria-label="All chapters" onClick={(e) => e.stopPropagation()}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <h3 style={{ margin: 0 }}>Chapters</h3>
              <button type="button" className="iconbtn" onClick={() => setOpen(false)} aria-label="Close chapters">✕</button>
            </div>
            <p className="small" style={{ marginTop: 6 }}>Jump anywhere — every section works on its own.</p>
            <ul className="drawer-list">
              {CHAPTERS.map(([href, num, label]) => (
                <li key={href}>
                  <a href={href} className={active === href ? 'active' : undefined} onClick={() => setOpen(false)}>
                    <span>{label}</span>
                    <span className="num">{num}</span>
                  </a>
                </li>
              ))}
            </ul>
          </aside>
        </div>
      )}
    </>
  );
}
