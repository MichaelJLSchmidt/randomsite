# randomsite

A motion study: a rebuild of the interaction design of [waaark.com](https://waaark.com/)
(a 2016 French studio site) in a modern stack, published on GitHub Pages.

Brand, copy and illustrations are original placeholders (studio "rndm."); the
layout system, design tokens, easing and choreography follow the reference.

**Live:** https://michaeljlschmidt.github.io/randomsite/

## Stack

| Reference (2016)                          | Rebuild                                   |
| ----------------------------------------- | ----------------------------------------- |
| WordPress + PHP templates                 | Vite 7 + TypeScript, client-side router   |
| jQuery 2.2, `$.get` + `pushState` AJAX nav | History API router + page lifecycle       |
| GSAP TweenMax / TimelineLite + SplitText  | GSAP 3 (`gsap`, `SplitText`)              |
| bodymovin (Lottie) JSON animations        | Procedural SVG + GSAP (no exported JSON)  |
| `<canvas>` "fluid wave" seams             | `WaveCanvas` (same spring model, HiDPI)   |
| Typekit `sofia-pro`                       | Google Fonts `Sofia Sans`                 |

## How the reference works (research notes)

- **Viewport-locked sections.** No native scroll on desktop: `mousewheel`,
  arrow keys and swipes switch full-screen `.page-section`s, each with an
  intro/outro timeline and a lock. Inner lists (process steps, works) consume
  wheel ticks first. A right-hand page nav shows sections + subnav bars that
  scale in with a stagger. → `src/ui/sections.ts`
- **Big letter reveal** (V / W / S, `process-intro.json`, 900×700 @ 29.97 fps):
  a stem grows from the baseline (f0–9, settles by f18), is swapped at f19 for
  two mirrored legs that swing out with overshoot (f19–24) and settle (f24–34);
  five wavy "slim" strips filling the V's notch collapse (`scaleX .64→1.25`,
  `scaleY 1→0`, f21–38, staggered top→bottom) and streaks/droplets fly off.
  Headline lines follow at +0.65 s (y 50→0, `Back.easeOut`, stagger 0.1), the
  scroll cue at +1.7 s. → `src/anim/letterReveal.ts`
- **Page transition:** paint-stroke splash in the destination colour and a 20%
  darker shade sweeps in from the bottom-left (~1.1 s), the next page mounts
  underneath, then the page intro starts. → `src/anim/transition.ts`
- **Fluid wave seams:** borders between colour blocks are spring point chains
  (viscosity 20, damping 0.15, kick = mouse speed / 8, only when the cursor
  *leaves* a block across the seam), drawn with midpoint quadratic curves at
  60 fps. Used on home, menu and contact. → `src/anim/wave.ts`
- **Menu:** two columns wipe in with liquid edges, contact column at 0.6 s,
  nav items at 0.9 s (y 50, `Back.easeOut`, stagger 0.1), then the live seam.
- **Nav button:** disc drops in stretched (0.7/1.2), squashes on landing
  (1.05/0.95), burger lines draw with `cubic-bezier(.18,.89,.67,1.16)`; hover
  lifts it with `perspective(5em) translateZ(10px)` and a shorter shadow.
- **Process circle:** 72 dots on a circle (8 slices × 9, every 5°); big dots
  converge from the centre, small ones rain in (`Expo.easeOut`), progress runs
  along the circle in 1.1 s.

## Design tokens

See `src/styles/tokens.css`. Key values: coral `#f76c6c` (letter `#f87b7b`),
sky `#a8d0e6` (letter `#9bc9e1`), navy `#263366` / `#24305e` (letter
`#28366c`), menu pinks `#f99797` / `#faabab`, loader `#ffbec9`, contact teal
`#79c4c8` / `#8ccdd0`. Labels: 700, `0.2em` tracking, uppercase, 45° diamond
bullet. Button fills: `scaleY` with `cubic-bezier(.77,0,.175,1)` 0.3 s.

## Develop

```bash
npm install
npm run dev      # http://localhost:5173/randomsite/
npm run build    # dist/ + SPA fallbacks for /vision/, /works/, /studio/
```

Pushing to `main` deploys via `.github/workflows/deploy.yml`.
