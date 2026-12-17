import { routes, type RouteKey } from '../content';

const BASE = import.meta.env.BASE_URL; // e.g. "/randomsite/"

export const href = (path: string) => `${BASE}${path}`;

export function keyFromLocation(): RouteKey {
  let p = window.location.pathname;
  if (p.startsWith(BASE)) p = p.slice(BASE.length);
  p = p.replace(/^\/+/, '');
  if (p && !p.endsWith('/')) p += '/';
  return routes.find((r) => r.path === p)?.key ?? 'home';
}

export function pathFor(key: RouteKey) {
  return href(routes.find((r) => r.key === key)!.path);
}

/**
 * History-API navigation (the reference used jQuery $.get + pushState with
 * page-specific init / opening / kill controllers — same lifecycle here).
 */
export function interceptLinks(onNavigate: (key: RouteKey) => void) {
  document.addEventListener('click', (e) => {
    const a = (e.target as Element).closest('a');
    if (!a || a.target === '_blank' || e.metaKey || e.ctrlKey || e.shiftKey) return;
    const url = new URL(a.href, window.location.href);
    if (url.origin !== window.location.origin || !url.pathname.startsWith(BASE) || url.hash) return;
    e.preventDefault();
    if (url.pathname === window.location.pathname) return;
    history.pushState(null, '', url.pathname);
    onNavigate(keyFromLocation());
  });
  window.addEventListener('popstate', () => onNavigate(keyFromLocation()));
}
