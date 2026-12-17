import { brand, routes, type RouteKey } from '../content';
import { href } from '../lib/router';

export const socialLinks = () =>
  `<ul class="links">${brand.socials.map((s) => `<li><a href="${s.href}" target="_blank" rel="noopener">${s.label}</a></li>`).join('')}</ul>`;

export const scrollCue = () => `<button class="section-scroll" aria-label="Next section"><span class="wheel"></span></button>`;

export function introMarkup(id: string, intro: { title: string; highlight: string; text: string }) {
  return `
  <section class="page-section section-intro" id="${id}" data-title="${intro.title}">
    <div class="section-background"></div>
    <div class="section-inner">
      <div class="section-content">
        <h2 class="label section-title">${intro.title}</h2>
        <p class="section-highlight">${intro.highlight}</p>
        <p class="section-text">${intro.text}</p>
      </div>
    </div>
    ${scrollCue()}
  </section>`;
}

export function contactMarkup(current: RouteKey) {
  const pages = routes.filter((r) => r.key !== 'home');
  return `
  <section class="page-section section-contact" id="contact" data-title="Contact">
    <canvas class="wave" aria-hidden="true"></canvas>
    <div class="block-contact">
      <div class="block-content">
        <h2 class="label block-title">Say hello</h2>
        <a class="link-contact" href="mailto:${brand.email}">${brand.email}</a>
        ${socialLinks()}
      </div>
    </div>
    <nav class="nav-site" aria-label="Pages"><ul>
      ${pages
        .map((r) => `<li><a href="${href(r.path)}" class="${r.key === current ? 'is-current' : ''}" data-link>${r.label}</a></li>`)
        .join('')}
    </ul></nav>
  </section>`;
}
