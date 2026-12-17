import { gsap } from 'gsap';
import { SplitText } from 'gsap/SplitText';
import { works } from '../content';
import { siteShot } from '../art/scenes';
import { contactMarkup, introMarkup, scrollCue } from '../ui/markup';
import { SectionController, contactSection, introSection, isStacked, type SectionHandler } from '../ui/sections';
import type { PageDef } from './types';

function worksMarkup() {
  return `
  <section class="page-section section-works" id="featured" data-title="Featured">
    <div class="works">
      ${works.projects
        .map(
          (p, i) => `
        <article class="work" data-color="${p.color}">
          <div class="work-inner">
            <div class="work-image"><div class="image-container">${siteShot(p.accent, p.bg, p.title, i)}</div></div>
            <div class="work-content">
              <div class="border" style="background:${p.color}"></div>
              <div class="inner">
                <h3 class="work-title">${p.title}</h3>
                <p class="work-category">${p.category}</p>
                <div class="work-description"><p>${p.text}</p></div>
                <a class="btn-pill work-link" href="#" style="--fill:#000" onclick="return false"><span class="fill"></span><span class="txt">Visit</span></a>
                <ul class="work-credits">${p.credits.map(([k, v]) => `<li><span class="k">${k}</span><span class="v">${v}</span></li>`).join('')}</ul>
              </div>
            </div>
          </div>
        </article>`,
        )
        .join('')}
    </div>
    <div class="works-counter"><span class="count">01</span> / ${String(works.projects.length).padStart(2, '0')}</div>
    ${scrollCue()}
  </section>`;
}

function worksSection(section: HTMLElement): SectionHandler & { onChange?: () => void } {
  const items = [...section.querySelectorAll<HTMLElement>('.work')];
  const counter = section.querySelector('.works-counter .count')!;
  let current = -1;
  let wait = false;

  const contentEls = (w: HTMLElement, split: SplitText) => [
    w.querySelector('.work-title'),
    w.querySelector('.work-category'),
    ...split.lines,
    w.querySelector('.work-link'),
    ...w.querySelectorAll('.work-credits li'),
  ];

  const toggleColor = (c: string) =>
    gsap.to(document.documentElement, { '--toggle-line': c, duration: 1 } as gsap.TweenVars);

  /** First display: image grows from the bottom, then card content, then the offset border slides out */
  function showFirst(index: number, delay: number) {
    const w = items[index];
    const color = w.dataset.color!;
    const img = w.querySelector('.image-container');
    const border = w.querySelector<HTMLElement>('.border')!;
    const split = new SplitText(w.querySelectorAll('.work-description p'), { type: 'lines', linesClass: 'line' });
    const els = contentEls(w, split);
    items.forEach((x) => x.classList.toggle('is-active', x === w));
    current = index;
    counter.textContent = String(index + 1).padStart(2, '0');
    const tl = gsap.timeline({ onComplete: () => split.revert() });
    gsap.set(els, { autoAlpha: 0, y: 30 });
    gsap.set(border, { autoAlpha: 0, top: 0, left: 0 });
    tl.fromTo(w, { autoAlpha: 0 }, { autoAlpha: 1, duration: 1 }, delay);
    tl.to(section, { backgroundColor: color, duration: 1 }, delay);
    toggleColor(color);
    tl.fromTo(img, { scaleY: 0 }, { scaleY: 1, duration: 0.8, ease: 'power3.inOut' }, delay);
    tl.to(els, { autoAlpha: 1, y: 0, duration: 0.5, ease: 'power3.out', stagger: 0.05 }, delay + 1.1);
    tl.set(border, { autoAlpha: 1 }, delay + 1.5);
    tl.to(border, { top: 20, left: -20, duration: 0.3, ease: 'power2.out' }, delay + 1.5);
    tl.set(border, { clearProps: 'top,left' });
    return tl;
  }

  /** Switch: content leaves in the direction of travel, colours cross-fade, image wipes */
  function switchWork(index: number) {
    if (wait || index === current || index < 0 || index >= items.length) return false;
    wait = true;
    const from = items[current];
    const to = items[index];
    const down = index > current;
    const color = to.dataset.color!;
    const sOut = new SplitText(from.querySelectorAll('.work-description p'), { type: 'lines', linesClass: 'line' });
    const sIn = new SplitText(to.querySelectorAll('.work-description p'), { type: 'lines', linesClass: 'line' });
    let outEls = contentEls(from, sOut);
    let inEls = contentEls(to, sIn);
    if (!down) {
      outEls = outEls.reverse();
      inEls = inEls.reverse();
    }
    const tl = gsap.timeline({
      onComplete: () => {
        sOut.revert();
        sIn.revert();
        wait = false;
      },
    });
    tl.to(outEls, { autoAlpha: 0, y: down ? -30 : 30, duration: 0.3, ease: 'power3.in', stagger: 0.05 }, 0);
    tl.fromTo(from.querySelector('.image-container'), { clipPath: 'inset(0% 0 0% 0)' }, { clipPath: down ? 'inset(0 0 100% 0)' : 'inset(100% 0 0 0)', duration: 0.7, ease: 'power3.inOut' }, 0);
    tl.to(from.querySelector('.border'), { backgroundColor: color, duration: 1 }, 0);
    tl.to(section, { backgroundColor: color, duration: 1 }, 0);
    toggleColor(color);
    tl.add(() => {
      from.classList.remove('is-active');
      gsap.set([...outEls, from.querySelector('.image-container'), from.querySelector('.border')], { clearProps: 'all' });
      to.classList.add('is-active');
      counter.textContent = String(index + 1).padStart(2, '0');
      current = index;
    }, 0.8);
    tl.set(inEls, { autoAlpha: 0, y: down ? 30 : -30 }, 0);
    tl.fromTo(
      to.querySelector('.image-container'),
      { clipPath: down ? 'inset(100% 0 0 0)' : 'inset(0 0 100% 0)' },
      { clipPath: 'inset(0% 0 0% 0)', duration: 0.8, ease: 'power3.inOut', clearProps: 'clipPath' },
      0.8,
    );
    tl.to(inEls, { autoAlpha: 1, y: 0, duration: 0.5, ease: 'power3.out', stagger: 0.05 }, 0.8);
    return true;
  }

  const handler: SectionHandler & { onChange?: () => void } = {
    intro(from) {
      if (isStacked()) {
        items.forEach((w) => {
          w.classList.add('is-active');
          w.style.backgroundColor = w.dataset.color!;
        });
        return;
      }
      const startIndex = from === 'contact' ? items.length - 1 : 0;
      gsap.set(section, { backgroundColor: from === 'intro' ? '#a8d0e6' : items[startIndex].dataset.color! });
      return showFirst(startIndex, from === 'intro' ? 1.1 : 0.7);
    },
    outro(to) {
      gsap.to(document.documentElement, { '--toggle-line': '#83b0c9', duration: 0.6 } as gsap.TweenVars);
      if (to === 'contact') return;
      const w = items[current];
      const tl = gsap.timeline();
      tl.to(w, { autoAlpha: 0, y: 40, duration: 0.5, ease: 'power3.in' });
      tl.to(section, { backgroundColor: '#a8d0e6', duration: 0.5 }, 0);
      tl.add(() => {
        gsap.set(w, { clearProps: 'all' });
        w.classList.remove('is-active');
      });
      return tl;
    },
    next() {
      if (current < items.length - 1) {
        switchWork(current + 1);
        return true;
      }
      return false;
    },
    prev() {
      if (current > 0) {
        switchWork(current - 1);
        return true;
      }
      return false;
    },
    subnav: { count: items.length, go: (i) => switchWork(i), current: () => current },
  };
  return handler;
}

export const worksPage: PageDef = {
  key: 'works',
  title: 'Works — rndm.',
  color: '#a8d0e6',
  toggleLine: '#83b0c9',
  render: () => `
    <div class="page-container layout-works">
      ${introMarkup('intro', works.intro)}
      ${worksMarkup()}
      ${contactMarkup('works')}
    </div>`,
  mount(root, pageNav) {
    const layout = root.querySelector<HTMLElement>('.layout-works')!;
    const ctrl = new SectionController(
      layout,
      {
        intro: introSection(layout.querySelector('#intro')!, 'W'),
        featured: worksSection(layout.querySelector('#featured')!),
        contact: contactSection(layout.querySelector('#contact')!),
      },
      pageNav,
    );
    layout.querySelectorAll('.section-scroll').forEach((b) => b.addEventListener('click', () => ctrl.next()));
    return { open: () => ctrl.start(), destroy: () => ctrl.destroy() };
  },
};
