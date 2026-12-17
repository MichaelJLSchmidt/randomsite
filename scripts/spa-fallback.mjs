// GitHub Pages has no rewrites: copy index.html to every route + 404.html
import { copyFileSync, mkdirSync } from 'node:fs';
const routes = ['vision', 'works', 'maison'];
for (const r of routes) {
  mkdirSync(`dist/${r}`, { recursive: true });
  copyFileSync('dist/index.html', `dist/${r}/index.html`);
}
copyFileSync('dist/index.html', 'dist/404.html');
console.log('SPA fallbacks written for', routes.join(', '));
