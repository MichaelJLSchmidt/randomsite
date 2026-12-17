import { defineConfig } from 'vite';

// GitHub Pages serves the project at /<repo>/
export default defineConfig({
  base: process.env.BASE_PATH ?? '/randomsite/',
});
