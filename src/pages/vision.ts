import { gsap } from 'gsap';
import { SplitText } from 'gsap/SplitText';
import { vision } from '../content';
import { stepArt } from '../art/scenes';
import { contactMarkup, introMarkup, scrollCue } from '../ui/markup';
import { SectionController, contactSection, introSection, isStacked, type SectionHandler } from '../ui/sections';
import { playIllustration, killIllustration } from '../ui/illustrations';
import type { PageDef } from './types';

const SLICES = vision.steps.length; // 8
const DOTS = 9; // per slice, every 5°

function dotsMarkup() {
  let s = '';
  for (let k = 0; k < SLICES; k++) {
    for (let j = 0; j < DOTS; j++) {
      // slice k starts just after -135° (+5°/dot); its 9th dot is the big one
      const deg = -135 + (k * DOTS + j + 1) * 5;
      const r = (deg * Math.PI) / 180;
      const big = j === DOTS - 1;
      s += `<span class="dot ${big ? 'big-dot' : 'small-dot'}" data-slice="${k}" data-i="${k * DOTS + j}" style="left:${(50 + 50 * Math.cos(r)).toFixed(3)}%;top:${(50 + 50 * Math.sin(r)).toFixed(3)}%"${big ? ` role="button" tabindex="0" aria-label="Step ${k + 1}"` : ''}></span>`;
    }
  }
  return s;
}

function processMarkup() {
  return `
  <section class="page-section section-process" id="process" data-title="Process">
    <div class="section-inner">
      <div class="process-container">
        <div class="steps-pagination">
          <span class="label">Process</span>
          <span class="page"><span class="rule"></span><span class="text">01</span></span>
        </div>
        <div class="steps-navigation">${dotsMarkup()}</div>
        <div class="steps">
          ${vision.steps
            .map(
              (s) => `
            <article class="step" data-id="${s.id}">
              <h3 class="step-title">${s.title}</h3>
              <div class="step-illustration">${stepArt(s.id)}</div>
              <div class="step-content"><p>${s.text}</p></div>
            </article>`,
            )
            .join('')}
        </div>
      </div>
    </div>
    ${scrollCue()}
  </section>`;
}

function processSection(section: HTMLElement): SectionHandler & { onChange?: () => void } {
  const steps = [...section.querySelectorAll<HTMLElement>('.step')];
  const dots = [...section.querySelectorAll<HTMLElement>('.dot')];
  const bigDots = dots.filter((d) => d.classList.contains('big-dot'));
  const smallDots = dots.filter((d) => !d.classList.contains('big-dot'));
  const nav = section.querySelector<HTMLElement>('.steps-navigation')!;
  const pagination = section.querySelector<HTMLElement>('.steps-pagination')!;
  const pageText = pagination.querySelector<HTMLElement>('.page .text')!;
  let current = -1;
  let animatedNav = false;
  let wait = false;

  const lastDotOf = (i: number) => (i + 1) * DOTS - 1;

  function paintDots(index: number, animate: boolean, from: number) {
    const target = lastDotOf(index);
    const prev = from < 0 ? -1 : lastDotOf(from);
    dots.forEach((d) => d.classList.remove('is-current'));
    bigDots[index].classList.add('is-current');
    if (!animate || prev === target) {
      dots.forEach((d, i) => d.classList.toggle('is-on', i <= target));
      return;
    }
    // dots run along the circle like a progress bar (reference: 1.1s spread)
    const forward = target > prev;
    const range = forward ? dots.slice(prev + 1, target + 1) : dots.slice(target + 1, prev + 1).reverse();
    const gap = 1.1 / Math.max(range.length, 1);
    range.forEach((d, i) => {
      gsap.delayedCall(i * gap, () => d.classList.toggle('is-on', forward));
      gsap.fromTo(d, { scale: d.classList.contains('big-dot') ? 0.85 : 1 }, { scale: d.classList.contains('big-dot') ? (d === bigDots[index] ? 0.75 : 0.5) : 0.5, duration: 0.4, ease: 'power1.inOut', delay: i * gap, clearProps: 'transform' });
    });
  }

  function switchStep(index: number) {
    if (wait || index === current || index < 0 || index >= steps.length) return false;
    wait = true;
    const prev = current;
    const step = steps[index];
    const old = prev >= 0 ? steps[prev] : null;
    const split = new SplitText(step.querySelectorAll('.step-content p'), { type: 'lines', linesClass: 'line' });
    const title = step.querySelector('.step-title');
    const tl = gsap.timeline({
      onComplete: () => {
        split.revert();
        wait = false;
      },
    });
    const startIntro = old ? 0.6 : 0;
    if (old) {
      tl.to(old, { autoAlpha: 0, duration: 0.5 }, 0);
      tl.add(() => {
        old.classList.remove('is-active');
        gsap.set(old, { clearProps: 'all' });
        killIllustration(old);
      }, 0.5);
    }
    tl.add(() => step.classList.add('is-active'), startIntro);
    tl.fromTo(title, { autoAlpha: 0, x: -50 }, { autoAlpha: 1, x: 0, duration: 0.8, ease: 'power3.out' }, startIntro);
    tl.fromTo(split.lines, { autoAlpha: 0, y: 30 }, { autoAlpha: 1, y: 0, duration: 0.5, ease: 'power3.out', stagger: 0.05 }, startIntro + 0.2);
    tl.add(() => {
      playIllustration(step.querySelector('.step-illustration'));
    }, startIntro + 0.2);
    // pager: old number drops out, new one drops in
    if (old) {
      tl.to(pageText, { autoAlpha: 0, y: 10, duration: 0.5, ease: 'power3.in' }, 0.2);
      tl.add(() => (pageText.textContent = String(index + 1).padStart(2, '0')), 0.7);
      tl.fromTo(pageText, { autoAlpha: 0, y: -10 }, { autoAlpha: 1, y: 0, duration: 0.5, ease: 'power3.out' }, 0.7);
    } else {
      pageText.textContent = String(index + 1).padStart(2, '0');
    }
    paintDots(index, !!old, prev);
    current = index;
    return true;
  }

  bigDots.forEach((d, i) => {
    const go = () => {
      switchStep(i);
      handler.onChange?.();
    };
    d.addEventListener('click', go);
    d.addEventListener('keydown', (e) => e.key === 'Enter' && go());
  });

  const handler: SectionHandler & { onChange?: () => void } = {
    intro(from) {
      const fromIntro = from === null || from === 'intro';
      const target = isStacked() || fromIntro ? 0 : steps.length - 1;
      steps.forEach((s) => s.classList.remove('is-active'));
      current = -1;
      const delay = from === null ? 0 : from === 'contact' ? 0.7 : 0.6;
      const tl = gsap.timeline();
      gsap.set([nav, pagination], { autoAlpha: 0 });
      tl.to(nav, { autoAlpha: 1, duration: 0.3 }, delay);
      if (!animatedNav) {
        animatedNav = true;
        // big dots converge from the centre, small dots rain in from random spots
        tl.from(bigDots.filter((_, i) => i % 2 === 0), { left: '50%', top: '50%', duration: 1, ease: 'power3.inOut' }, delay);
        tl.from(bigDots.filter((_, i) => i % 2 === 1), { left: '50%', top: '50%', duration: 1, ease: 'power3.inOut' }, delay + 0.2);
        tl.from(
          smallDots,
          {
            autoAlpha: 0,
            left: () => `${Math.random() * 300 - 100}%`,
            top: () => `${Math.random() * 300 - 100}%`,
            duration: 1.5,
            ease: 'expo.out',
            stagger: 0.005,
          },
          delay + 0.5,
        );
        tl.to(pagination, { autoAlpha: 1, duration: 0.5 }, delay + 1.7);
        tl.add(() => switchStep(target), delay + 1);
      } else {
        tl.to(pagination, { autoAlpha: 1, duration: 0.5 }, delay);
        tl.add(() => switchStep(target), delay + 0.3);
      }
      return tl;
    },
    outro(to) {
      const tl = gsap.timeline();
      tl.to(section, { autoAlpha: 0, duration: to === 'contact' ? 0.01 : 0.5 }, to === 'contact' ? 0.7 : 0);
      tl.add(() => {
        steps.forEach((s) => {
          s.classList.remove('is-active');
          killIllustration(s);
        });
        gsap.set(section, { clearProps: 'opacity,visibility' });
      });
      return tl;
    },
    next() {
      if (current < steps.length - 1) {
        if (!wait) switchStep(current + 1);
        return true;
      }
      return false;
    },
    prev() {
      if (current > 0) {
        if (!wait) switchStep(current - 1);
        return true;
      }
      return false;
    },
    subnav: { count: steps.length, go: (i) => switchStep(i), current: () => current },
  };
  return handler;
}

export const visionPage: PageDef = {
  key: 'vision',
  title: 'Vision — rndm.',
  color: '#f76c6c',
  toggleLine: '#de6161',
  render: () => `
    <div class="page-container layout-vision">
      ${introMarkup('intro', vision.intro)}
      ${processMarkup()}
      ${contactMarkup('vision')}
    </div>`,
  mount(root, pageNav) {
    const layout = root.querySelector<HTMLElement>('.layout-vision')!;
    const process = processSection(layout.querySelector('#process')!);
    const ctrl = new SectionController(
      layout,
      {
        intro: introSection(layout.querySelector('#intro')!, 'V'),
        process,
        contact: contactSection(layout.querySelector('#contact')!),
      },
      pageNav,
    );
    process.onChange = () => ctrl.syncNav();
    layout.querySelectorAll('.section-scroll').forEach((b) => b.addEventListener('click', () => ctrl.next()));
    return { open: () => ctrl.start(), destroy: () => ctrl.destroy() };
  },
};
