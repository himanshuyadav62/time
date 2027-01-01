/** Shared time maths + colour helpers. All facts verified against sources listed in src/data/sources.json. */

export const clamp01 = (v: number) => Math.min(1, Math.max(0, v));
export const lerp = (a: number, b: number, t: number) => a + (b - a) * t;

function hexRgb(hex: string): [number, number, number] {
  const h = hex.replace('#', '');
  return [parseInt(h.slice(0, 2), 16), parseInt(h.slice(2, 4), 16), parseInt(h.slice(4, 6), 16)];
}
export function mixHex(a: string, b: string, t: number): string {
  const A = hexRgb(a), B = hexRgb(b);
  const c = A.map((v, i) => Math.round(lerp(v, B[i], clamp01(t))));
  return `#${c.map((v) => v.toString(16).padStart(2, '0')).join('')}`;
}

/** Sky keyframes across one "life / day": dawn → morning → noon → dusk → night. */
const SKY_KEYS = [
  { t: 0, top: '#241a3f', mid: '#7a3b4d', horizon: '#ff9e64', glow: 'rgba(255,158,100,.55)', label: 'Dawn', clock: '06:00' },
  { t: 0.25, top: '#3a6ea6', mid: '#8ec5e8', horizon: '#ffe9b8', glow: 'rgba(255,220,150,.5)', label: 'Morning', clock: '10:00' },
  { t: 0.5, top: '#2f6cb8', mid: '#7db6e8', horizon: '#d9f0ff', glow: 'rgba(190,225,255,.45)', label: 'Midday', clock: '13:00' },
  { t: 0.75, top: '#2c2150', mid: '#8a3b5e', horizon: '#ff8a5c', glow: 'rgba(255,138,92,.55)', label: 'Dusk', clock: '18:30' },
  { t: 1, top: '#04050c', mid: '#0b1026', horizon: '#232a4d', glow: 'rgba(120,140,255,.28)', label: 'Night', clock: '23:30' },
] as const;

export function skyAt(t01: number) {
  const t = clamp01(t01);
  let i = 0;
  while (i < SKY_KEYS.length - 2 && t > SKY_KEYS[i + 1].t) i++;
  const A = SKY_KEYS[i], B = SKY_KEYS[i + 1];
  const f = clamp01((t - A.t) / (B.t - A.t));
  // clock interpolates 05:30 → 23:59 across the slider
  const mins = Math.round(lerp(330, 1439, t));
  const hh = String(Math.floor(mins / 60)).padStart(2, '0');
  const mm = String(mins % 60).padStart(2, '0');
  return {
    top: mixHex(A.top, B.top, f),
    mid: mixHex(A.mid, B.mid, f),
    horizon: mixHex(A.horizon, B.horizon, f),
    glow: f < 0.5 ? A.glow : B.glow,
    label: f < 0.5 ? A.label : B.label,
    clock: `${hh}:${mm}`,
    sunY: lerp(78, 12, Math.sin(Math.min(1, t * 1.15) * Math.PI)), // arc height %
    sunX: lerp(8, 92, t),
  };
}

/** Wikimedia Commons image via Special:FilePath (stable redirects, free licences only). */
export function commonsImg(file: string, width = 1200): string {
  return `https://commons.wikimedia.org/wiki/Special:FilePath/${encodeURIComponent(file)}?width=${width}`;
}
export function commonsPage(file: string): string {
  return `https://commons.wikimedia.org/wiki/File:${encodeURIComponent(file.replace(/ /g, '_'))}`;
}

/* ---- calendar helpers (browser-local only) ---- */
export function parseLocalDate(iso: string): Date | null {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(iso || '');
  if (!m) return null;
  const d = new Date(Number(m[1]), Number(m[2]) - 1, Number(m[3]));
  return Number.isNaN(d.getTime()) ? null : d;
}
export function ageYears(birth: Date, on = new Date()): number {
  let y = on.getFullYear() - birth.getFullYear();
  const m = on.getMonth() - birth.getMonth();
  if (m < 0 || (m === 0 && on.getDate() < birth.getDate())) y -= 1;
  return y;
}
export function exactAgeYears(birthISO: string, now = new Date()): number {
  const birth = parseLocalDate(birthISO);
  if (!birth) return 0;
  return Math.max(0, (now.getTime() - birth.getTime()) / (365.2425 * 86400 * 1000));
}
export function weeksLived(birth: Date, on = new Date()): number {
  return Math.max(0, Math.floor((on.getTime() - birth.getTime()) / (7 * 24 * 3600 * 1000)));
}

/** Age on another planet = exact Earth years / orbital period in Earth years (NASA fact sheet). */
export const planetaryAge = (earthYears: number, periodEarthYears: number) =>
  earthYears / periodEarthYears;

/* ---- habits compounding (illustration, per James Clear, Atomic Habits ch.1) ---- */
export const compound = (dailyPct: number, days: number) => Math.pow(1 + dailyPct / 100, days);

/* ---- cosmic calendar: 13.787 Gyr scaled to one 365-day year ---- */
export const UNIVERSE_GYR = 13.787;
const COSMIC_YEAR_SEC = 365 * 86400;
const MONTHS = ['January','February','March','April','May','June','July','August','September','October','November','December'];
const MONTH_DAYS = [31, 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31];
export function cosmicDateFromGya(gya: number): string {
  const frac = clamp01(1 - gya / UNIVERSE_GYR);
  const totalSec = Math.min(COSMIC_YEAR_SEC - 1, frac * COSMIC_YEAR_SEC);
  const dayOfYear = Math.floor(totalSec / 86400);
  const secOfDay = Math.floor(totalSec % 86400);
  let d = dayOfYear, mo = 0;
  while (mo < 11 && d >= MONTH_DAYS[mo]) { d -= MONTH_DAYS[mo]; mo++; }
  const hh = String(Math.floor(secOfDay / 3600)).padStart(2, '0');
  const mi = String(Math.floor((secOfDay % 3600) / 60)).padStart(2, '0');
  const ss = String(secOfDay % 60).padStart(2, '0');
  const late = dayOfYear >= 364;
  const time = late ? `${hh}:${mi}:${ss}` : '';
  return `${MONTHS[mo]} ${d + 1}${time ? `, ${time}` : ''}`;
}
export function cosmicSecondsForYears(earthYears: number): number {
  return (Math.max(0, earthYears) / (UNIVERSE_GYR * 1e9)) * COSMIC_YEAR_SEC;
}
export function gyaFromCosmicFraction(frac01: number): number {
  return UNIVERSE_GYR * (1 - clamp01(frac01));
}
export function fmt(n: number, digits = 1): string {
  return n.toLocaleString('en-GB', { maximumFractionDigits: digits, minimumFractionDigits: digits });
}
