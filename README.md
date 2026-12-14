# Through Time

An interactive, cinematic website about how people, things and perspectives change with time.
One master slider — dawn to night, birth to old age — drives the hero sky, a living figure,
and the page's ambient light. Built section by section with React, Vite and TypeScript.

## Run it

```bash
npm install
npm run dev        # development server (hot reload)
npm run build      # production build into dist/
npm run preview    # serve the production build locally
npm run lint       # oxlint
```

Requires Node 18+ (developed on Node 22). No backend, no API keys, no tracking.

## What's inside

| # | Section | Interaction |
|---|---------|-------------|
| — | Hero + master time dock | Play/pause time; sky, clock and figure follow the slider |
| 01 | A human life | Slider-driven figure (grows → stands → bends → cane → memory); body / mind / priorities / fears per stage |
| 02 | Beauty & fame | Drag-compare dated photo pairs (Einstein, Curie, Angelou, Hepburn) — respectful, credited, never ranked |
| 03 | Perspective | Money / love / success / parents / death at ages 5 · 20 · 40 · 70 |
| 04 | Goals & dreams | Daily goals vs. the dream underneath, by life stage |
| 05 | Habits | Compounding chart (1 day / 1 year / 20 years) with rate + day scrubbing and an honest-limits panel |
| 06 | Planets | Deep-time scrubber with a morphing Sun (formation → red giant → white dwarf); 8 planet cards; planetary-age calculator |
| 07 | World, then & now | 1903 vs. today flight drag-compare; transport / phones / cities / nature milestones; Pale Blue Dot; generations strip |
| ★ | Life in weeks | Birth date → week-by-week grid (stored only in your browser) |
| ★ | Time with parents | Visits-per-year model with explicit, editable assumptions |
| ★ | Cosmic calendar | 13.787 billion years in one year-ring (after Carl Sagan) |
| ★ | Letter to your future self | Seal, store locally, download as .txt |
| ★ | Ending | “What will you do with today?” + a local today-streak |

Design: cinematic scroll storytelling, large Fraunces typography, dark/light themes,
mobile-first layout, and reduced-motion support (media query + manual toggle in the nav;
autoplay and transitions switch off).

## Content & images — the rules

- **All copy lives in JSON** under `src/data/` (`life.json`, `perspectives.json`, `goals.json`,
  `beauty.json`, `planets.json`, `world.json`, `cosmic.json`, `sources.json`). Add a person,
  planet or milestone there and the UI picks it up — no component edits needed.
- **Images only from Wikimedia Commons** (public domain / CC0 / CC BY / CC BY-SA), served via
  `Special:FilePath`. Every image carries its creator + licence in the JSON and on screen.
  No invented photos, dates or statistics: planetary data is NASA's fact sheet, life-stage
  framing follows OpenStax developmental psychology, habit maths is James Clear's published
  illustration (labelled as such), and the cosmic calendar follows the published Sagan scale.
  See `src/data/sources.json` and the in-page Sources footer.
- **Real people:** dated (or circa-dated) licensed photos only, with ages at photo stated.
  No mocking, no ranking of looks.
- **Privacy:** birth dates, letters and streaks use `localStorage` only. Nothing is sent anywhere.

## Project structure

```
src/
  data/*.json          all content + credits
  lib/time.ts          sky colours, calendar maths, compounding, Commons URL helper
  context/TimeContext  master slider state, theme, reduced-motion
  components/          Hero, Nav, TimeDock, and one component per section
  App.tsx              composition
```
