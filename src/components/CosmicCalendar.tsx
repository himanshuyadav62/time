import { useMemo, useState } from 'react';
import { SectionHead, Reveal } from './shared';
import { useTime } from '../context/TimeContext';
import {
  cosmicDateFromGya,
  cosmicSecondsForYears,
  exactAgeYears,
  gyaFromCosmicFraction,
  parseLocalDate,
  UNIVERSE_GYR,
} from '../lib/time';
import data from '../data/cosmic.json';

const MONTHS = ['JAN', 'FEB', 'MAR', 'APR', 'MAY', 'JUN', 'JUL', 'AUG', 'SEP', 'OCT', 'NOV', 'DEC'];
const DIAL_R = 122;
const CIRCUMFERENCE = 2 * Math.PI * DIAL_R;

function formatGya(gya: number): string {
  if (gya <= 1e-7) return 'NOW';
  if (gya >= 1) return `${gya.toFixed(2)}B YRS AGO`;
  if (gya >= 0.001) {
    const mya = gya * 1000;
    return mya >= 100 ? `${Math.round(mya)}M YRS AGO` : `${mya.toFixed(1)}M YRS AGO`;
  }
  const kya = gya * 1e6;
  if (kya >= 10) return `${Math.round(kya)}K YRS AGO`;
  if (kya >= 1) return `${kya.toFixed(1)}K YRS AGO`;
  return `${Math.max(1, Math.round(gya * 1e9)).toLocaleString('en-GB')} YRS AGO`;
}

export default function CosmicCalendar() {
  const { birth } = useTime();
  const [frac, setFrac] = useState(1);
  const gya = gyaFromCosmicFraction(frac);
  const dateStr = cosmicDateFromGya(gya);

  const birthDate = parseLocalDate(birth);
  const personalYears = birthDate ? exactAgeYears(birth) : null;
  const personalCosmicSec = personalYears !== null ? cosmicSecondsForYears(personalYears) : null;
  const eightyYearSec = cosmicSecondsForYears(80);
  const ninetyYearSec = cosmicSecondsForYears(90);

  const events = useMemo(
    () =>
      data.events.map((e) => ({
        ...e,
        frac: 1 - e.gya / UNIVERSE_GYR,
        date: cosmicDateFromGya(e.gya),
      })),
    []
  );

  const passed = events.filter((e) => e.frac <= frac + 1e-10);
  const spotlight = passed[passed.length - 1] ?? events[0];
  const needleDeg = frac * 360;

  return (
    <section id="cosmic" className="chapter">
      <div className="wrap">
        <SectionHead
          kicker="Act III · Chapter 11 · Cosmic Calendar"
          title={
            <>
              The whole universe,
              <br />
              <em>in one single year</em>
            </>
          }
          lede={data.intro}
          hint="Select a cosmic milestone or scrub the astronomical dial from Jan 1 to Dec 31"
        />

        <Reveal>
          <div className="cosmic-layout">
            {/* Astronomical Instrument Dial */}
            <div className="cosmic-dial-box">
              <svg
                viewBox="0 0 360 360"
                role="img"
                aria-label={`Astronomical cosmic calendar dial set to ${dateStr}`}
                style={{ width: '100%', height: 'auto', display: 'block' }}
              >
                {/* Fine outer instrument bezel ticks */}
                {Array.from({ length: 60 }, (_, i) => {
                  const a = (i / 60) * Math.PI * 2 - Math.PI / 2;
                  const major = i % 5 === 0;
                  const r1 = major ? 137 : 140;
                  const r2 = 146;
                  return (
                    <line
                      key={i}
                      x1={180 + Math.cos(a) * r1}
                      y1={180 + Math.sin(a) * r1}
                      x2={180 + Math.cos(a) * r2}
                      y2={180 + Math.sin(a) * r2}
                      stroke={major ? 'rgba(244,238,228,0.36)' : 'rgba(244,238,228,0.14)'}
                      strokeWidth={major ? '1.3' : '0.8'}
                    />
                  );
                })}

                {/* Inner concentric reference rings */}
                <circle cx="180" cy="180" r="96" fill="none" stroke="rgba(244,238,228,0.08)" strokeDasharray="2 5" />
                <circle cx="180" cy="180" r={DIAL_R} fill="none" stroke="rgba(244,238,228,0.14)" strokeWidth="7" />

                {/* Active golden progress arc */}
                <circle
                  cx="180"
                  cy="180"
                  r={DIAL_R}
                  fill="none"
                  stroke="#e5a454"
                  strokeWidth="7"
                  strokeDasharray={`${frac * CIRCUMFERENCE} ${CIRCUMFERENCE}`}
                  transform="rotate(-90 180 180)"
                  strokeLinecap="round"
                />

                {/* 12 Month Labels */}
                {MONTHS.map((m, i) => {
                  const a = (i / 12) * Math.PI * 2 - Math.PI / 2;
                  const x = 180 + Math.cos(a) * 162;
                  const y = 180 + Math.sin(a) * 162;
                  return (
                    <text
                      key={m}
                      x={x}
                      y={y + 3.5}
                      textAnchor="middle"
                      fill="rgba(244,238,228,0.56)"
                      fontSize="9.5"
                      fontFamily="var(--mono)"
                      letterSpacing="0.8"
                    >
                      {m}
                    </text>
                  );
                })}

                {/* Milestone pins around the dial */}
                {events.map((e) => {
                  const a = e.frac * Math.PI * 2 - Math.PI / 2;
                  const x = 180 + Math.cos(a) * DIAL_R;
                  const y = 180 + Math.sin(a) * DIAL_R;
                  const active = spotlight.label === e.label;
                  const on = e.frac <= frac + 1e-10;
                  return (
                    <circle
                      key={e.label}
                      cx={x}
                      cy={y}
                      r={active ? 6 : on ? 4 : 3}
                      fill={active ? '#f6f1e8' : on ? '#f2be76' : 'rgba(244,238,228,0.32)'}
                      stroke="#0b0c12"
                      strokeWidth="1.5"
                    />
                  );
                })}

                {/* Rotating radial indicator pointer */}
                <g transform={`rotate(${needleDeg} 180 180)`}>
                  <line x1="180" y1="88" x2="180" y2="54" stroke="#f2be76" strokeWidth="1.5" />
                  <polygon points="180,44 185,56 175,56" fill="#f6f1e8" />
                </g>

                {/* Central telemetry readout */}
                <text
                  x="180"
                  y="168"
                  textAnchor="middle"
                  fill="#faf6ef"
                  fontSize="24"
                  fontFamily="var(--disp)"
                >
                  {dateStr.split(',')[0]}
                </text>
                <text
                  x="180"
                  y="191"
                  textAnchor="middle"
                  fill="rgba(244,238,228,0.68)"
                  fontSize="11"
                  fontFamily="var(--mono)"
                >
                  {formatGya(gya)}
                </text>
                <text
                  x="180"
                  y="211"
                  textAnchor="middle"
                  fill="#f2be76"
                  fontSize="10"
                  fontFamily="var(--mono)"
                  letterSpacing="0.8"
                >
                  {frac >= 0.9999999 ? 'NOW · DEC 31 23:59:59' : `${(frac * 100).toFixed(1)}% OF YEAR`}
                </text>
              </svg>
            </div>

            {/* Always-Visible Active Spotlight + Scrubber + Milestone Ledger */}
            <div>
              <div className="cosmic-spotlight stagefade" key={spotlight.label}>
                <p className="eyebrow plain">Active Spotlight · {spotlight.date}</p>
                <h3>{spotlight.label}</h3>
                <p>{spotlight.note}</p>

                {personalYears !== null && personalCosmicSec !== null && (
                  <p
                    className="small"
                    style={{
                      marginTop: 14,
                      paddingTop: 12,
                      borderTop: '1px solid var(--line-soft)',
                      color: 'var(--ink-2)',
                    }}
                  >
                    <span className="mono-num" style={{ color: 'var(--accent)' }}>
                      Your blink on this dial:
                    </span>{' '}
                    Your {personalYears.toFixed(1)} years so far span{' '}
                    <strong className="mono-num" style={{ color: 'var(--ink)' }}>
                      {personalCosmicSec.toFixed(3)}s
                    </strong>{' '}
                    on this calendar; a full 80–90-year life lasts{' '}
                    <span className="mono-num">
                      ~{eightyYearSec.toFixed(2)}–{ninetyYearSec.toFixed(2)}s
                    </span>{' '}
                    right before midnight on 31 December.
                  </p>
                )}
              </div>

              <div style={{ marginTop: 22 }}>
                <label className="field" htmlFor="cosmic-range">
                  Scrub Jan 1 → Dec 31 · {dateStr}
                </label>
                <input
                  id="cosmic-range"
                  className="solar-track"
                  type="range"
                  min={0}
                  max={10000}
                  value={Math.round(frac * 10000)}
                  onChange={(e) => setFrac(Number(e.target.value) / 10000)}
                />
              </div>

              <div className="cosmic-milestones" aria-label="Jump to cosmic milestone">
                {events.map((e) => (
                  <button
                    key={e.label}
                    type="button"
                    className="cosmic-ms-btn"
                    aria-pressed={spotlight.label === e.label}
                    onClick={() => setFrac(e.frac)}
                  >
                    <span>{e.label}</span>
                    <span className="cosmic-ms-date">{e.date.split(',')[0]}</span>
                  </button>
                ))}
              </div>

              <p className="small" style={{ marginTop: 18 }}>
                {data.note}
              </p>
            </div>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
