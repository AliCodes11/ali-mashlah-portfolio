import { mkdir, writeFile } from 'node:fs/promises';
import { projects } from '../lib/projects.ts';
import { concepts } from '../lib/concepts.ts';
import { site } from '../lib/site.ts';

const destination = new URL('../dist/client/', import.meta.url);
const routes = ['', ...projects.map(project => `/work/${project.slug}`), ...concepts.map(item => `/concepts/${item.slug}`), '/projects', '/demos/orderflow'];
const sitemap = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${routes.map(path => `  <url><loc>${site.url}${path}</loc></url>`).join('\n')}
</urlset>
`;
await mkdir(destination, { recursive: true });
await Promise.all([
  writeFile(new URL('sitemap.xml',destination), sitemap),
  writeFile(new URL('robots.txt',destination), `User-Agent: *\nAllow: /\nDisallow: /experiences/\nSitemap: ${site.url}/sitemap.xml\n`),
]);

