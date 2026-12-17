/**
 * Page transition — the reference plays "<page>-transition.json": irregular,
 * paint-like strokes in the destination colour (and a 20% darker shade) sweep
 * in from the bottom-left and flood the viewport in ~1.1s. The new page is
 * mounted underneath while it is covered, then the layer is removed and the
 * page's own intro (big letter) starts.
 */
import { gsap } from 'gsap';
import { shade } from '../lib/color';

const NS = 'http://www.w3.org/2000/svg';

function blob(y: number, thickness: number, wobble: number, seed: number) {
  // a long horizontal brush stroke with a ragged, rounded leading edge
  const r = (n: number) => Math.sin(seed * 12.9898 + n * 78.233) * 0.5 + 0.5;
  const top = y - thickness / 2;
  const bot = y + thickness / 2;
  let d = `M-400,${top + r(1) * wobble}`;
  const steps = 6;
  for (let i = 1; i <= steps; i++) {
    const x = -400 + (2900 / steps) * i;
    d += ` Q${x - 240},${top + (r(i + 2) - 0.5) * wobble * 2} ${x},${top + (r(i + 9) - 0.5) * wobble}`;
  }
  d += ` C2650,${top} 2650,${bot} 2500,${bot}`;
  for (let i = steps - 1; i >= 0; i--) {
    const x = -400 + (2900 / steps) * i;
    d += ` Q${x + 240},${bot + (r(i + 21) - 0.5) * wobble * 2} ${x},${bot + (r(i + 30) - 0.5) * wobble}`;
  }
  return d + 'Z';
}

export class PageTransition {
  private layer: HTMLDivElement;
  private svg: SVGSVGElement;

  constructor(parent: HTMLElement) {
    this.layer = document.createElement('div');
    this.layer.className = 'transition-layer';
    this.svg = document.createElementNS(NS, 'svg');
    this.svg.setAttribute('viewBox', '0 0 1920 1080');
    this.svg.setAttribute('preserveAspectRatio', 'none');
    this.layer.appendChild(this.svg);
    parent.appendChild(this.layer);
  }

  /** Cover the screen with `color`. Resolves when fully covered. */
  cover(color: string): Promise<void> {
    const dark = shade(color, 0.2);
    this.svg.innerHTML = '';
    const g = document.createElementNS(NS, 'g');
    g.setAttribute('transform', 'rotate(-24 960 540)');
    this.svg.appendChild(g);

    // alternating dark/base strokes, bottom first
    const bands = [
      { y: 1180, t: 520, c: dark },
      { y: 1050, t: 380, c: color },
      { y: 820, t: 560, c: dark },
      { y: 640, t: 420, c: color },
      { y: 380, t: 620, c: dark },
      { y: 160, t: 520, c: color },
      { y: -80, t: 600, c: color },
    ];
    const paths = bands.map((b, i) => {
      const p = document.createElementNS(NS, 'path');
      p.setAttribute('d', blob(b.y, b.t, 90, i + 1));
      p.setAttribute('fill', b.c);
      g.appendChild(p);
      return p;
    });
    const flood = document.createElementNS(NS, 'rect');
    flood.setAttribute('x', '-10');
    flood.setAttribute('y', '-10');
    flood.setAttribute('width', '1940');
    flood.setAttribute('height', '1100');
    flood.setAttribute('fill', color);
    this.svg.appendChild(flood);

    gsap.set(this.layer, { visibility: 'visible' });
    gsap.set(paths, { scaleX: 0, transformOrigin: '0% 50%' });
    gsap.set(flood, { opacity: 0 });

    return new Promise((resolve) => {
      const tl = gsap.timeline({ onComplete: () => resolve() });
      tl.to(paths, { scaleX: 1, duration: 0.62, ease: 'power3.inOut', stagger: 0.055 }, 0);
      // the darker strokes get washed over by the base colour
      tl.to(flood, { opacity: 1, duration: 0.28, ease: 'power1.in' }, 0.78);
    });
  }

  /** Remove the cover (the new page has the same colour underneath). */
  uncover() {
    gsap.set(this.layer, { visibility: 'hidden' });
    this.svg.innerHTML = '';
  }
}
