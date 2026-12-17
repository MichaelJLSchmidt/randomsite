/**
 * Big background letter reveal.
 *
 * The reference site plays a 150-frame After Effects/bodymovin export
 * ("process-intro.json", 900x700 @ 29.97fps). Decoded, the motion is:
 *
 *  f0  → f9   a single bar (the letter's stem) grows up from the baseline
 *             (scaleY 0 → 1, ease .333,0 / .667,1), then settles to 98.6% by f18
 *  f19        the bar is swapped for two mirrored legs that share its base
 *  f19 → f24  the legs' top corners swing outwards and overshoot
 *             (ease .333,0 / .833,1)
 *  f24 → f34  they settle back (ease .167,0 / .833,1) — the V is formed
 *  f21 → f38  five wavy horizontal "slim" strips, filling the V's notch,
 *             collapse (scaleX .64 → 1.25, scaleY 1 → 0), staggered top → bottom,
 *             so the notch tears open like liquid
 *  f21 → f35  little streaks / droplets fly off the torn strips and shrink away
 *
 * Here the same choreography is rebuilt procedurally in SVG + GSAP, so it is
 * resolution-independent and works for any letter built from "V" units.
 */
import { gsap } from 'gsap';

const NS = 'http://www.w3.org/2000/svg';
const FPS = 29.97;
const f = (frame: number) => frame / FPS;

// Eases that match the AE keyframe influences
const EASE_BAR = 'power1.inOut';   // .333,0 / .667,1
const EASE_SWING = 'power2.out';   // .333,0 / .833,1
const EASE_SETTLE = 'sine.inOut';  // .167,0 / .833,1

type Pt = [number, number];

function el<K extends keyof SVGElementTagNameMap>(tag: K, attrs: Record<string, string | number> = {}) {
  const node = document.createElementNS(NS, tag);
  for (const [k, v] of Object.entries(attrs)) node.setAttribute(k, String(v));
  return node;
}

const pts = (list: Pt[]) => list.map((p) => `${p[0].toFixed(2)},${p[1].toFixed(2)}`).join(' ');

/** Deterministic pseudo-random so the strips look the same on every visit */
function rng(seed: number) {
  let s = seed;
  return () => {
    s = (s * 16807) % 2147483647;
    return (s - 1) / 2147483646;
  };
}

/** A wavy horizontal band (closed path) spanning x0..x1 between y0 and y1 */
function wavyBand(x0: number, x1: number, y0: number, y1: number, rand: () => number) {
  const seg = 4;
  const w = (x1 - x0) / seg;
  const amp = Math.min(9, (y1 - y0) * 0.35);
  let d = `M${x0},${y0 + (rand() - 0.5) * amp}`;
  for (let i = 1; i <= seg; i++) {
    const x = x0 + w * i;
    d += ` Q${x - w / 2},${y0 + (rand() - 0.5) * 2 * amp} ${x},${y0 + (rand() - 0.5) * amp}`;
  }
  d += ` L${x1},${y1 + (rand() - 0.5) * amp}`;
  for (let i = seg - 1; i >= 0; i--) {
    const x = x0 + w * i;
    d += ` Q${x + w / 2},${y1 + (rand() - 0.5) * 2 * amp} ${x},${y1 + (rand() - 0.5) * amp}`;
  }
  return d + 'Z';
}

export interface VOptions {
  cx: number;        // horizontal centre of the V
  halfBase?: number; // half width of the stem / base (65 in the reference)
  top?: number;
  base?: number;
  bend?: number;     // y where the inner edge turns vertical
  spread?: number;   // multiplies the leg swing (1 = reference V)
  seed?: number;
}

/**
 * Builds one V unit inside `group` and returns its reveal timeline.
 */
export function buildV(group: SVGGElement, o: VOptions): gsap.core.Timeline {
  const cx = o.cx;
  const hb = o.halfBase ?? 65;
  const T = o.top ?? 30;
  const B = o.base ?? 670;
  const bend = o.bend ?? 470;
  const k = o.spread ?? 1;
  const rand = rng(o.seed ?? 7);

  // Final + overshoot swing amounts (decoded from the shape keyframes, scaled to px)
  const SWING_IN = 229.5 * k;
  const SWING_OUT = 282.5 * k;
  const REST_IN = 220 * k;
  const REST_OUT = 273 * k;

  const state = { h: 0, i: 0, o: 0 };

  const clipId = `vclip-${Math.round(rand() * 1e9)}`;
  const clip = el('clipPath', { id: clipId });
  const clipPoly = el('polygon');
  clip.appendChild(clipPoly);
  group.appendChild(clip);

  const left = el('polygon', { class: 'fill' });
  const right = el('polygon', { class: 'fill' });
  group.append(left, right);

  const render = () => {
    const top = Math.max(T, B - state.h);
    const { i, o: out } = state;
    const L: Pt[] = [[cx - hb - out, top], [cx + hb - i, top], [cx + hb, Math.max(top, bend)], [cx + hb, B], [cx - hb, B]];
    const R: Pt[] = [[cx + hb + out, top], [cx - hb + i, top], [cx - hb, Math.max(top, bend)], [cx - hb, B], [cx + hb, B]];
    left.setAttribute('points', pts(L));
    right.setAttribute('points', pts(R));
    clipPoly.setAttribute('points', pts([[cx - hb - out, top], [cx + hb + out, top], [cx + hb, B], [cx - hb, B]]));
  };
  render();

  // --- notch strips -------------------------------------------------------
  // [y0, y1, originY, durationFrames] — positions/durations from the "Slim 1–5" layers
  // apex of the notch where the two inner edges cross (340 for the reference V)
  const apex = T + (bend - T) * ((REST_IN - hb) / REST_IN);
  const ky = (y: number) => T + ((y - 30) * (apex - T)) / (340 - 30);
  const notchHalf = (y: number) => Math.max(0, (REST_IN - hb) * (1 - (y - T) / (apex - T)));
  const stripSpec: [number, number, number, number][] = (
    [
      [22, 92, 30, 9.5],
      [106, 180, 140, 10.8],
      [186, 250, 214, 13.5],
      [258, 298, 276, 17.6],
      [300, 330, 302, 12],
    ] as [number, number, number, number][]
  ).map(([a, b, c, d]) => [ky(a), ky(b), ky(c), d]);
  const strips = el('g', { 'clip-path': `url(#${clipId})` });
  group.appendChild(strips);
  const stripEls = stripSpec.map(([y0, y1]) => {
    const half = notchHalf(y0) + 46;
    const p = el('path', { class: 'fill', d: wavyBand(cx - half, cx + half, y0, y1, rand) });
    strips.appendChild(p);
    return p;
  });

  // --- streaks & droplets (the "Slim barre" + ellipse layers) --------------
  // [dx from centre, y, initial scaleX (sign = direction), startFrame, endFrame]
  const streakSpec: [number, number, number, number, number][] = [
    [126 * k, ky(90), 2.8, 21, 29],
    [-47 * k, ky(255), -1.9, 23, 28],
    [-56 * k, ky(195), -1.9, 23, 31],
    [89 * k, ky(241), 2.5, 24, 32],
  ];
  const streaks = streakSpec.map(([dx, y]) => {
    const e = el('ellipse', { class: 'fill', cx: cx + dx, cy: y, rx: 22, ry: 5 });
    group.appendChild(e);
    return e;
  });
  const drops = [
    [106 * k, ky(181), 22, 28],
    [-52 * k, ky(252), 26, 35],
  ].map(([dx, y]) => {
    const e = el('ellipse', { class: 'fill', cx: cx + dx, cy: y, rx: 18, ry: 3.5 });
    group.appendChild(e);
    return e;
  });

  // --- timeline -----------------------------------------------------------
  const tl = gsap.timeline({ paused: true, onUpdate: render });
  gsap.set([...stripEls, ...streaks, ...drops], { autoAlpha: 0 });

  // 1. stem grows from the baseline, then settles
  tl.to(state, { h: B - T + 10, duration: f(9), ease: EASE_BAR }, 0)
    .to(state, { h: B - T, duration: f(9), ease: EASE_BAR }, f(9));

  // 2. legs swing open with overshoot, then settle
  tl.to(state, { i: SWING_IN, o: SWING_OUT, duration: f(5), ease: EASE_SWING }, f(19))
    .to(state, { i: REST_IN, o: REST_OUT, duration: f(10), ease: EASE_SETTLE }, f(24));

  // 3. notch strips collapse (scaleX .64 → 1.25, scaleY 1 → 0)
  stripEls.forEach((s, idx) => {
    const [, , oy, dur] = stripSpec[idx];
    tl.set(s, { autoAlpha: 1, scaleX: 0.64, scaleY: 1, svgOrigin: `${cx} ${oy}` }, f(21))
      .to(s, { scaleX: 1.25, scaleY: 0, duration: f(dur), ease: EASE_BAR }, f(21));
  });

  // 4. streaks fly off and shrink to nothing
  streaks.forEach((s, idx) => {
    const [dx, y, sx, start, end] = streakSpec[idx];
    const originX = cx + dx + (sx > 0 ? 22 : -22);
    tl.set(s, { autoAlpha: 1, scaleX: Math.abs(sx), svgOrigin: `${originX} ${y}` }, f(start))
      .to(s, { scaleX: 0, x: sx > 0 ? 30 : -30, duration: f(end - start), ease: EASE_BAR }, f(start));
  });
  drops.forEach((d, idx) => {
    const start = idx === 0 ? 22 : 26;
    const end = idx === 0 ? 28 : 35;
    tl.set(d, { autoAlpha: 1, scaleX: 2.2, svgOrigin: `${d.getAttribute('cx')} ${d.getAttribute('cy')}` }, f(start))
      .to(d, { scaleX: 0.25, scaleY: 1.3, duration: f(end - start), ease: EASE_BAR }, f(start))
      .to(d, { scale: 0, autoAlpha: 0, duration: 0.3, ease: 'power2.in' }, f(end) + 0.2);
  });

  return tl;
}

export type LetterKey = 'V' | 'W' | 'M' | 'S';

/**
 * Creates the full letter SVG and its reveal timeline.
 */
export function createLetter(letter: LetterKey): { svg: SVGSVGElement; timeline: gsap.core.Timeline } {
  const svg = el('svg', { viewBox: '0 0 900 700', class: 'letter', 'aria-hidden': 'true' });
  const root = el('g');
  svg.appendChild(root);
  const master = gsap.timeline({ paused: true });

  if (letter === 'V') {
    master.add(buildV(root, { cx: 450 }).play(), 0);
  } else if (letter === 'W') {
    // Two narrower V units whose inner legs cross to form the middle peak
    const a = el('g');
    const b = el('g');
    root.append(a, b);
    master.add(buildV(a, { cx: 262, halfBase: 58, spread: 0.66, seed: 11 }).play(), 0);
    master.add(buildV(b, { cx: 638, halfBase: 58, spread: 0.66, seed: 23 }).play(), 0.12);
  } else if (letter === 'M') {
    buildM(root, master);
  } else {
    buildS(root, master);
  }
  return { svg, timeline: master };
}

/**
 * "S" can't be built from legs, so it uses the same vocabulary differently:
 * a thick stroke is drawn along the letter's spine (stem growth), with an
 * overshooting stroke-width "swell" (leg swing) and the same tearing strips.
 */
function buildS(root: SVGGElement, master: gsap.core.Timeline) {
  const spine = 'M655,138 C590,40 300,40 292,205 C285,360 610,318 612,488 C614,650 330,672 238,560';
  const id = `smask-${Math.round(Math.random() * 1e9)}`;
  const mask = el('mask', { id });
  const maskPath = el('path', { d: spine, fill: 'none', stroke: '#fff', 'stroke-width': 150, 'stroke-linecap': 'butt' });
  mask.appendChild(maskPath);
  root.appendChild(mask);

  const body = el('path', { d: spine, class: 'stroke', fill: 'none', 'stroke-width': 150 });
  body.style.stroke = 'var(--c-navy-panel)';
  root.appendChild(body);

  const len = (body as SVGPathElement).getTotalLength();
  gsap.set([body, maskPath], { strokeDasharray: len, strokeDashoffset: -len });

  const rand = rng(31);
  const strips = el('g', { mask: `url(#${id})` });
  root.appendChild(strips);
  const bands = [
    [40, 150], [170, 260], [290, 380], [400, 500], [520, 640],
  ].map(([y0, y1]) => {
    const p = el('path', { d: wavyBand(160, 760, y0, y1, rand) });
    p.style.fill = 'var(--c-navy-panel)';
    strips.appendChild(p);
    return p;
  });
  gsap.set(bands, { autoAlpha: 0 });

  // spine draws from the bottom terminal to the top one
  master.to([body, maskPath], { strokeDashoffset: 0, duration: f(26), ease: 'power2.inOut' }, 0);
  master.fromTo(body, { attr: { 'stroke-width': 90 } }, { attr: { 'stroke-width': 162 }, duration: f(10), ease: EASE_SWING }, f(14));
  master.to(body, { attr: { 'stroke-width': 150 }, duration: f(10), ease: EASE_SETTLE }, f(24));
  bands.forEach((b, i) => {
    const bb = [40, 170, 290, 400, 520][i];
    master
      .set(b, { autoAlpha: 1, scaleY: 1, scaleX: 0.7, svgOrigin: `450 ${bb}` }, f(4 + i * 3))
      .to(b, { scaleY: 0, scaleX: 1.2, duration: f(10 + i * 2), ease: EASE_BAR }, f(8 + i * 3));
  });
}

/** A plain stem that grows from the baseline with the same overshoot/settle as the V's bar */
function buildStem(group: SVGGElement, x0: number, x1: number, top: number, base: number) {
  const r = el('polygon', { class: 'fill' });
  group.appendChild(r);
  const st = { h: 0 };
  const render = () => {
    const t = base - st.h;
    r.setAttribute('points', pts([[x0, t], [x1, t], [x1, base], [x0, base]]));
  };
  render();
  const tl = gsap.timeline({ paused: true, onUpdate: render });
  tl.to(st, { h: base - top + 12, duration: f(10), ease: EASE_BAR }, 0).to(st, { h: base - top, duration: f(9), ease: EASE_SETTLE }, f(10));
  return tl;
}

/**
 * "M" = two stems + a V hanging between their tops. The stems shoot up first
 * (left, then right), then the middle V plays the full reference choreography:
 * its stem grows, splits into legs that swing out onto the stems' tops with
 * overshoot, and the notch strips tear open.
 */
function buildM(root: SVGGElement, master: gsap.core.Timeline) {
  const T = 30;
  const B = 670;
  const stemW = 128;
  const left = 132;
  const right = 900 - left;
  const stems = el('g');
  const middle = el('g');
  root.append(stems, middle);
  master.add(buildStem(stems, left, left + stemW, T, B).play(), 0);
  master.add(buildStem(stems, right - stemW, right, T, B).play(), 0.08);
  // outer top corners of the V land on the stems' outer edges
  const hb = 56;
  const spread = (450 - hb - left) / 273;
  master.add(buildV(middle, { cx: 450, halfBase: hb, top: T, base: 520, bend: 400, spread, seed: 41 }).play(), 0.18);
}
