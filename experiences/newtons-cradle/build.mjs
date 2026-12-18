import { build } from 'vite';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('.', import.meta.url));
const outDir = fileURLToPath(new URL('../../public/experiences/newtons-cradle', import.meta.url));
await build({
  configFile: false,
  root,
  base: './',
  publicDir: false,
  build: { outDir, emptyOutDir: false, assetsDir: 'assets' },
});
