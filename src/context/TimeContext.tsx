import { createContext, useCallback, useContext, useEffect, useRef, useState, type ReactNode } from 'react';
import { clamp01 } from '../lib/time';

type Ctx = {
  t: number; setT: (v: number) => void;
  playing: boolean; togglePlay: () => void;
  theme: 'dark' | 'light'; toggleTheme: () => void;
  reduced: boolean; toggleReduced: () => void;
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
  const [playing, setPlaying] = useState(false);
  const [theme, setTheme] = useState<'dark' | 'light'>(() =>
    typeof localStorage !== 'undefined' && localStorage.getItem('tt-theme') === 'light' ? 'light' : 'dark');
  const [reducedPref, setReducedPref] = useState<boolean | null>(() =>
    typeof localStorage !== 'undefined' && localStorage.getItem('tt-motion') ? localStorage.getItem('tt-motion') === 'reduced' : null);
  const [systemReduced, setSystemReduced] = useState(false);
  const raf = useRef<number | null>(null);
  const last = useRef<number | null>(null);

  const reduced = reducedPref ?? systemReduced;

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
  }, [theme]);

  useEffect(() => {
    document.documentElement.dataset.motion = reduced ? 'reduced' : 'full';
    if (reducedPref !== null) localStorage.setItem('tt-motion', reducedPref ? 'reduced' : 'full');
    if (reduced) setPlaying(false);
  }, [reduced, reducedPref]);

  const setT = useCallback((v: number) => setTRaw(clamp01(v)), []);
  const togglePlay = useCallback(() => { if (!reduced) setPlaying((p) => !p); }, [reduced]);
  const toggleTheme = useCallback(() => setTheme((x) => (x === 'dark' ? 'light' : 'dark')), []);
  const toggleReduced = useCallback(() => setReducedPref((p) => !(p ?? systemReduced)), [systemReduced]);

  useEffect(() => {
    if (!playing || reduced) return;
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
  }, [playing, reduced]);

  return (
    <TimeCtx.Provider value={{ t, setT, playing, togglePlay, theme, toggleTheme, reduced, toggleReduced }}>
      {children}
    </TimeCtx.Provider>
  );
}
