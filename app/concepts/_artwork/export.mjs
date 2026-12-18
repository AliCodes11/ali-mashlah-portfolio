import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import { editorial } from './editorial.mjs';
import { applications } from './applications.mjs';
import { render } from './common.mjs';

// Run from any directory with Playwright available and a local Chrome install.
// CONCEPT_PLAYWRIGHT can point to an existing playwright-core ESM entry.
const { chromium } = await import(process.env.CONCEPT_PLAYWRIGHT ?? 'playwright-core');
const root = new URL('../../../', import.meta.url);
const assetRoot = new URL('public/images/visual-concepts/', root);
const shareRoot = new URL('public/share/', root);
const viewport = { width: 1200, height: 800 };
const shots = { ...editorial, ...applications };
const args = process.argv.slice(2);
const selected = args.length ? args : Object.keys(shots);
const photographs = {};
for (const slug of Object.keys(editorial)) {
  const file = await readFile(new URL(`./photography/${slug}.webp`, import.meta.url));
  photographs[slug] = `data:image/webp;base64,${file.toString('base64')}`;
}
const browser = await chromium.launch({ executablePath: process.env.CONCEPT_CHROME });
const context = await browser.newContext({ viewport, deviceScaleFactor: 1 });
const encoder = await context.newPage();

async function reencode(png, mime, width, height, crop) {
  const result = await encoder.evaluate(async ({ source, mime, width, height, crop }) => {
    const input = new Image();
    input.src = source;
    await input.decode();
    const canvas = document.createElement('canvas');
    canvas.width = width;
    canvas.height = height;
    const brush = canvas.getContext('2d');
    const y = crop ? (input.height - height) / 2 : 0;
    brush.drawImage(input, 0, y, input.width, crop ? height : input.height, 0, 0, width, height);
    return canvas.toDataURL(mime, .93).split(',')[1];
  }, { source: `data:image/png;base64,${png.toString('base64')}`, mime, width, height, crop });
  return Buffer.from(result, 'base64');
}

try {
  await mkdir(assetRoot, { recursive: true });
  const page = await context.newPage();
  for (const slug of selected) {
    if (!shots[slug]) throw new Error(`Unknown concept: ${slug}`);
    const directory = new URL(`${slug}/`, assetRoot);
    await mkdir(directory, { recursive: true });
    const scenes = Object.entries(shots[slug]);
    for (const [index, [id, layout]] of scenes.entries()) {
      await page.setContent(render(slug, id, layout, photographs), { waitUntil: 'load' });
      await page.evaluate(() => document.fonts.ready);
      const issues = await page.evaluate(() => [...document.querySelectorAll('h1,h2,.btn,table,.phone-ui')].flatMap(element => {
        const { bottom, right } = element.getBoundingClientRect();
        return bottom > 802 || right > 1202 ? [element.textContent.trim().slice(0,40)] : [];
      }));
      if (issues.length) console.warn(slug, id, 'clipped:', issues.join(', '));
      const png = await page.screenshot({ animations:'disabled' });
      const webp = await reencode(png, 'image/webp', viewport.width, viewport.height, false);
      await writeFile(new URL(`${id}.webp`, directory), webp);
      if (index === 0) {
        const cover = await reencode(png, 'image/webp', 960, 640, false);
        const share = await reencode(png, 'image/jpeg', 1200, 630, true);
        await writeFile(new URL('cover.webp', directory), cover);
        await writeFile(new URL(`${slug}-v2.jpg`, shareRoot), share);
      }
    }
    console.log(`${slug}: ${scenes.length} screens written to ${fileURLToPath(directory)}`);
  }
} finally {
  await browser.close();
}
