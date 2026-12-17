import { gsap } from 'gsap';

/**
 * Logo + nav button entrance.
 * Nav button (reference "introNavButton", timeScale 1.2): the white disc drops
 * from above the viewport stretched (scaleX .7 / scaleY 1.2), lands with a
 * squash (1.05 / .95), recovers, then the burger lines draw in (CSS keyframes
 * with back-out cubic-beziers) and the page-nav labels slide down (stagger .15).
 */
export function introHead() {
  const shape = document.querySelector<HTMLElement>('.nav-toggle .shape')!;
  const lines = document.querySelector<HTMLElement>('.nav-toggle .lines.open')!;
  const navLinks = document.querySelectorAll('.nav-page .page > a');
  const letters = document.querySelectorAll('.site-title .logo-letter, .site-title .logo-dot');

  // restart the CSS line-draw keyframes
  lines.style.display = 'none';
  const tl = gsap.timeline();
  tl.timeScale(1.2);
  gsap.set(shape, { y: -(shape.getBoundingClientRect().top + 86), scaleX: 0.7, scaleY: 1.2, transition: 'none' });
  gsap.set(navLinks, { y: -18 });
  tl.to(shape, { y: 3, duration: 1, ease: 'power2.inOut' }, 0);
  tl.to(shape, { scaleX: 1.05, scaleY: 0.95, duration: 0.4, ease: 'power2.inOut' }, 0.55);
  tl.to(shape, { scaleX: 1, scaleY: 1, y: 0, duration: 0.3, ease: 'power2.out' }, 0.9);
  tl.add(() => {
    lines.style.display = '';
  }, 0.6);
  tl.to(navLinks, { y: 0, duration: 0.5, ease: 'power3.out', stagger: 0.15 }, 0.8);
  tl.add(() => {
    gsap.set(shape, { clearProps: 'all' });
  });

  // logo: letters hop in
  gsap.fromTo(letters, { y: 18, autoAlpha: 0 }, { y: 0, autoAlpha: 1, duration: 0.5, ease: 'back.out(2.5)', stagger: 0.06 });
  return tl;
}

/** Logo hover: a quick wave through the letters (reference plays logo segment 50→90) */
export function bindLogoHover() {
  const title = document.querySelector('.site-title')!;
  const letters = title.querySelectorAll('.logo-letter');
  let playing = false;
  title.addEventListener('mouseenter', () => {
    if (playing || !window.matchMedia('(min-width: 992px)').matches) return;
    playing = true;
    gsap.timeline({ onComplete: () => (playing = false) }).to(letters, {
      keyframes: [
        { y: -7, duration: 0.18, ease: 'power2.out' },
        { y: 0, duration: 0.32, ease: 'bounce.out' },
      ],
      stagger: 0.05,
    });
  });
}
