// Makes the web pages that blessing links open: website/b/<occasion>/, the card data and the link previews.
// Run after changing src/lib/blessings.ts or src/lib/holyDays.ts: node scripts/make-blessing-pages.mjs
import { execFileSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { copyFileSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { DatabaseSync } from 'node:sqlite';
import { createRequire } from 'node:module';

const OUT = 'website/b';
const SITE = 'https://sayhallelujah.app';
const VERSIONS = ['KJV', 'WEB'];

// The app's own TypeScript, bundled so Node can read it. Nothing is added to the project.
const bundle = execFileSync('npx', ['-y', 'esbuild@0.25', '--bundle', '--format=esm', '--loader=ts', '--alias:@=./src', '--external:react-native'], {
  input: `export * from '@/lib/blessings'; export { HOLY_DAYS } from '@/lib/holyDays'; export { refLabel } from '@/data/books';`,
  maxBuffer: 50_000_000,
});
const app = await import(`data:text/javascript;base64,${bundle.toString('base64')}`);

const bible = new DatabaseSync('assets/bible/bible-v1.db', { readOnly: true });
const row = bible.prepare('SELECT text FROM verses WHERE version = ? AND book = ? AND chapter = ? AND verse = ?');
const photoSource = readFileSync('src/data/photos.ts', 'utf8');
const photoFile = (key) => photoSource.match(new RegExp(`\\b${key}: require\\('@/(assets/photos/[^']+)'\\)`))[1];
const escape = (text) => text.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;');

const occasions = [...app.OCCASIONS, ...app.HOLY_DAYS.map(app.holyOccasion)];
const verses = {};
for (const ref of occasions.flatMap((item) => item.verses)) {
  verses[`${ref.book}.${ref.chapter}.${ref.from}`] = {
    ref: app.refLabel(ref),
    ...Object.fromEntries(VERSIONS.map((version) => [version, app.standalone(row.get(version, ref.book, ref.chapter, ref.from).text)])),
  };
}
const photos = [...new Set([...app.BLESSING_PHOTOS, ...occasions.map((item) => item.photo)])];

mkdirSync(`${OUT}/photos`, { recursive: true });
for (const key of photos) copyFileSync(photoFile(key), `${OUT}/photos/${key}.webp`);

const data = {
  everyday: app.OCCASIONS.map((item) => item.id),
  photos: app.BLESSING_PHOTOS,
  occasions: Object.fromEntries(occasions.map(({ id, label, paper, photo, note, verses: refs }) => [id, { label, paper, photo, note, verses: refs.map((ref) => `${ref.book}.${ref.chapter}.${ref.from}`) }])),
  verses,
};
writeFileSync(`${OUT}/cards.js`, `// Made by scripts/make-blessing-pages.mjs\nwindow.CARDS = ${JSON.stringify(data, null, 1)};\n`);

// No og:url on purpose: chat apps could swap the link for it and lose the card.
// A new address whenever a file changes, so phones don't keep an old copy.
const fresh = (file) => `/b/${file}?v=${createHash('sha256').update(readFileSync(`${OUT}/${file}`)).digest('hex').slice(0, 8)}`;

const page = ({ id, label }) => `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<title>Someone sent you a blessing 💌</title>
<meta name="description" content="${escape(label)}. Tap to open your card.">
<meta name="robots" content="noindex">
<meta name="referrer" content="no-referrer">
<meta name="theme-color" content="#F8F3EA">
<meta property="og:type" content="website">
<meta property="og:site_name" content="SayHallelujah">
<meta property="og:title" content="Someone sent you a blessing 💌">
<meta property="og:description" content="${escape(label)}. Tap to open your card.">
<meta property="og:image" content="${SITE}/b/previews/${id}.jpg">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta name="twitter:card" content="summary_large_image">
<link rel="preload" href="/fonts/DancingScript-600.woff2" as="font" type="font/woff2" crossorigin>
<link rel="stylesheet" href="${fresh('card.css')}">
</head>
<body data-occasion="${id}">
<header><a href="/">SayHallelujah</a></header>
<main id="app"><noscript>Please turn on JavaScript to open your card.</noscript></main>
<script src="${fresh('cards.js')}"></script>
<script src="${fresh('card.js')}"></script>
</body>
</html>
`;
for (const item of occasions) {
  mkdirSync(`${OUT}/${item.id}`, { recursive: true });
  writeFileSync(`${OUT}/${item.id}/index.html`, page(item));
}
writeFileSync(`${OUT}/index.html`, page(occasions[0]));

/* The picture chat apps show next to the link. */
const { chromium } = createRequire(import.meta.url)('playwright');
mkdirSync(`${OUT}/previews`, { recursive: true });
const base64 = (path) => readFileSync(path).toString('base64');
const browser = await chromium.launch();
const tab = await browser.newPage({ viewport: { width: 1200, height: 630 } });
for (const { id, label, paper, photo } of occasions) {
  await tab.setContent(`<style>
@font-face{font-family:S;src:url(data:font/woff2;base64,${base64('website/fonts/DancingScript-600.woff2')})}
@font-face{font-family:J;src:url(data:font/woff2;base64,${base64('website/fonts/PlusJakartaSans-500.woff2')})}
*{box-sizing:border-box;margin:0}body{width:1200px;height:630px;padding:28px;background:${paper.background};color:${paper.ink}}
main{height:100%;border:2px solid ${paper.line};border-radius:24px;display:flex;align-items:center;padding:0 72px 0 84px;gap:56px}
div{flex:1}h1{font:600 96px/1.1 S;text-wrap:balance}p{font:500 30px/1.4 J;color:${paper.soft};margin-top:22px}
figure{border:2px solid ${paper.line};border-radius:190px 190px 26px 26px;padding:10px}
img{display:block;width:360px;height:470px;object-fit:cover;border-radius:180px 180px 18px 18px}</style>
<main><div><h1>${escape(label)}</h1><p>A blessing for you. Tap to open.</p></div><figure><img src="data:image/webp;base64,${base64(`${OUT}/photos/${photo}.webp`)}"></figure></main>`);
  await tab.evaluate(() => document.fonts.ready);
  await tab.screenshot({ path: `${OUT}/previews/${id}.jpg`, type: 'jpeg', quality: 84 });
}
await browser.close();
console.log(`${occasions.length} pages, ${photos.length} photos, ${Object.keys(verses).length} verses`);
