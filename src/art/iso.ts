/**
 * Tiny isometric illustration kit. The reference uses bodymovin illustrations
 * (isometric scenes with an "intro" + "loop" animation). These are original
 * compositions in the same flat isometric idiom, generated as SVG strings and
 * animated with GSAP (intro pop + idle float loops) in ../ui/illustrations.ts.
 */
const C30 = Math.cos(Math.PI / 6);
const S30 = 0.5;

export const P = {
  white: '#ffffff',
  paper: '#f4f1ee',
  coral: '#f76c6c',
  coralDark: '#d85a5a',
  coralLight: '#fba3a3',
  sky: '#a8d0e6',
  skyDark: '#83b0c9',
  navy: '#263366',
  navyDark: '#1c285e',
  navyLight: '#3d4d8f',
  yellow: '#ffd36e',
  ink: '#2b2b3a',
  grey: '#d9dde6',
};

export function iso(x: number, y: number, z = 0, s = 1): [number, number] {
  return [(x - y) * C30 * s, (x + y) * S30 * s - z * s];
}

const pt = (p: [number, number]) => `${p[0].toFixed(1)},${p[1].toFixed(1)}`;

export function poly(points: [number, number][], fill: string, extra = '') {
  return `<polygon points="${points.map(pt).join(' ')}" fill="${fill}" ${extra}/>`;
}

/** A box at (x,y,z) with size (w,d,h); faces: top, left (x-axis), right (y-axis) */
export function box(x: number, y: number, z: number, w: number, d: number, h: number, top: string, left: string, right: string, extra = '') {
  const t = [iso(x, y, z + h), iso(x + w, y, z + h), iso(x + w, y + d, z + h), iso(x, y + d, z + h)];
  const l = [iso(x, y + d, z), iso(x + w, y + d, z), iso(x + w, y + d, z + h), iso(x, y + d, z + h)];
  const r = [iso(x + w, y, z), iso(x + w, y + d, z), iso(x + w, y + d, z + h), iso(x + w, y, z + h)];
  return `<g ${extra}>${poly(l, left)}${poly(r, right)}${poly(t, top)}</g>`;
}

/** flat tile lying on the floor */
export function tile(x: number, y: number, z: number, w: number, d: number, fill: string, extra = '') {
  return poly([iso(x, y, z), iso(x + w, y, z), iso(x + w, y + d, z), iso(x, y + d, z)], fill, extra);
}

/** vertical panel facing the viewer's left (plane y = const) */
export function panelL(x: number, y: number, z: number, w: number, h: number, fill: string, extra = '') {
  return poly([iso(x, y, z), iso(x + w, y, z), iso(x + w, y, z + h), iso(x, y, z + h)], fill, extra);
}

/** vertical panel facing the viewer's right (plane x = const) */
export function panelR(x: number, y: number, z: number, d: number, h: number, fill: string, extra = '') {
  return poly([iso(x, y, z), iso(x, y + d, z), iso(x, y + d, z + h), iso(x, y, z + h)], fill, extra);
}

/** iso ellipse on the floor plane (a cylinder top / disc) */
export function disc(x: number, y: number, z: number, r: number, fill: string, extra = '') {
  const [cx, cy] = iso(x, y, z);
  return `<ellipse cx="${cx.toFixed(1)}" cy="${cy.toFixed(1)}" rx="${(r * C30 * 1.41).toFixed(1)}" ry="${(r * S30 * 1.41).toFixed(1)}" fill="${fill}" ${extra}/>`;
}

export function cylinder(x: number, y: number, z: number, r: number, h: number, top: string, side: string, extra = '') {
  const [cx, cy] = iso(x, y, z);
  const [, cyTop] = iso(x, y, z + h);
  const rx = r * C30 * 1.41;
  const ry = r * S30 * 1.41;
  return `<g ${extra}><path d="M${cx - rx},${cyTop} L${cx - rx},${cy} A${rx},${ry} 0 0 0 ${cx + rx},${cy} L${cx + rx},${cyTop} Z" fill="${side}"/><ellipse cx="${cx}" cy="${cyTop}" rx="${rx}" ry="${ry}" fill="${top}"/></g>`;
}

export function svg(viewBox: string, body: string, cls = '') {
  return `<svg viewBox="${viewBox}" class="art ${cls}" aria-hidden="true">${body}</svg>`;
}

/** dashed iso grid used as a floor */
export function grid(x0: number, y0: number, w: number, d: number, step: number, stroke: string) {
  let s = '';
  for (let x = x0; x <= x0 + w; x += step) s += `<line x1="${iso(x, y0)[0]}" y1="${iso(x, y0)[1]}" x2="${iso(x, y0 + d)[0]}" y2="${iso(x, y0 + d)[1]}"/>`;
  for (let y = y0; y <= y0 + d; y += step) s += `<line x1="${iso(x0, y)[0]}" y1="${iso(x0, y)[1]}" x2="${iso(x0 + w, y)[0]}" y2="${iso(x0 + w, y)[1]}"/>`;
  return `<g stroke="${stroke}" stroke-width="1.2" stroke-dasharray="3 5" opacity=".7">${s}</g>`;
}
