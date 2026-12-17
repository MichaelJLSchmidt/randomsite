/**
 * Fluid colour seams drawn on <canvas>.
 *
 * Reference behaviour ("FLUID WAVE" in the original script): the edges between
 * colour blocks are chains of spring points. A point only gets kicked when the
 * cursor *leaves* a colour block across it (moving right and already right of
 * the point, or vice-versa). The kick velocity is the mouse speed / 8, the
 * spring pulls back with viscosity 20 and velocity is damped by 15% per frame.
 * Rendering joins the points with quadratic curves through their midpoints.
 */
import { mouse } from '../lib/pointer';

const VISCOSITY = 20;
const MOUSE_DIST = 80;
const DAMPING = 0.15;
const FPS = 60;

type Axis = 'v' | 'h';

class SpringPoint {
  x: number;
  y: number;
  vx = 0;
  vy = 0;
  cx = 0;
  cy = 0;
  constructor(public ix: number, public iy: number, public axis: Axis, public fixed: boolean, private gap: () => number) {
    this.x = ix;
    this.y = iy;
  }

  move(offsetX: number, offsetY: number) {
    if (this.fixed) return;
    const mx = mouse.x - offsetX;
    const my = mouse.y - offsetY;
    this.vx += (this.ix - this.x) / VISCOSITY;
    this.vy += (this.iy - this.y) / VISCOSITY;
    const dx = this.ix - mx;
    const dy = this.iy - my;
    const gap = this.gap();

    if (this.axis === 'v') {
      const leaving = (mouse.dirX > 0 && mx > this.x) || (mouse.dirX < 0 && mx < this.x);
      if (leaving && Math.abs(dx) < MOUSE_DIST && Math.abs(dy) < gap) this.vx = mouse.speedX / 8;
      this.vx *= 1 - DAMPING;
      this.x += this.vx;
      this.y = this.iy;
    } else {
      const leaving = (mouse.dirY > 0 && my > this.y) || (mouse.dirY < 0 && my < this.y);
      if (leaving && Math.abs(dy) < MOUSE_DIST && Math.abs(dx) < gap) this.vy = mouse.speedY / 10;
      this.vy *= 1 - DAMPING;
      this.x = this.ix;
      this.y += this.vy;
    }
  }
}

export interface SeamScene {
  /** background colour */
  base: string;
  /** called once per frame to paint; receives helpers */
  draw(ctx: CanvasRenderingContext2D, w: number, h: number, seams: Seams): void;
  /** build the seams for a given canvas size */
  build(w: number, h: number): Seams;
}

export type Seams = Record<string, SpringPoint[]>;

export function verticalSeam(x: number, h: number, count: number): SpringPoint[] {
  const gap = h / (count - 1);
  return Array.from({ length: count }, (_, i) => new SpringPoint(x, i * gap, 'v', false, () => gap));
}

export function horizontalSeam(x0: number, x1: number, y: number, count: number): SpringPoint[] {
  const gap = (x1 - x0) / (count - 1);
  return Array.from({ length: count }, (_, i) => new SpringPoint(x0 + i * gap, y, 'h', i === 0 || i === count - 1, () => gap));
}

/** Trace a chain of points with midpoint quadratic smoothing (continues the current path). */
export function traceChain(ctx: CanvasRenderingContext2D, chain: SpringPoint[], from = 0, to = chain.length - 1) {
  const step = from <= to ? 1 : -1;
  for (let i = from; i !== to + step; i += step) {
    const p = chain[i];
    const n = chain[i + step];
    if (n) {
      p.cx = (p.x + n.x) / 2;
      p.cy = (p.y + n.y) / 2;
    } else {
      p.cx = p.x;
      p.cy = p.y;
    }
    ctx.quadraticCurveTo(p.x, p.y, p.cx, p.cy);
  }
}

export class WaveCanvas {
  private ctx: CanvasRenderingContext2D;
  private seams: Seams = {};
  private raf = 0;
  private then = 0;
  private playing = false;
  private w = 0;
  private h = 0;
  private dpr = Math.min(window.devicePixelRatio || 1, 2);

  constructor(public canvas: HTMLCanvasElement, private scene: SeamScene) {
    this.ctx = canvas.getContext('2d')!;
    this.resize = this.resize.bind(this);
    this.tick = this.tick.bind(this);
  }

  resize() {
    const r = this.canvas.getBoundingClientRect();
    this.w = r.width;
    this.h = r.height;
    this.canvas.width = Math.round(r.width * this.dpr);
    this.canvas.height = Math.round(r.height * this.dpr);
    this.ctx.setTransform(this.dpr, 0, 0, this.dpr, 0, 0);
    this.seams = this.scene.build(this.w, this.h);
  }

  play() {
    if (this.playing) return;
    this.playing = true;
    this.resize();
    window.addEventListener('resize', this.resize);
    this.then = performance.now();
    this.raf = requestAnimationFrame(this.tick);
  }

  stop() {
    this.playing = false;
    cancelAnimationFrame(this.raf);
    window.removeEventListener('resize', this.resize);
  }

  private tick(now: number) {
    if (!this.playing) return;
    this.raf = requestAnimationFrame(this.tick);
    const interval = 1000 / FPS;
    const delta = now - this.then;
    if (delta < interval - 1) return;
    this.then = now - (delta % interval);

    const r = this.canvas.getBoundingClientRect();
    for (const chain of Object.values(this.seams)) for (const p of chain) p.move(r.left, r.top);

    const { ctx, w, h } = this;
    ctx.clearRect(0, 0, w, h);
    ctx.fillStyle = this.scene.base;
    ctx.fillRect(0, 0, w, h);
    this.scene.draw(ctx, w, h, this.seams);
  }
}

/* ---------------------------------------------------------------------------
   Scenes
   ------------------------------------------------------------------------ */

/** Home: sky left 2/3, coral top-right, navy bottom-right — seams between them */
export const homeScene = (colors = { base: '#a8d0e6', top: '#f76c6c', bottom: '#24305e' }): SeamScene => ({
  base: colors.base,
  build(w, h) {
    const x = w * 0.6667;
    return { v: verticalSeam(x, h, 6), hz: horizontalSeam(x, w, h / 2, 3) };
  },
  draw(ctx, w, h, s) {
    const v = s.v;
    const hz = s.hz;
    const mid = Math.floor((v.length - 1) / 2);
    // top block
    ctx.fillStyle = colors.top;
    ctx.beginPath();
    v[0].y = 0;
    ctx.moveTo(v[0].x, 0);
    traceChain(ctx, v, 0, mid);
    hz[0].x = v[mid].cx;
    hz[0].y = h / 2;
    ctx.lineTo(hz[0].x, hz[0].y);
    traceChain(ctx, hz, 0, hz.length - 1);
    ctx.lineTo(w, h / 2);
    ctx.lineTo(w, 0);
    ctx.closePath();
    ctx.fill();
    // bottom block
    ctx.fillStyle = colors.bottom;
    ctx.beginPath();
    v[v.length - 1].y = h;
    ctx.moveTo(v[v.length - 1].x, h);
    traceChain(ctx, v, v.length - 1, mid + 1);
    ctx.lineTo(hz[0].x, h / 2);
    traceChain(ctx, hz, 0, hz.length - 1);
    ctx.lineTo(w, h / 2);
    ctx.lineTo(w, h);
    ctx.closePath();
    ctx.fill();
  },
});

/** Menu: two pink halves with a living seam in the middle */
export const menuScene = (left = '#f99797', right = '#faabab'): SeamScene => ({
  base: left,
  build(w, h) {
    return { v: verticalSeam(w / 2, h, 5) };
  },
  draw(ctx, w, h, s) {
    const v = s.v;
    ctx.fillStyle = right;
    ctx.beginPath();
    v[0].y = 0;
    ctx.moveTo(v[0].x, 0);
    traceChain(ctx, v);
    ctx.lineTo(v[v.length - 1].x, h);
    ctx.lineTo(w, h);
    ctx.lineTo(w, 0);
    ctx.closePath();
    ctx.fill();
  },
});

/** Contact: teal with a lighter centre third bounded by two seams */
export const contactScene = (base = '#79c4c8', block = '#8ccdd0'): SeamScene => ({
  base,
  build(w, h) {
    return { a: verticalSeam(w / 3, h, 5), b: verticalSeam((w * 2) / 3, h, 5) };
  },
  draw(ctx, _w, h, s) {
    ctx.fillStyle = block;
    ctx.beginPath();
    s.a[0].y = 0;
    ctx.moveTo(s.a[0].x, 0);
    traceChain(ctx, s.a);
    ctx.lineTo(s.b[s.b.length - 1].x, h);
    traceChain(ctx, s.b, s.b.length - 1, 0);
    ctx.lineTo(s.a[0].x, 0);
    ctx.closePath();
    ctx.fill();
  },
});
