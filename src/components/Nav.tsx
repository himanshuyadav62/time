import { useTime } from '../context/TimeContext';

const LINKS = [
  ['#life', 'A Life'], ['#beauty', 'Beauty & Fame'], ['#perspective', 'Perspective'],
  ['#goals', 'Goals'], ['#habits', 'Habits'], ['#planets', 'Planets'], ['#world', 'World'],
  ['#weeks', 'Your weeks'], ['#cosmic', 'Cosmic year'], ['#letter', 'Letter'], ['#today', 'Today'], ['#sources', 'Sources'],
] as const;

export default function Nav() {
  const { theme, toggleTheme, reduced, toggleReduced } = useTime();
  return (
    <header className="nav">
      <div className="wrap nav-inner">
        <a className="logo" href="#top" aria-label="Through Time — home"><span className="orb" aria-hidden="true" />Through&nbsp;Time</a>
        <nav className="nav-links" aria-label="Sections">
          {LINKS.map(([href, label]) => <a key={href} href={href}>{label}</a>)}
        </nav>
        <div style={{ marginLeft: 'auto', display: 'flex', gap: 8 }}>
          <button type="button" className="iconbtn" onClick={toggleReduced} aria-pressed={reduced} title={reduced ? 'Motion reduced — tap for full motion' : 'Reduce motion'} aria-label="Toggle reduced motion">
            {reduced ? '⏸' : '∼'}
          </button>
          <button type="button" className="iconbtn" onClick={toggleTheme} aria-label={theme === 'dark' ? 'Switch to light theme' : 'Switch to dark theme'}>
            {theme === 'dark' ? '☀' : '☾'}
          </button>
        </div>
      </div>
    </header>
  );
}
