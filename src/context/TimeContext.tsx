import { createContext, useCallback, useContext, useEffect, useRef, useState, type ReactNode } from 'react';
import { clamp01 } from '../lib/time';

type Ctx = {
  t: number; setT: (v: number) => void;
  playing: boolean; togglePlay: () => void;
  theme: 'dark' | 'light'; toggleTheme: () => void;
  reduced: boolean; toggleReduced: () => void;
  birth: string; setBirth: (iso: string) => void;
  setExampleBirth: (age?: number) => void;
};
const TimeCtx = createContext<Ctx | null>(null);

export function useTime(): Ctx {
  const c = useContext(TimeCtx);
  if (!c) throw new Error('useTime must be used inside TimeProvider');
  return c;
}

const PLAY_SECONDS = 28; // one full life in 28s

export function TimeProvider({ children }: { children: ReactNode }) {
  const [t, setTRaw] = useState(0.28);
  const [playingRaw, setPlayingRaw] = useState(false);
  const [theme, setTheme] = useState<'dark' | 'light'>(() =>
    typeof localStorage !== 'undefined' && localStorage.getItem('tt-theme') === 'light' ? 'light' : 'dark');
  const [reducedPref, setReducedPref] = useState<boolean | null>(() =>
    typeof localStorage !== 'undefined' && localStorage.getItem('tt-motion') ? localStorage.getItem('tt-motion') === 'reduced' : null);
  const [systemReduced, setSystemReduced] = useState(false);
  const [birth, setBirthRaw] = useState(() =>
    typeof localStorage !== 'undefined' ? (localStorage.getItem('tt-birthdate') ?? '') : '');
  const raf = useRef<number | null>(null);
  const last = useRef<number | null>(null);

  const reduced = reducedPref ?? systemReduced;
  const playing = playingRaw && !reduced;

  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    const fn = () => setSystemReduced(mq.matches);
    fn();
    mq.addEventListener('change', fn);
    return () => mq.removeEventListener('change', fn);
  }, []);

  useEffect(() => {
    document.documentElement.dataset.theme = theme;
    localStorage.setItem('tt-theme', theme);
    const meta = document.querySelector('meta[name="theme-color"]');
    if (meta) meta.setAttribute('content', theme === 'dark' ? '#09090b' : '#f7f3eb');
  }, [theme]);

  useEffect(() => {
    document.documentElement.dataset.motion = reduced ? 'reduced' : 'full';
    if (reducedPref !== null) localStorage.setItem('tt-motion', reducedPref ? 'reduced' : 'full');
  }, [reduced, reducedPref]);

  const setT = useCallback((v: number) => setTRaw(clamp01(v)), []);
  const togglePlay = useCallback(() => { if (!reduced) setPlayingRaw((p) => !p); }, [reduced]);
  const toggleTheme = useCallback(() => setTheme((x) => (x === 'dark' ? 'light' : 'dark')), []);
  const toggleReduced = useCallback(() => {
    setReducedPref((p) => {
      const next = !(p ?? systemReduced);
      if (next) setPlayingRaw(false);
      return next;
    });
  }, [systemReduced]);

  const setBirth = useCallback((iso: string) => {
    setBirthRaw(iso);
    if (iso) localStorage.setItem('tt-birthdate', iso);
    else localStorage.removeItem('tt-birthdate');
  }, []);

  const setExampleBirth = useCallback((age = 25) => {
    const d = new Date();
    d.setFullYear(d.getFullYear() - age);
    const iso = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
    setBirth(iso);
  }, [setBirth]);

  useEffect(() => {
    if (!playing) return;
    const step = (now: number) => {
      if (last.current === null) last.current = now;
      const dt = (now - last.current) / 1000;
      last.current = now;
      setTRaw((prev) => {
        const next = prev + dt / PLAY_SECONDS;
        return next >= 1 ? 0 : next;
      });
      raf.current = requestAnimationFrame(step);
    };
    raf.current = requestAnimationFrame(step);
    return () => { if (raf.current) cancelAnimationFrame(raf.current); last.current = null; };
  }, [playing]);

  return (
    <TimeCtx.Provider value={{ t, setT, playing, togglePlay, theme, toggleTheme, reduced, toggleReduced, birth, setBirth, setExampleBirth }}>
      {children}
    </TimeCtx.Provider>
  );
}
