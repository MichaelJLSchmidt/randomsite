import './styles/main.css';
import { gsap } from 'gsap';
import { brand, type RouteKey } from './content';
import { href, interceptLinks, keyFromLocation, pathFor } from './lib/router';
import { startPointer } from './lib/pointer';
import { PageTransition } from './anim/transition';
import { Menu } from './ui/menu';
import { introHead, bindLogoHover } from './ui/head';
import { socialLinks } from './ui/markup';
import { homePage } from './pages/home';
import { visionPage } from './pages/vision';
import { worksPage } from './pages/works';
import { studioPage } from './pages/studio';
import type { PageDef, PageInstance } from './pages/types';

const pages: Record<RouteKey, PageDef> = {
  home: homePage,
  vision: visionPage,
  works: worksPage,
  studio: studioPage,
};

const app = document.getElementById('app')!;
app.innerHTML = `
  <div class="loader" aria-hidden="true">
    <div class="logo-mark">${brand.name}.</div>
    <div class="dots"><span></span><span></span><span></span></div>
  </div>

  <header class="site-head">
    <div class="site-title">
      <a href="${href('')}" aria-label="${brand.name} home">
        ${[...brand.name].map((c) => `<span class="logo-letter">${c}</span>`).join('')}<span class="logo-dot"></span>
      </a>
    </div>
    <button class="nav-toggle" aria-label="Menu" aria-expanded="false" aria-controls="nav-main">
      <span class="shape"></span>
      <span class="lines open"><span class="line"></span><span class="line"></span><span class="line"></span></span>
      <span class="lines close"><span class="line"></span><span class="line"></span></span>
    </button>
  </header>

  <nav class="nav-main" id="nav-main" aria-label="Main">
    <canvas class="menu-wipe" aria-hidden="true"></canvas>
    <canvas class="wave" aria-hidden="true"></canvas>
    <div class="nav-columns">
      <div class="column column-contact">
        <div class="column-inner">
          <h2 class="label column-title">Contact</h2>
          <a class="link-contact" href="mailto:${brand.email}">${brand.email}</a>
          ${socialLinks()}
        </div>
      </div>
      <div class="column column-nav">
        <div class="column-inner">
          <h2 class="label column-title">Navigation</h2>
          <ul class="menu">
            <li><a href="${pathFor('vision')}">Vision</a></li>
            <li><a href="${pathFor('works')}">Works</a></li>
            <li><a href="${pathFor('studio')}">Studio</a></li>
          </ul>
        </div>
      </div>
    </div>
    <div class="language-selector"><a class="btn-circle" href="#" onclick="return false" aria-label="Language"><span class="fill"></span><span class="code">FR</span></a></div>
  </nav>

  <nav class="nav-page" aria-label="Sections"></nav>
  <main id="pages"></main>
`;

const pagesRoot = document.getElementById('pages')!;
const pageNav = document.querySelector<HTMLElement>('.nav-page')!;
const loader = document.querySelector<HTMLElement>('.loader')!;
const transition = new PageTransition(document.body);
const menu = new Menu(document.querySelector('.nav-main')!, document.querySelector('.nav-toggle')!);

let current: PageInstance | null = null;
let navigating = false;

function mount(key: RouteKey) {
  const def = pages[key];
  current?.destroy();
  // kill leftover loops of the previous page before its DOM goes away
  const old = pagesRoot.querySelectorAll('*');
  if (old.length) gsap.killTweensOf(old);
  pagesRoot.innerHTML = def.render();
  pageNav.innerHTML = '';
  pageNav.style.display = key === 'home' ? 'none' : '';
  document.title = def.title;
  document.body.style.background = def.color;
  document.documentElement.style.setProperty('--toggle-line', def.toggleLine);
  menu.setCurrent(window.location.pathname);
  current = def.mount(pagesRoot, pageNav);
}

async function go(key: RouteKey, first = false) {
  if (navigating) return;
  navigating = true;
  const def = pages[key];
  if (!first) menu.closeNow();
  await transition.cover(def.color);
  if (first) loader.remove();
  mount(key);
  transition.uncover();
  gsap.delayedCall(first ? 0.6 : 0.8, introHead);
  current!.open();
  gsap.delayedCall(1.2, () => (navigating = false));
}

async function boot() {
  startPointer();
  bindLogoHover();
  interceptLinks((key) => go(key));
  // minimum loader time, like the reference (1.5s) — also waits for fonts
  await Promise.all([document.fonts?.ready, new Promise((r) => setTimeout(r, 1500))]);
  go(keyFromLocation(), true);
}

boot();
