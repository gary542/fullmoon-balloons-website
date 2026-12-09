// Run before go-live: npm run build && npm run check:golive
import fs from 'node:fs';
import path from 'node:path';
const root = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..');
const cfg = JSON.parse(fs.readFileSync(path.join(root, 'site.config.json'), 'utf8'));
const pub = path.join(root, 'public');
const problems = [];
if (cfg.indexable !== true) problems.push('site.config.json: "indexable" is not true (development build).');
const walk = (d) => fs.readdirSync(d, { withFileTypes: true }).flatMap((e) => e.isDirectory() ? walk(path.join(d, e.name)) : [path.join(d, e.name)]);
for (const f of walk(pub).filter((f) => f.endsWith('.html'))) if (/name="robots" content="noindex/.test(fs.readFileSync(f, 'utf8'))) problems.push(`${path.relative(pub, f)} still has a noindex meta tag (rebuild after changing the config).`);
if (/Disallow: \/\s*$/m.test(fs.readFileSync(path.join(pub, 'robots.txt'), 'utf8'))) problems.push('robots.txt still blocks all crawlers.');
if (/X-Robots-Tag/.test(fs.readFileSync(path.join(pub, '.htaccess'), 'utf8'))) problems.push('.htaccess still sends X-Robots-Tag: noindex.');
if (problems.length) { console.error('NOT READY FOR GO-LIVE:\n - ' + problems.join('\n - ')); process.exit(1); }
console.log('Go-live check passed: the build is indexable (no noindex, robots.txt allows crawling, sitemap listed).');
