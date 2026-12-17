import { P, box, tile, panelL, panelR, cylinder, disc, grid, svg, iso } from './iso';

/* Elements tagged .pop animate in (staggered scale from the floor);
   elements tagged .float / .spin / .blink loop forever. */

const g = (cls: string, body: string) => `<g class="${cls}">${body}</g>`;

/** Browser window standing on the floor, facing left */
function browserL(x: number, y: number, w: number, h: number, accent: string) {
  let s = panelL(x, y, 0, w, h, P.white);
  s += panelL(x, y, h - 10, w, 10, P.grey);
  s += panelL(x + 8, y, h - 40, w * 0.55, 18, accent);
  s += panelL(x + 8, y, h - 60, w * 0.8, 6, P.grey);
  s += panelL(x + 8, y, h - 72, w * 0.6, 6, P.grey);
  s += panelL(x + 8, y, 14, w * 0.4, 36, accent, 'opacity=".35"');
  s += panelL(x + w * 0.5, y, 14, w * 0.42, 36, P.sky, 'opacity=".6"');
  return s;
}

/* ------------------------------------------------------------------------ */

export function homeWorksArt() {
  let b = grid(-60, -60, 360, 300, 30, '#ffffff');
  b += g('pop', box(-20, -20, 0, 300, 220, 10, '#bfe0f1', P.skyDark, '#94c2db'));
  b += g('pop', tile(0, 0, 10, 120, 90, P.white, 'opacity=".9"'));
  b += g('pop float', `<g transform="translate(0,-10)">${box(10, 10, 10, 60, 60, 26, P.coral, P.coralDark, '#e46565')}${cylinder(40, 40, 36, 14, 34, P.white, P.grey)}${box(28, 28, 70, 24, 24, 8, P.navy, P.navyDark, P.navyLight)}</g>`);
  b += g('pop', `<g transform="translate(0,0)">${browserL(130, 20, 130, 110, P.coral)}</g>`);
  b += g('pop', panelR(260, 20, 10, 80, 110, '#e9eef5'));
  b += g('pop float-slow', box(170, 140, 10, 40, 40, 40, P.yellow, '#e7b94f', '#f3c55a'));
  b += g('pop float', `<g transform="translate(0,-6)">${cylinder(60, 160, 10, 18, 22, P.white, P.grey)}${disc(60, 160, 34, 12, P.coral)}</g>`);
  b += g('pop', box(220, 160, 10, 40, 30, 14, P.white, P.grey, '#eef1f6'));
  // floating markers
  for (const [x, y, z] of [[-40, 120, 70], [280, -40, 90], [120, 230, 50], [320, 200, 60]]) {
    const [sx, sy] = iso(x, y, z);
    b += g('pop bob', `<g transform="translate(${sx},${sy})"><circle r="7" fill="${P.coral}"/><circle r="3" fill="#fff"/><line y1="9" y2="30" stroke="#fff" stroke-width="1.5" stroke-dasharray="2 3"/></g>`);
  }
  return svg('-300 -60 640 380', b);
}

export function homeVisionArt() {
  let b = '';
  // a wall of tiles with a lens hovering in front
  for (let r = 0; r < 4; r++) for (let c = 0; c < 4; c++) b += g('pop', panelR(0, c * 26, 20 + r * 26, 22, 22, '#fff', 'opacity=".55"'));
  b += g('pop', box(30, 30, 0, 50, 50, 8, '#e9eef5', P.grey, '#cfd6e2'));
  b += g('pop', box(50, 50, 8, 10, 10, 60, P.white, P.grey, '#e9eef5'));
  b += g('pop float', `<g transform="translate(${iso(55, 55, 95).join(',')})"><ellipse rx="34" ry="40" fill="none" stroke="#fff" stroke-width="8"/><ellipse rx="28" ry="34" fill="#fff" opacity=".35"/></g>`);
  b += g('pop', `<g>${box(70, 0, 0, 40, 30, 4, P.navy, P.navyDark, P.navyLight)}${tile(74, 4, 4, 32, 22, '#5a6bb5')}</g>`);
  return svg('-130 -110 260 220', b);
}

export function homeStudioArt() {
  let b = '';
  b += g('pop', box(0, 0, 0, 70, 70, 8, P.navyLight, P.navyDark, '#33427d'));
  // an extruded block letter "r" + pencils in a cup
  b += g('pop', box(10, 10, 8, 18, 18, 80, P.coral, P.coralDark, '#e46565'));
  b += g('pop', box(10, 28, 70, 18, 30, 18, P.coral, P.coralDark, '#e46565'));
  b += g('pop float', `${cylinder(50, 46, 8, 12, 30, P.white, P.grey)}${box(47, 44, 38, 3, 3, 40, P.yellow, '#e7b94f', '#f3c55a')}${box(53, 48, 38, 3, 3, 30, P.coral, P.coralDark, '#e46565')}`);
  b += g('pop bob', `<g transform="translate(${iso(70, 0, 70).join(',')})"><circle r="6" fill="#fff"/></g>`);
  return svg('-90 -120 180 200', b);
}

/* ---- process steps ------------------------------------------------------ */

const steps: Record<string, () => string> = {
  analysis: () => {
    let b = '';
    for (let r = 0; r < 4; r++) for (let c = 0; c < 5; c++) b += g('pop', panelR(-30, c * 24 - 30, 30 + r * 24, 20, 20, '#fff', 'opacity=".5"'));
    b += g('pop', box(20, 20, 0, 60, 60, 6, P.grey, '#b9c1d0', '#cfd6e2'));
    b += g('pop', box(46, 46, 6, 8, 8, 70, P.white, P.grey, '#e9eef5'));
    b += g('pop float', `<g transform="translate(${iso(50, 50, 110).join(',')})"><ellipse rx="40" ry="46" fill="none" stroke="#fff" stroke-width="8"/><ellipse rx="33" ry="39" fill="#fff" opacity=".3"/></g>`);
    b += g('pop', `${box(70, -10, 0, 50, 36, 4, P.navy, P.navyDark, P.navyLight)}${tile(75, -5, 4, 40, 26, '#5a6bb5')}`);
    return b;
  },
  content: () => {
    let b = '';
    for (let i = 0; i < 5; i++) b += g('pop float-slow', box(0, 0, i * 14, 90, 70, 6, i % 2 ? P.white : '#fff8f0', P.grey, '#e9eef5'));
    b += g('pop', box(10, 10, 76, 70, 50, 4, P.coralLight, P.coralDark, P.coral));
    b += g('pop float', `<g transform="translate(${iso(110, 20, 60).join(',')})"><rect x="-4" y="-30" width="8" height="60" rx="2" fill="${P.yellow}" transform="rotate(30)"/></g>`);
    return b;
  },
  wireframe: () => {
    let b = grid(-40, -40, 160, 160, 20, '#ffffff');
    const wire = (x: number, y: number, z: number, w: number, d: number, h: number) => {
      const c = [
        [x, y, z], [x + w, y, z], [x + w, y + d, z], [x, y + d, z],
        [x, y, z + h], [x + w, y, z + h], [x + w, y + d, z + h], [x, y + d, z + h],
      ].map(([a, bb, cc]) => iso(a, bb, cc));
      const e = [[0, 1], [1, 2], [2, 3], [3, 0], [4, 5], [5, 6], [6, 7], [7, 4], [0, 4], [1, 5], [2, 6], [3, 7]];
      return e.map(([i, j]) => `<line x1="${c[i][0]}" y1="${c[i][1]}" x2="${c[j][0]}" y2="${c[j][1]}"/>`).join('');
    };
    b += g('pop', `<g stroke="#fff" stroke-width="2.5">${wire(0, 0, 0, 80, 80, 80)}</g>`);
    b += g('pop float', box(20, 20, 30, 40, 40, 40, P.navy, P.navyDark, P.navyLight));
    return b;
  },
  design: () => {
    let b = '';
    b += g('pop', box(0, 0, 0, 100, 70, 6, P.white, P.grey, '#e9eef5'));
    const colors = [P.coral, P.yellow, P.sky, P.navy];
    colors.forEach((c, i) => (b += g('pop bob', cylinder(20 + i * 20, 35, 6, 9, 10 + i * 6, c, P.grey))));
    b += g('pop float', `<g transform="translate(${iso(60, -10, 90).join(',')})"><circle r="22" fill="${P.coralLight}"/><circle r="12" cx="18" cy="-6" fill="${P.yellow}"/></g>`);
    return b;
  },
  development: () => {
    let b = '';
    b += g('pop', box(0, 0, 0, 100, 70, 6, P.navy, P.navyDark, P.navyLight));
    b += g('pop', panelL(10, 20, 6, 80, 64, P.ink));
    for (let i = 0; i < 6; i++) b += g('pop blink', panelL(16 + (i % 2) * 8, 20, 54 - i * 8, 30 + ((i * 17) % 34), 4, [P.coral, P.yellow, P.sky, '#9be0a1'][i % 4]));
    b += g('pop float', box(70, 50, 30, 24, 24, 24, P.coral, P.coralDark, '#e46565'));
    return b;
  },
  animation: () => {
    let b = '';
    b += g('pop', box(-10, -10, 0, 120, 120, 6, P.white, P.grey, '#e9eef5'));
    for (let i = 0; i < 4; i++) b += g('pop', disc(10 + i * 26, 50, 6.5, 6, P.coralLight));
    b += g('pop bounce', `<g transform="translate(${iso(90, 50, 30).join(',')})"><circle r="16" fill="${P.coral}"/><circle r="6" cx="-5" cy="-5" fill="#fff" opacity=".6"/></g>`);
    return b;
  },
  test: () => {
    let b = '';
    b += g('pop', box(0, 0, 0, 80, 100, 6, P.white, P.grey, '#e9eef5'));
    for (let i = 0; i < 4; i++) {
      b += g('pop', tile(10, 10 + i * 22, 6.5, 14, 14, i < 3 ? '#7fd18b' : P.grey));
      b += g('pop', tile(30, 14 + i * 22, 6.5, 40, 6, P.grey));
    }
    b += g('pop float', `<g transform="translate(${iso(60, -10, 80).join(',')})"><circle r="20" fill="#7fd18b"/><path d="M-9 0 L-2 7 L10 -7" fill="none" stroke="#fff" stroke-width="4"/></g>`);
    return b;
  },
  followup: () => {
    let b = '';
    b += g('pop', box(0, 0, 0, 90, 90, 6, P.navyLight, P.navyDark, '#33427d'));
    b += g('pop', box(42, 42, 6, 6, 6, 110, P.white, P.grey, '#e9eef5'));
    b += g('pop wave-flag', panelL(48, 45, 80, 46, 30, P.coral));
    b += g('pop float', `<g transform="translate(${iso(10, 80, 60).join(',')})"><circle r="10" fill="${P.yellow}"/></g>`);
    return b;
  },
};

export function stepArt(id: string) {
  return svg('-160 -150 320 300', steps[id]());
}

/* ---- team: extruded initial on a plinth --------------------------------- */

export function memberArt(initial: string, color: string, side: string) {
  let extr = '';
  for (let i = 18; i > 0; i--) extr += `<text x="${i * 1.2}" y="${-i * 0.7}" fill="${side}">${initial}</text>`;
  const body = `
    <g class="pop">${box(-40, -40, 0, 160, 160, 16, '#33427d', P.navyDark, '#2b3970')}</g>
    <g class="pop float-slow" transform="translate(-20,-70)" font-family="Playfair Display, serif" font-size="230" font-weight="700" text-anchor="middle">
      <g transform="skewY(-12)">${extr}<text fill="${color}">${initial}</text></g>
    </g>
    <g class="pop bob" transform="translate(${iso(110, -30, 150).join(',')})"><circle r="9" fill="${P.yellow}"/></g>`;
  return svg('-190 -320 380 420', body);
}

/* ---- works: mock site screenshots --------------------------------------- */

export function siteShot(accent: string, bg: string, title: string, variant: number) {
  const W = 1000;
  const H = 620;
  let s = `<rect width="${W}" height="${H}" fill="${bg}"/>`;
  s += `<rect width="${W}" height="56" fill="#fff"/><circle cx="34" cy="28" r="10" fill="${accent}"/>`;
  for (let i = 0; i < 5; i++) s += `<rect x="${560 + i * 80}" y="24" width="56" height="8" rx="4" fill="#d9dde6"/>`;
  if (variant % 2 === 0) {
    s += `<text x="70" y="220" font-family="Playfair Display, serif" font-size="74" fill="#1b1b28">${title}</text>`;
    s += `<rect x="70" y="260" width="420" height="10" rx="5" fill="#c7ccd6"/><rect x="70" y="284" width="340" height="10" rx="5" fill="#c7ccd6"/>`;
    s += `<rect x="70" y="330" width="170" height="46" rx="23" fill="${accent}"/>`;
    s += `<g transform="translate(720 330)"><circle r="170" fill="${accent}" opacity=".18"/><circle r="110" fill="${accent}" opacity=".35"/><rect x="-70" y="-90" width="140" height="180" rx="10" fill="#fff"/><rect x="-50" y="-60" width="100" height="70" fill="${accent}" opacity=".6"/></g>`;
  } else {
    s += `<rect x="0" y="56" width="${W}" height="300" fill="${accent}"/>`;
    s += `<text x="${W / 2}" y="230" text-anchor="middle" font-family="Playfair Display, serif" font-size="68" fill="#fff">${title}</text>`;
    for (let i = 0; i < 3; i++) s += `<rect x="${70 + i * 300}" y="390" width="260" height="190" rx="6" fill="#fff"/><rect x="${90 + i * 300}" y="410" width="220" height="100" fill="${accent}" opacity=".25"/>`;
  }
  return `<svg viewBox="0 0 ${W} ${H}" aria-hidden="true">${s}</svg>`;
}
