import { gsap } from 'gsap';
import { SplitText } from 'gsap/SplitText';
import { maison } from '../content';
import { memberArt } from '../art/scenes';
import { contactMarkup, introMarkup, scrollCue } from '../ui/markup';
import { SectionController, contactSection, introSection, type SectionHandler } from '../ui/sections';
import { playIllustration, killIllustration } from '../ui/illustrations';
import type { PageDef } from './types';

const palette = [
  ['#f76c6c', '#b84f5a'],
  ['#a8d0e6', '#5d86a8'],
];

function teamMarkup() {
  const t = maison.team;
  return `
  <section class="page-section section-team" id="team" data-title="Team">
    <div class="section-inner">
      <div class="team-intro">
        <div class="inner">
          <h2 class="label">${t.title}</h2>
          <p class="team-text">${t.text}</p>
        </div>
      </div>
      <div class="team-container">
        ${t.members
          .map(
            (m, i) => `
          <article class="member">
            <div class="member-illustration">${memberArt(m.initial, palette[i][0], palette[i][1])}</div>
            <div class="member-detail">
              <h3 class="name">${m.name}</h3>
              <div class="rule"></div>
              <p class="job">${m.job}</p>
              <p class="facts"><strong>Loves:</strong> ${m.facts.join(' • ')}</p>
            </div>
          </article>`,
          )
          .join('')}
      </div>
    </div>
    ${scrollCue()}
  </section>`;
}

function teamSection(section: HTMLElement): SectionHandler {
  const members = [...section.querySelectorAll<HTMLElement>('.member')];
  return {
    intro(from) {
      const split = new SplitText(section.querySelectorAll('.team-text'), { type: 'lines', linesClass: 'line' });
      const delay = from === null ? 0 : 0.6;
      const tl = gsap.timeline({ onComplete: () => split.revert() });
      tl.fromTo(section.querySelector('.team-container'), { xPercent: 100 }, { xPercent: 0, duration: 0.9, ease: 'power3.inOut' }, delay);
      tl.fromTo([section.querySelector('.team-intro .label'), ...split.lines], { autoAlpha: 0, y: 50 }, { autoAlpha: 1, y: 0, duration: 0.5, ease: 'back.out(1.7)', stagger: 0.1 }, delay + 0.4);
      members.forEach((m, i) => {
        tl.add(playIllustration(m.querySelector('.member-illustration')), delay + 0.8 + i * 0.2);
        tl.fromTo(m.querySelectorAll('.name, .rule, .job, .facts'), { autoAlpha: 0, y: 20 }, { autoAlpha: 1, y: 0, duration: 0.5, ease: 'power3.out', stagger: 0.06 }, delay + 1 + i * 0.2);
      });
      return tl;
    },
    outro() {
      const tl = gsap.timeline();
      tl.to(section.querySelector('.section-inner'), { autoAlpha: 0, y: -40, duration: 0.5, ease: 'power3.in' });
      tl.add(() => {
        members.forEach((m) => killIllustration(m));
        gsap.set(section.querySelector('.section-inner'), { clearProps: 'all' });
      });
      return tl;
    },
  };
}

export const maisonPage: PageDef = {
  key: 'maison',
  title: 'Maison — rndm.',
  color: '#263366',
  toggleLine: '#222e5c',
  render: () => `
    <div class="page-container layout-studio">
      ${introMarkup('intro', maison.intro)}
      ${teamMarkup()}
      ${contactMarkup('maison')}
    </div>`,
  mount(root, pageNav) {
    const layout = root.querySelector<HTMLElement>('.layout-studio')!;
    const ctrl = new SectionController(
      layout,
      {
        intro: introSection(layout.querySelector('#intro')!, 'M'),
        team: teamSection(layout.querySelector('#team')!),
        contact: contactSection(layout.querySelector('#contact')!),
      },
      pageNav,
    );
    layout.querySelectorAll('.section-scroll').forEach((b) => b.addEventListener('click', () => ctrl.next()));
    return { open: () => ctrl.start(), destroy: () => ctrl.destroy() };
  },
};
