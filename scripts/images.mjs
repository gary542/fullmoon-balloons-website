// Optimises every original photo in /originals into /assets/img (JPEG + WebP, two sizes)
// and writes assets/img/manifest.json with real width/height and alt text.
// Originals are never modified. Run: npm run images
import sharp from 'sharp';
import fs from 'node:fs/promises';
import path from 'node:path';

const root = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..');
const ORIG = path.join(root, 'originals');
const OUT = path.join(root, 'assets/img');
const alts = Object.fromEntries((await fs.readFile(path.join(root, 'scripts/alts.txt'), 'utf8'))
  .trim().split('\n').map((l) => l.split('|')));
const files = JSON.parse(await fs.readFile(path.join(root, 'scripts/files.json'), 'utf8'));
await fs.rm(OUT, { recursive: true, force: true }); // rebuild from originals so removed images disappear

const MAX = 1600, SMALL = 480;
const manifest = {};
await fs.mkdir(OUT, { recursive: true });

for (const [i, file] of files.entries()) {
  // 2024_05_name.jpg -> 2024/05/name
  const m = file.match(/^(\d{4})_(\d{2})_(.+)\.(jpe?g|png|webp)$/i);
  const rel = `${m[1]}/${m[2]}/${m[3].toLowerCase()}`;
  const dir = path.join(OUT, m[1], m[2]);
  await fs.mkdir(dir, { recursive: true });
  const src = sharp(path.join(ORIG, file)).rotate();
  const meta = await src.metadata();
  const w = Math.min(meta.width, MAX);
  const h = Math.round(meta.height * (w / meta.width));
  const base = path.join(OUT, rel);
  if (/\.jpe?g$/i.test(file) && meta.width <= MAX) {
    await fs.copyFile(path.join(ORIG, file), `${base}.jpg`); // already web-sized: keep the original bytes
  } else {
    await src.clone().resize({ width: w }).jpeg({ quality: 80, mozjpeg: true }).toFile(`${base}.jpg`);
  }
  await src.clone().resize({ width: w }).webp({ quality: 78 }).toFile(`${base}.webp`);
  let small = null;
  if (w > SMALL + 80) {
    await src.clone().resize({ width: SMALL }).webp({ quality: 74 }).toFile(`${base}-${SMALL}.webp`);
    small = { w: SMALL, h: Math.round(h * (SMALL / w)) };
  }
  manifest[rel] = { original: `originals/${file}`, w, h, small, alt: alts[String(i)] || '' };
}

// Transparent white wordmark cut from the original logo (grey background removed, lettering unchanged)
{
  const { data, info } = await sharp(path.join(ORIG, '2024_05_1000014711.jpg')).greyscale().raw().toBuffer({ resolveWithObject: true });
  const bg = 172; // grey of the original square logo background
  const rgba = Buffer.alloc(info.width * info.height * 4);
  for (let p = 0; p < info.width * info.height; p++) {
    const a = Math.max(0, Math.min(255, Math.round(((data[p] - bg) / (255 - bg)) * 255 * 1.15)));
    rgba[p * 4] = rgba[p * 4 + 1] = rgba[p * 4 + 2] = 255; rgba[p * 4 + 3] = a;
  }
  let x0 = info.width, y0 = info.height, x1 = 0, y1 = 0;
  for (let y = 12; y < info.height - 12; y++) for (let x = 12; x < info.width - 12; x++) {
    if (rgba[(y * info.width + x) * 4 + 3] > 60) { x0 = Math.min(x0, x); y0 = Math.min(y0, y); x1 = Math.max(x1, x); y1 = Math.max(y1, y); }
  }
  const pad = 4;
  for (let y = 0; y < info.height; y++) for (let x = 0; x < info.width; x++) if (x < x0 - pad || x > x1 + pad || y < y0 - pad || y > y1 + pad) rgba[(y * info.width + x) * 4 + 3] = 0;
  const trimmed = await sharp(rgba, { raw: { width: info.width, height: info.height, channels: 4 } })
    .extract({ left: x0 - pad, top: y0 - pad, width: x1 - x0 + 1 + pad * 2, height: y1 - y0 + 1 + pad * 2 }).png().toBuffer();
  await sharp(trimmed).toFile(path.join(OUT, 'logo-white.png'));
  await sharp(trimmed).webp({ quality: 90 }).toFile(path.join(OUT, 'logo-white.webp'));
  // Dark lettering version for light backgrounds
  const { data: d2, info: i2 } = await sharp(trimmed).raw().toBuffer({ resolveWithObject: true });
  for (let p = 0; p < i2.width * i2.height; p++) { d2[p * 4] = 1; d2[p * 4 + 1] = 7; d2[p * 4 + 2] = 8; }
  await sharp(d2, { raw: { width: i2.width, height: i2.height, channels: 4 } }).png().toFile(path.join(OUT, 'logo-ink.png'));
  const lm = await sharp(trimmed).metadata();
  manifest['logo-white'] = { w: lm.width, h: lm.height };
}

// Favicon set from the original square site icon
{
  const icon = path.join(ORIG, '2024_05_cropped-cropped-cropped-1000014711.jpg');
  const fav = path.join(root, 'assets/favicon');
  await fs.mkdir(fav, { recursive: true });
  for (const s of [16, 32, 48, 180, 192, 512]) {
    await sharp(icon).resize(s, s).png().toFile(path.join(fav, s === 180 ? 'apple-touch-icon.png' : `icon-${s}.png`));
  }
}

// Open Graph image (1200x630) from the photo the old site used as og:image
await sharp(path.join(ORIG, '2024_06_wp-17180962844383761824875722981994.jpg'))
  .resize(1200, 630, { fit: 'cover', position: 'attention' }).jpeg({ quality: 82, mozjpeg: true })
  .toFile(path.join(OUT, 'og-image.jpg'));

await fs.writeFile(path.join(OUT, 'manifest.json'), JSON.stringify(manifest, null, 1));
console.log(`Optimised ${files.length} images`);
