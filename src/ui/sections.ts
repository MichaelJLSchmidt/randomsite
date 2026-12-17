import { gsap } from 'gsap';
import { SplitText } from 'gsap/SplitText';
import { createLetter, type LetterKey } from '../anim/letterReveal';
import { WaveCanvas, contactScene } from '../anim/wave';

gsap.registerPlugin(SplitText);

export const isStacked = () => window.matchMedia('(max-width: 980px)').matches;

export interface SectionHandler {
  /** play the entrance. `from` is the id of the section we came from (null on page open) */
  intro(from: string | null): gsap.core.Timeline | void;
  /** play the exit before `to` takes over */
  outro?(to: string): gsap.core.Timeline | void;
  /** inner navigation (steps / works). Return true if consumed. */
  next?(): boolean;
  prev?(): boolean;
  destroy?(): void;
  /** number of sub-items shown as subnav bars in the page nav */
  subnav?: { count: number; go(i: number): void; current(): number };
}

/**
 * Viewport-locked section switcher — the reference never scrolls natively on
 * desktop: mousewheel / arrow keys / swipe move between full-screen sections,
 * each with its own intro/outro choreography, while a lock prevents overlaps.
 */
export class SectionController {
  sections: HTMLElement[];
  active = 0;
  busy = true;
  private wheelLock = 0;
  private touchY: number | null = null;
  private io?: IntersectionObserver;

  constructor(
    root: HTMLElement,
    private handlers: Record<string, SectionHandler>,
    private nav: HTMLElement | null,
  ) {
    this.sections = [...root.querySelectorAll<HTMLElement>('.page-section')];
    this.onWheel = this.onWheel.bind(this);
    this.onKey = this.onKey.bind(this);
    this.onTouchStart = this.onTouchStart.bind(this);
    this.onTouchEnd = this.onTouchEnd.bind(this);
    this.renderNav();
  }

  /** first section intro, called by the page after the transition */
  start(delay = 0) {
    if (isStacked()) {
      this.sections.forEach((s) => s.classList.add('is-active'));
      this.io = new IntersectionObserver(
        (entries) => {
          for (const e of entries) {
            if (!e.isIntersecting) continue;
            this.io!.unobserve(e.target);
            this.handlers[e.target.id]?.intro(null);
          }
        },
        { threshold: 0.25 },
      );
      this.sections.forEach((s) => this.io!.observe(s));
      this.busy = false;
      return;
    }
    this.sections[0].classList.add('is-active');
    window.addEventListener('wheel', this.onWheel, { passive: true });
    window.addEventListener('keyup', this.onKey);
    window.addEventListener('touchstart', this.onTouchStart, { passive: true });
    window.addEventListener('touchend', this.onTouchEnd, { passive: true });
    const tl = this.handlers[this.sections[0].id]?.intro(null);
    this.lockFor(tl, delay);
    this.syncNav();
  }

  destroy() {
    window.removeEventListener('wheel', this.onWheel);
    window.removeEventListener('keyup', this.onKey);
    window.removeEventListener('touchstart', this.onTouchStart);
    window.removeEventListener('touchend', this.onTouchEnd);
    this.io?.disconnect();
    Object.values(this.handlers).forEach((h) => h.destroy?.());
  }

  private lockFor(tl: gsap.core.Timeline | void, extra = 0) {
    this.busy = true;
    const d = (tl ? tl.duration() : 0.6) + extra;
    gsap.delayedCall(Math.min(d, 2.4), () => (this.busy = false));
  }

  goTo(index: number) {
    if (this.busy || index === this.active || index < 0 || index >= this.sections.length) return;
    const from = this.sections[this.active];
    const to = this.sections[index];
    const outTl = this.handlers[from.id]?.outro?.(to.id);
    from.classList.add('is-leaving');
    from.classList.remove('is-active');
    to.classList.add('is-active');
    const inTl = this.handlers[to.id]?.intro(from.id);
    const outDur = outTl ? outTl.duration() : 0.5;
    gsap.delayedCall(Math.max(outDur, 0.5), () => from.classList.remove('is-leaving'));
    this.active = index;
    this.lockFor(inTl);
    this.syncNav();
  }

  next() {
    if (this.busy) return;
    const h = this.handlers[this.sections[this.active].id];
    if (h?.next?.()) return this.syncNav();
    this.goTo(this.active + 1);
  }

  prev() {
    if (this.busy) return;
    const h = this.handlers[this.sections[this.active].id];
    if (h?.prev?.()) return this.syncNav();
    this.goTo(this.active - 1);
  }

  private onWheel(e: WheelEvent) {
    if (document.body.classList.contains('is-menu-open')) return;
    const now = performance.now();
    if (Math.abs(e.deltaY) < 4 || now - this.wheelLock < 900) return;
    this.wheelLock = now;
    e.deltaY > 0 ? this.next() : this.prev();
  }

  private onKey(e: KeyboardEvent) {
    if (document.body.classList.contains('is-menu-open')) return;
    if (e.key === 'ArrowDown' || e.key === 'PageDown') this.next();
    if (e.key === 'ArrowUp' || e.key === 'PageUp') this.prev();
  }

  private onTouchStart(e: TouchEvent) {
    this.touchY = e.touches[0].clientY;
  }

  private onTouchEnd(e: TouchEvent) {
    if (this.touchY === null) return;
    const dy = this.touchY - e.changedTouches[0].clientY;
    this.touchY = null;
    if (Math.abs(dy) < 50) return;
    dy > 0 ? this.next() : this.prev();
  }

  /* ---- right-hand page nav -------------------------------------------- */
  private renderNav() {
    if (!this.nav) return;
    const ul = document.createElement('ul');
    ul.className = 'pages';
    this.sections.forEach((s, i) => {
      const li = document.createElement('li');
      li.className = 'page';
      const a = document.createElement('a');
      a.href = `#${s.id}`;
      a.textContent = s.dataset.title ?? s.id;
      a.addEventListener('click', (e) => {
        e.preventDefault();
        this.goTo(i);
      });
      li.appendChild(a);
      const sub = this.handlers[s.id]?.subnav;
      if (sub) {
        const subnav = document.createElement('div');
        subnav.className = 'subnav';
        for (let k = 0; k < sub.count; k++) {
          const item = document.createElement('span');
          item.className = 'item';
          item.addEventListener('click', () => {
            if (this.busy) return;
            sub.go(k);
            this.syncNav();
          });
          subnav.appendChild(item);
        }
        li.appendChild(subnav);
      }
      ul.appendChild(li);
    });
    this.nav.innerHTML = '';
    this.nav.appendChild(ul);
  }

  syncNav() {
    if (!this.nav) return;
    const pages = this.nav.querySelectorAll<HTMLElement>('.page');
    pages.forEach((p, i) => {
      const was = p.classList.contains('is-active');
      const now = i === this.active;
      p.classList.toggle('is-active', now);
      const subnav = p.querySelector<HTMLElement>('.subnav');
      if (!subnav) return;
      const items = subnav.querySelectorAll('.item');
      const sub = this.handlers[this.sections[i].id]?.subnav;
      items.forEach((it, k) => it.classList.toggle('is-active', sub?.current() === k));
      // expand/collapse with staggered scaleX bars (reference checkPageSectionsNav)
      if (now && !was) gsap.fromTo(items, { scaleX: 0 }, { scaleX: 1, duration: 0.3, ease: 'power3.out', stagger: 0.05, delay: 0.1 });
    });
  }
}

/* ---------------------------------------------------------------------------
   Reusable section behaviours
   ------------------------------------------------------------------------ */

/**
 * Intro section: big background letter + split-line headline.
 * Timings mirror the reference: background at `delay`, lines at +0.65s
 * (y 50 → 0, Back.easeOut, 0.1 stagger), scroll cue at +1.7s.
 */
export function introSection(section: HTMLElement, letter: LetterKey): SectionHandler {
  const bg = section.querySelector<HTMLElement>('.section-background')!;
  const { svg, timeline } = createLetter(letter);
  bg.appendChild(svg);
  const scroll = section.querySelector('.section-scroll');
  let split: SplitText | null = null;

  return {
    intro(from) {
      split?.revert();
      split = new SplitText(section.querySelectorAll('.section-inner p'), { type: 'lines', linesClass: 'line' });
      const lines = [section.querySelector('.section-title'), ...split.lines];
      const delay = from === null ? 0 : from.includes('contact') ? 0.7 : 0.5;
      const tl = gsap.timeline();
      gsap.set(bg, { autoAlpha: 1, scale: 1 });
      gsap.set(lines, { autoAlpha: 0, y: 50 });
      gsap.set(scroll, { autoAlpha: 0, y: 20 });
      tl.add(() => {
        timeline.progress(0).play();
      }, delay);
      tl.to(lines, { autoAlpha: 1, y: 0, duration: 0.5, ease: 'back.out(1.7)', stagger: 0.1 }, delay + 0.65);
      tl.to(scroll, { autoAlpha: 1, y: 0, duration: 0.5, ease: 'power3.out' }, delay + 1.7);
      tl.add(() => split?.revert());
      return tl;
    },
    outro(to) {
      if (to.includes('contact')) return;
      split?.revert();
      split = new SplitText(section.querySelectorAll('.section-inner p'), { type: 'lines', linesClass: 'line' });
      const lines = [section.querySelector('.section-title'), ...split.lines];
      const tl = gsap.timeline({ onComplete: () => split?.revert() });
      tl.to(lines, { autoAlpha: 0, y: -50, duration: 0.5, ease: 'back.in(1.7)', stagger: 0.1 }, 0);
      tl.to(bg, { autoAlpha: 0, scale: 0.8, duration: 0.5, ease: 'power3.in' }, 0);
      tl.to(scroll, { autoAlpha: 0, duration: 0.5 }, 0);
      return tl;
    },
  };
}

/** Contact: living teal block with seams + staggered content */
export function contactSection(section: HTMLElement): SectionHandler {
  const canvas = section.querySelector<HTMLCanvasElement>('canvas.wave');
  const wave = canvas ? new WaveCanvas(canvas, contactScene()) : null;
  return {
    intro() {
      if (!isStacked()) wave?.play();
      const tl = gsap.timeline();
      tl.fromTo(section, { clipPath: 'inset(100% 0 0 0)' }, { clipPath: 'inset(0% 0 0 0)', duration: 0.7, ease: 'power3.inOut' }, 0);
      tl.from(section.querySelector('.block-title'), { autoAlpha: 0, duration: 0.5 }, 0.5);
      tl.from(section.querySelector('.link-contact'), { autoAlpha: 0, y: 50, duration: 0.5, ease: 'back.out(1.7)' }, 0.6);
      tl.from(section.querySelectorAll('.links li'), { autoAlpha: 0, y: 20, duration: 0.5, ease: 'back.out(1.7)', stagger: 0.05 }, 0.8);
      tl.from(section.querySelectorAll('.nav-site li'), { autoAlpha: 0, y: 30, duration: 0.5, ease: 'back.out(1.7)', stagger: 0.1 }, 0.9);
      tl.set(section, { clearProps: 'clipPath' });
      return tl;
    },
    outro() {
      const tl = gsap.timeline({ onComplete: () => wave?.stop() });
      tl.to(section, { clipPath: 'inset(100% 0 0 0)', duration: 0.6, ease: 'power3.inOut' });
      tl.set(section, { clearProps: 'clipPath' });
      return tl;
    },
    destroy() {
      wave?.stop();
    },
  };
}
