import { gsap } from 'gsap';

/**
 * Intro + loop for an isometric illustration (stands in for the reference's
 * bodymovin "<name>Intro" then "<name>Loop" pair).
 */
export function playIllustration(root: Element | null, delay = 0) {
  if (!root) return gsap.timeline();
  const pops = root.querySelectorAll<SVGGElement>('.pop');
  const tl = gsap.timeline({ delay });
  tl.fromTo(
    pops,
    { autoAlpha: 0, y: 24, scale: 0.85, transformOrigin: '50% 100%' },
    { autoAlpha: 1, y: 0, scale: 1, duration: 0.6, ease: 'back.out(1.7)', stagger: 0.05 },
  );
  tl.add(() => startLoops(root));
  return tl;
}

export function startLoops(root: Element) {
  root.querySelectorAll('.float').forEach((n, i) =>
    gsap.to(n, { y: -8, duration: 1.6 + (i % 3) * 0.2, ease: 'sine.inOut', yoyo: true, repeat: -1 }),
  );
  root.querySelectorAll('.float-slow').forEach((n, i) =>
    gsap.to(n, { y: -5, duration: 2.4 + i * 0.15, ease: 'sine.inOut', yoyo: true, repeat: -1, delay: i * 0.1 }),
  );
  root.querySelectorAll('.bob').forEach((n, i) =>
    gsap.to(n, { y: -10, duration: 0.9, ease: 'sine.inOut', yoyo: true, repeat: -1, delay: i * 0.18 }),
  );
  root.querySelectorAll('.bounce').forEach((n) =>
    gsap.to(n, { keyframes: [{ y: -50, duration: 0.45, ease: 'power2.out' }, { y: 0, duration: 0.45, ease: 'power2.in' }], repeat: -1 }),
  );
  root.querySelectorAll('.blink').forEach((n, i) =>
    gsap.to(n, { opacity: 0.35, duration: 0.5, ease: 'steps(1)', yoyo: true, repeat: -1, delay: i * 0.13 }),
  );
  root.querySelectorAll('.wave-flag').forEach((n) =>
    gsap.to(n, { skewY: 6, duration: 0.7, ease: 'sine.inOut', yoyo: true, repeat: -1, transformOrigin: '0% 50%' }),
  );
}

export function killIllustration(root: Element | null) {
  if (!root) return;
  gsap.killTweensOf(root.querySelectorAll('g'));
}
