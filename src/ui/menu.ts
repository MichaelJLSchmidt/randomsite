import { gsap } from 'gsap';
import { WaveCanvas, menuScene } from '../anim/wave';

/**
 * Full-screen menu. Reference choreography:
 *  0.0s  two coloured columns wipe in from the edges with liquid leading edges
 *        (bodymovin "nav-open-left/right"), page canvases pause
 *  0.6s  contact column: title fade, e-mail y50 Back.out, links stagger .05
 *  0.9s  nav column: title fade, items y50 Back.out stagger .1
 *  1.2s  the wipe hands over to the live wave canvas (mouse-reactive seam)
 * Closing plays the wipe backwards while the columns fade (0.5s).
 */
export class Menu {
  open = false;
  private busy = false;
  private wave: WaveCanvas;
  private wipe: HTMLCanvasElement;
  private ctx: CanvasRenderingContext2D;

  constructor(private root: HTMLElement, private toggle: HTMLButtonElement) {
    this.wave = new WaveCanvas(root.querySelector('canvas.wave')!, menuScene());
    this.wipe = root.querySelector('canvas.menu-wipe')!;
    this.ctx = this.wipe.getContext('2d')!;
    toggle.addEventListener('click', () => this.toggleMenu());
    window.addEventListener('keyup', (e) => e.key === 'Escape' && this.open && this.toggleMenu());
  }

  private drawWipe(p: number, t: number) {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const w = window.innerWidth;
    const h = window.innerHeight;
    if (this.wipe.width !== Math.round(w * dpr)) {
      this.wipe.width = Math.round(w * dpr);
      this.wipe.height = Math.round(h * dpr);
    }
    const c = this.ctx;
    c.setTransform(dpr, 0, 0, dpr, 0, 0);
    c.clearRect(0, 0, w, h);
    const half = w / 2;
    const amp = 70 * Math.sin(Math.PI * Math.min(p, 1));
    const edge = (y: number, phase: number) =>
      Math.sin((y / h) * Math.PI * 2.2 + t * 5 + phase) * amp + Math.sin((y / h) * Math.PI * 5 + t * 3) * amp * 0.35;
    const steps = 24;
    // left column grows from the left edge
    c.fillStyle = '#f99797';
    c.beginPath();
    c.moveTo(0, 0);
    for (let i = 0; i <= steps; i++) {
      const y = (h / steps) * i;
      c.lineTo(Math.min(half + 1, half * p + edge(y, 0)), y);
    }
    c.lineTo(0, h);
    c.fill();
    // right column grows from the right edge (mirrored, flipped vertically like the reference)
    c.fillStyle = '#faabab';
    c.beginPath();
    c.moveTo(w, 0);
    for (let i = 0; i <= steps; i++) {
      const y = (h / steps) * i;
      c.lineTo(Math.max(half - 1, w - half * p - edge(h - y, 1.7)), y);
    }
    c.lineTo(w, h);
    c.fill();
  }

  toggleMenu() {
    if (this.busy) return;
    this.busy = true;
    const cols = this.root.querySelectorAll('.nav-columns .column');
    const waveEl = this.root.querySelector('canvas.wave');
    const state = { p: this.open ? 1 : 0, t: 0 };
    const draw = () => this.drawWipe(state.p, state.t);

    if (!this.open) {
      this.open = true;
      document.body.classList.add('is-menu-open');
      this.toggle.setAttribute('aria-expanded', 'true');
      document.dispatchEvent(new CustomEvent('menu:open'));
      const tl = gsap.timeline({ onComplete: () => (this.busy = false) });
      gsap.set(waveEl, { opacity: 0 });
      gsap.set(cols, { autoAlpha: 1 });
      tl.to(state, { p: 1, t: 1.2, duration: 1.0, ease: 'power3.inOut', onUpdate: draw }, 0);
      const contact = this.root.querySelector('.column-contact')!;
      const nav = this.root.querySelector('.column-nav')!;
      tl.from(contact.querySelector('.column-title'), { autoAlpha: 0, duration: 0.5 }, 0.6);
      tl.from(contact.querySelector('.link-contact'), { autoAlpha: 0, y: 50, duration: 0.5, ease: 'back.out(1.7)' }, 0.7);
      tl.from(contact.querySelectorAll('.links li'), { autoAlpha: 0, y: 20, duration: 0.5, ease: 'back.out(1.7)', stagger: 0.05 }, 0.9);
      tl.from(nav.querySelector('.column-title'), { autoAlpha: 0, duration: 0.5 }, 0.9);
      tl.from(nav.querySelectorAll('.menu li'), { autoAlpha: 0, y: 50, duration: 0.5, ease: 'back.out(1.7)', stagger: 0.1 }, 1.0);
      tl.from(this.root.querySelector('.language-selector'), { autoAlpha: 0, duration: 0.3 }, 0.9);
      tl.add(() => {
        this.wave.play();
        gsap.set(waveEl, { opacity: 1 });
      }, 1.2);
    } else {
      this.open = false;
      this.toggle.setAttribute('aria-expanded', 'false');
      this.wave.stop();
      gsap.set(waveEl, { opacity: 0 });
      draw();
      const tl = gsap.timeline({
        onComplete: () => {
          document.body.classList.remove('is-menu-open');
          gsap.set(cols, { clearProps: 'all' });
          this.ctx.clearRect(0, 0, this.wipe.width, this.wipe.height);
          document.dispatchEvent(new CustomEvent('menu:close'));
          this.busy = false;
        },
      });
      tl.to(cols, { autoAlpha: 0, duration: 0.4 }, 0);
      tl.to(state, { p: 0, t: 2.4, duration: 0.9, ease: 'power3.inOut', onUpdate: draw }, 0);
    }
  }

  /** close instantly (used when navigating) */
  closeNow() {
    if (!this.open) return;
    this.open = false;
    this.wave.stop();
    this.toggle.setAttribute('aria-expanded', 'false');
    document.body.classList.remove('is-menu-open');
    this.ctx.clearRect(0, 0, this.wipe.width, this.wipe.height);
    document.dispatchEvent(new CustomEvent('menu:close'));
  }

  setCurrent(path: string) {
    this.root.querySelectorAll<HTMLAnchorElement>('.menu a').forEach((a) => {
      a.classList.toggle('is-current', new URL(a.href).pathname === path);
    });
  }
}
