import { gsap } from 'gsap';
import { home } from '../content';
import { href } from '../lib/router';
import { WaveCanvas, homeScene } from '../anim/wave';
import { homeWorksArt, homeVisionArt, homeStudioArt } from '../art/scenes';
import { playIllustration, killIllustration } from '../ui/illustrations';
import { isStacked } from '../ui/sections';
import type { PageDef } from './types';

const panel = (cls: string, path: string, d: { title: string; catcher: string }, art: string) => `
  <a class="home-section ${cls}" href="${href(path)}" data-link>
    <div class="inner">
      <div class="home-illustration">${art}</div>
      <div class="section-content">
        <h2 class="home-title">${d.title}</h2>
        <p class="home-catcher">${d.catcher}</p>
      </div>
    </div>
  </a>`;

export const homePage: PageDef = {
  key: 'home',
  title: 'rndm. — creative web studio',
  color: '#a8d0e6',
  toggleLine: '#83b0c9',
  render: () => `
    <div class="page-container layout-home">
      <canvas class="wave" aria-hidden="true"></canvas>
      ${panel('home-works', 'works/', home.works, homeWorksArt())}
      ${panel('home-vision', 'vision/', home.vision, homeVisionArt())}
      ${panel('home-studio', 'studio/', home.studio, homeStudioArt())}
    </div>`,

  mount(root) {
    const layout = root.querySelector<HTMLElement>('.layout-home')!;
    const wave = new WaveCanvas(layout.querySelector('canvas')!, homeScene());
    if (!isStacked()) wave.play();
    const sections = [...layout.querySelectorAll<HTMLElement>('.home-section')];
    gsap.set(layout.querySelectorAll('.home-title, .home-catcher'), { autoAlpha: 0, y: 50 });
    gsap.set(layout.querySelectorAll('.home-illustration'), { autoAlpha: 0 });

    return {
      open() {
        // Reference: works at t, vision/studio +0.4/+0.7, Back.easeOut stagger .1
        const tl = gsap.timeline();
        sections.forEach((s, i) => {
          const at = i === 0 ? 0 : 0.35 + i * 0.15;
          tl.set(s.querySelector('.home-illustration'), { autoAlpha: 1 }, at);
          tl.add(playIllustration(s.querySelector('.home-illustration')), at);
          tl.to(s.querySelectorAll('.home-title, .home-catcher'), { autoAlpha: 1, y: 0, duration: 0.5, ease: 'back.out(1.7)', stagger: 0.1 }, at + 0.5);
        });
      },
      destroy() {
        wave.stop();
        sections.forEach((s) => killIllustration(s));
      },
    };
  },
};
