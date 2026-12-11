// Renders the link preview image (Open Graph, 1200x630) to frontend/public/og-image.png: the logo,
// the name and the positioning line from docs/marca.md next to a crop of the host screen. The crop
// is the demo poster (docs/assets/demo-host.jpg), so it only shows fictional data: run
// `npm run record` first when the app's look changes.
import { readFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { chromium } from 'playwright';

const ROOT = resolve(import.meta.dirname, '../..');
const FONTS = join(ROOT, 'frontend/node_modules/@fontsource');
const OUTPUT = join(ROOT, 'frontend/public/og-image.png');
const TAGLINE =
  'Uma jukebox para festas: quem recebe toca a música no próprio streaming, e os convidados ' +
  'escolhem a próxima pelo celular, sem precisar de conta.';

const dataUrl = (path, type) => `data:${type};base64,${readFileSync(path).toString('base64')}`;
const font = (family, file, weight) => `@font-face {
  font-family: '${family}';
  font-weight: ${weight};
  src: url(${dataUrl(join(FONTS, file), 'font/woff2')}) format('woff2');
}`;

const html = `<!doctype html>
<html lang="pt-BR"><head><meta charset="utf-8"><style>
${font('Bricolage Grotesque', 'bricolage-grotesque/files/bricolage-grotesque-latin-700-normal.woff2', 700)}
${font('Inter', 'inter/files/inter-latin-400-normal.woff2', 400)}
* { box-sizing: border-box; margin: 0; }
body { width: 1200px; height: 630px; overflow: hidden; background: #16120f; color: #f6eee3; }
.card { display: flex; align-items: center; gap: 56px; height: 100%; padding: 0 0 0 72px; }
.text { flex: 1; }
.brand { display: flex; align-items: center; gap: 24px; margin-bottom: 32px;
  font: 700 64px/1 'Bricolage Grotesque', sans-serif; }
.brand img { width: 80px; height: 80px; }
p { font: 400 30px/1.4 Inter, sans-serif; color: #b8aa9a; }
.shot { align-self: flex-end; width: 520px; height: 560px; overflow: hidden;
  border: 1px solid #3a302a; border-bottom: none; border-radius: 20px 0 0 0; }
.shot img { display: block; width: 760px; margin: -4px 0 0 -122px; }
</style></head><body><div class="card">
  <div class="text">
    <div class="brand"><img src="${dataUrl(join(ROOT, 'docs/brand/logo.svg'), 'image/svg+xml')}" alt="">Jukebox Hub</div>
    <p>${TAGLINE}</p>
  </div>
  <div class="shot"><img src="${dataUrl(join(ROOT, 'docs/assets/demo-host.jpg'), 'image/jpeg')}" alt=""></div>
</div></body></html>`;

const browser = await chromium.launch();
try {
  const page = await browser.newPage({
    viewport: { width: 1200, height: 630 },
  });
  await page.setContent(html, { waitUntil: 'load' });
  await page.evaluate(() => document.fonts.ready);
  await page.screenshot({ path: OUTPUT });
  console.log(`Done: ${OUTPUT}`);
} finally {
  await browser.close();
}
