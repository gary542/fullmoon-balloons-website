// Builds the static site into /public. No runtime framework: plain HTML, one CSS file, one small JS file.
// Run: npm run build   (images are pre-optimised in /assets/img; re-run `npm run images` only if originals change)
import fs from 'node:fs/promises';
import path from 'node:path';
import * as C from './content.mjs';

const root = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..');
const OUT = path.join(root, 'public');
const config = JSON.parse(await fs.readFile(path.join(root, 'site.config.json'), 'utf8'));
const SITE = config.siteUrl.replace(/\/$/, '');
const INDEXABLE = config.indexable === true;
const manifest = JSON.parse(await fs.readFile(path.join(root, 'assets/img/manifest.json'), 'utf8'));
const B = C.business;
const YEAR = new Date().getFullYear();
const TODAY = new Date().toISOString().slice(0, 10);
const VER = Date.now().toString(36);

const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

// ---------- images ----------
function pic(key, { alt, sizes = '(min-width: 900px) 50vw, 100vw', eager = false, cls = '' } = {}) {
  const m = manifest[key];
  if (!m) throw new Error(`Unknown image ${key}`);
  const a = alt ?? m.alt;
  const srcset = [m.small && `/assets/img/${key}-480.webp 480w`, `/assets/img/${key}.webp ${m.w}w`].filter(Boolean).join(', ');
  return `<picture${cls ? ` class="${cls}"` : ''}><source type="image/webp" srcset="${srcset}" sizes="${sizes}"><img src="/assets/img/${key}.jpg" width="${m.w}" height="${m.h}" alt="${esc(a)}" ${eager ? 'fetchpriority="high"' : 'loading="lazy"'} decoding="async"></picture>`;
}
const NON_PHOTOS = new Set(['2024/05/1000014711', '2024/05/cropped-cropped-cropped-1000014711', '2024/05/1537fedb-98c6-4268-9ace-5153676961ff',
  '2024/06/wp-17176635576835932111577099277731']);

// ---------- layout ----------
const nav = [['/', 'Home'], ['/services/', 'Services'], ['/gallery/', 'Gallery'], ['/reviews/', 'Reviews'], ['/contact-us/', 'Contact Us']];
const ig = '<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M12 2.2c3.2 0 3.6 0 4.8.1 3.3.1 4.8 1.7 4.9 4.9.1 1.3.1 1.6.1 4.8s0 3.6-.1 4.8c-.1 3.2-1.7 4.8-4.9 4.9-1.3.1-1.6.1-4.8.1s-3.6 0-4.8-.1c-3.3-.1-4.8-1.7-4.9-4.9C2.2 15.6 2.2 15.2 2.2 12s0-3.6.1-4.8C2.4 3.9 3.9 2.4 7.2 2.3 8.4 2.2 8.8 2.2 12 2.2zM12 0C8.7 0 8.3 0 7.1.1 2.7.3.3 2.7.1 7.1 0 8.3 0 8.7 0 12s0 3.7.1 4.9c.2 4.4 2.6 6.8 7 7C8.3 24 8.7 24 12 24s3.7 0 4.9-.1c4.4-.2 6.8-2.6 7-7 .1-1.2.1-1.6.1-4.9s0-3.7-.1-4.9c-.2-4.4-2.6-6.8-7-7C15.7 0 15.3 0 12 0zm0 5.8a6.2 6.2 0 1 0 0 12.4 6.2 6.2 0 0 0 0-12.4zM12 16a4 4 0 1 1 0-8 4 4 0 0 1 0 8zm6.4-11.8a1.4 1.4 0 1 0 0 2.9 1.4 1.4 0 0 0 0-2.9z"/></svg>';
const fb = '<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M24 12.1C24 5.4 18.6 0 12 0S0 5.4 0 12.1c0 6 4.4 11 10.1 11.9v-8.4h-3v-3.5h3V9.4c0-3 1.8-4.7 4.5-4.7 1.3 0 2.7.2 2.7.2v3h-1.5c-1.5 0-2 .9-2 1.9v2.3h3.4l-.5 3.5h-2.9V24C19.6 23.1 24 18.1 24 12.1z"/></svg>';
const social = (cls = '') => `<ul class="social ${cls}" role="list">
  <li><a href="${B.instagram}" rel="noopener" target="_blank">${ig}<span class="sr-only">Full Moon Balloons on Instagram (opens in a new tab)</span></a></li>
  <li><a href="${B.facebook}" rel="noopener" target="_blank">${fb}<span class="sr-only">Full Moon Balloons on Facebook (opens in a new tab)</span></a></li></ul>`;
const lw = manifest['logo-white'];

const localBusiness = {
  '@context': 'https://schema.org',
  '@type': 'LocalBusiness',
  '@id': `${SITE}/#business`,
  name: B.name,
  description: 'Bespoke, luxury balloon arrangements for all occasions: personalised balloons, birthday displays, wedding and occasion events, commercial events and prop hire.',
  url: `${SITE}/`,
  email: B.email,
  telephone: B.phoneIntl,
  image: `${SITE}/assets/img/og-image.jpg`,
  logo: `${SITE}/assets/favicon/icon-512.png`,
  address: { '@type': 'PostalAddress', streetAddress: B.street, addressLocality: `${B.locality}, ${B.town}`, postalCode: B.postcode, addressCountry: B.country },
  founder: { '@type': 'Person', name: B.owner },
  sameAs: [B.instagram, B.facebook],
};

function layout({ slug, title, description, body, h1Hidden, extraLd = [], ogImage = '/assets/img/og-image.jpg', current }) {
  const url = `${SITE}${slug}`;
  const ld = [localBusiness, { '@context': 'https://schema.org', '@type': 'WebSite', name: B.name, url: `${SITE}/` }, ...extraLd];
  return `<!doctype html>
<html lang="en-GB">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(title)}</title>
<meta name="description" content="${esc(description)}">
${INDEXABLE ? '<meta name="robots" content="index, follow, max-image-preview:large">' : '<!-- DEVELOPMENT BUILD: remove by setting "indexable": true in site.config.json at go-live -->\n<meta name="robots" content="noindex, nofollow">'}
<link rel="canonical" href="${url}">
<meta name="theme-color" content="#565b5d">
<meta property="og:type" content="website">
<meta property="og:locale" content="en_GB">
<meta property="og:site_name" content="${B.name}">
<meta property="og:title" content="${esc(title)}">
<meta property="og:description" content="${esc(description)}">
<meta property="og:url" content="${url}">
<meta property="og:image" content="${SITE}${ogImage}">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta property="og:image:alt" content="A bespoke balloon arrangement by Full Moon Balloons">
<meta name="twitter:card" content="summary_large_image">
<meta name="twitter:title" content="${esc(title)}">
<meta name="twitter:description" content="${esc(description)}">
<meta name="twitter:image" content="${SITE}${ogImage}">
<link rel="icon" href="/favicon.ico" sizes="48x48">
<link rel="icon" type="image/png" sizes="32x32" href="/assets/favicon/icon-32.png">
<link rel="apple-touch-icon" href="/assets/favicon/apple-touch-icon.png">
<link rel="manifest" href="/site.webmanifest">
<link rel="preload" href="/assets/fonts/montserrat-var.woff2" as="font" type="font/woff2" crossorigin>
<link rel="preload" href="/assets/fonts/cormorant-garamond-upright-var.woff2" as="font" type="font/woff2" crossorigin>
<link rel="stylesheet" href="/assets/css/site.css?v=${VER}">
<script src="/assets/js/site.js?v=${VER}" defer></script>
${ld.map((o) => `<script type="application/ld+json">${JSON.stringify(o)}</script>`).join('\n')}
</head>
<body class="page-${slug === '/' ? 'home' : slug.replace(/\//g, '') || 'home'}">
<a class="skip" href="#main">Skip to content</a>
<header class="site-header" data-header>
  <div class="wrap header-inner">
    <a class="brand" href="/" aria-label="Full Moon Balloons, home">
      <img src="/assets/img/logo-white.png" width="${lw.w}" height="${lw.h}" alt="Full Moon Balloons">
    </a>
    <button class="nav-toggle" type="button" aria-expanded="false" aria-controls="site-nav" data-nav-toggle>
      <span class="nav-toggle-bars" aria-hidden="true"></span><span class="sr-only">Menu</span>
    </button>
    <nav id="site-nav" class="site-nav" aria-label="Main">
      <ul role="list">
        ${nav.map(([href, label]) => `<li><a href="${href}"${current === href ? ' aria-current="page"' : ''}>${label}</a></li>`).join('\n        ')}
      </ul>
      <a class="btn btn-primary btn-sm" href="/contact-us/#enquiry">Book now</a>
    </nav>
  </div>
</header>
<main id="main">
${body}
</main>
<footer class="site-footer">
  <div class="wrap footer-grid">
    <div class="footer-brand">
      <img src="/assets/img/logo-white.png" width="${lw.w}" height="${lw.h}" alt="Full Moon Balloons" loading="lazy">
      <p>${esc(B.strap)}</p>
      ${social()}
    </div>
    <div>
      <h2 class="footer-h">Visit &amp; contact</h2>
      <address>
        <p>${B.street}<br>${B.locality}, ${B.town}<br>${B.postcode}</p>
        <p><a href="tel:${B.phoneIntl}">${B.phoneDisplay}</a><br><a href="mailto:${B.email}">${B.email}</a></p>
      </address>
    </div>
    <nav aria-label="Footer">
      <h2 class="footer-h">Explore</h2>
      <ul role="list">
        ${nav.map(([href, label]) => `<li><a href="${href}">${label}</a></li>`).join('')}
        <li><a href="/privacy-policy/">Privacy Policy</a></li>
      </ul>
    </nav>
  </div>
  <div class="wrap footer-base"><p>© ${YEAR} ${B.name}. All rights reserved.</p></div>
</footer>
</body>
</html>
`;
}

const pageHero = (eyebrow, title, intro) => `<section class="page-hero">
  <div class="moon-glow" aria-hidden="true"></div>
  <div class="wrap">
    ${eyebrow ? `<p class="eyebrow">${esc(eyebrow)}</p>` : ''}
    <h1 class="display">${esc(title)}</h1>
    ${intro ? `<p class="lead">${esc(intro)}</p>` : ''}
  </div>
</section>`;

// The default CTA heading gets an optional line break after "something", shown only on narrower phones (see .cta-break in site.css).
const ctaBand = (heading = 'Let’s create something <br class="cta-break" aria-hidden="true">truly special') => `<section class="cta-band">
  <div class="wrap cta-inner">
    <h2 class="display">${heading}</h2>
    <p>Every order is bespoke and tailored to you, with no request too big or small.</p>
    <div class="actions"><a class="btn btn-primary" href="/contact-us/#enquiry">Book now</a><a class="btn btn-ghost-light" href="tel:${B.phoneIntl}">Call ${B.phoneDisplay}</a></div>
  </div>
</section>`;

const quote = ([text, name], cls = '') => `<figure class="quote ${cls}"><blockquote><p>${esc(text)}</p></blockquote><figcaption>${esc(name)}</figcaption></figure>`;

// ---------- pages ----------
const pages = [];

// Home
pages.push({
  slug: '/', current: '/', file: 'index.html',
  title: 'Full Moon Balloons | Bespoke Balloon Arrangements in Dudley',
  description: 'Beautifully crafted bespoke balloon arrangements for all occasions. Parties, displays, props and commercial events from Full Moon Balloons in Gornal, Dudley.',
  body: `<section class="hero">
  <div class="moon-glow" aria-hidden="true"></div>
  <div class="wrap hero-grid">
    <div class="hero-copy">
      <p class="eyebrow">${esc(B.strap)}</p>
      <h1 class="display hero-title"><span class="hero-line">Bespoke,</span> <span class="hero-line hero-keep">luxury balloons</span> <span class="hero-line">arrangements</span> <span class="hero-line hero-last">for all occasions</span></h1>
      <p class="lead">From individual personalised balloons to big commercial events, every order is bespoke and tailored to you.</p>
      <div class="actions">
        <a class="btn btn-primary" href="/contact-us/#enquiry">Book now</a>
        <a class="btn btn-ghost-light" href="/gallery/">View the gallery</a>
      </div>
      <p class="micro">Gornal, Dudley · We deliver to your door</p>
    </div>
    <div class="hero-visual">
      <div class="moon">${pic('2024/06/wp-17180962844383761824875722981994', { eager: true, sizes: '(min-width: 900px) 520px, 80vw' })}</div>
      <div class="moon moon-sm">${pic('2024/09/wp-17254390356121590289446740979370', { sizes: '200px' })}</div>
      <figure class="float-quote"><blockquote><p>“Amazing – wouldn’t use anybody else. Makes every occasion perfect.”</p></blockquote><figcaption>Tegan</figcaption></figure>
    </div>
  </div>
</section>

<section class="section about">
  <div class="wrap about-grid">
    <div class="about-copy">
      <h2 class="display">About us</h2>
      ${C.about.map((p) => `<p>${esc(p)}</p>`).join('\n      ')}
      <a class="link-arrow" href="/services/">Explore our services</a>
    </div>
    <div class="about-collage">
      ${pic('2024/06/wp-17180962844666995363443194498229', { sizes: '(min-width: 900px) 30vw, 60vw', cls: 'c1' })}
      ${pic('2024/05/fb_img_1716823371610', { sizes: '(min-width: 900px) 20vw, 40vw', cls: 'c2' })}
      ${pic('2024/09/wp-17254390343899131476197669946866', { sizes: '(min-width: 900px) 20vw, 40vw', cls: 'c3' })}
    </div>
  </div>
</section>

<section class="section story">
  <div class="wrap story-grid">
    <div class="story-images">
      ${pic('2024/06/wp-17186183404912782176502196665957', { alt: 'The Full Moon Balloons studio, with shelves of balloon supplies', sizes: '(min-width: 900px) 28vw, 50vw' })}
      ${pic('2024/06/wp-17186183403368420332991330381193', { alt: 'Ribbon, tissue and balloon supplies in the Full Moon Balloons studio', sizes: '(min-width: 900px) 28vw, 50vw' })}
    </div>
    <div class="story-copy">
      <h2 class="display">My story</h2>
      <p class="story-quote">${esc(C.story)}</p>
      <p class="sig">Rhianna, founder</p>
    </div>
  </div>
</section>

<section class="section create">
  <div class="wrap">
    <h2 class="display center">What we create</h2>
    <div class="create-grid">
      <a class="tile tile-wide" href="/services/#birthdays">${pic('2024/07/wp-1720007792158369687147894814585', { sizes: '(min-width: 900px) 55vw, 100vw' })}<span class="tile-label"><strong>Birthdays</strong><span>Elegant displays in vibrant colours and whimsical shapes</span></span></a>
      <a class="tile" href="/services/#occasion-events">${pic('2024/07/wp-1720007792579991844655973561305', { sizes: '(min-width: 900px) 40vw, 100vw' })}<span class="tile-label"><strong>Occasion Events</strong><span>Centrepieces, archways and photo backdrops</span></span></a>
      <a class="tile" href="/services/#commercial-events">${pic('2024/05/fb_img_1716824798102', { sizes: '(min-width: 900px) 40vw, 100vw' })}<span class="tile-label"><strong>Commercial Events</strong><span>A customised decor plan for your event space</span></span></a>
      <div class="tile-text">
        <h3>Occasion events</h3><p>${esc(C.homeOccasion)}</p>
        <h3>Commercial events</h3><p>${esc(C.homeCommercial)}</p>
      </div>
    </div>
  </div>
</section>

<section class="features" aria-label="Why Full Moon Balloons">
  <ul class="wrap features-row" role="list">
    ${C.features.map(([t, d]) => `<li><strong>${t}</strong><span>${d}</span></li>`).join('\n    ')}
  </ul>
</section>

<section class="section kind-words">
  <div class="wrap">
    <div class="section-head"><h2 class="display">Kind words</h2><a class="link-arrow" href="/reviews/">Read all reviews</a></div>
    <div class="quotes-stagger">
      ${[C.reviews[6], C.reviews[13], C.reviews[23]].map((r) => quote(r)).join('\n      ')}
    </div>
  </div>
</section>

<section class="section recent">
  <div class="wrap">
    <div class="section-head"><h2 class="display">Recent work</h2><a class="link-arrow" href="/gallery/">See the full gallery</a></div>
  </div>
  <div class="strip" tabindex="0" aria-label="Recent work, scrolls sideways">
    ${['2024/11/wp-17319279183914258811979589561049', '2024/11/wp-17319279185343657363717745515680', '2024/11/wp-17319279184296577177525639677515', '2024/11/wp-17319279181671455407180588709849', '2024/11/wp-17319279185866222515227034536566', '2024/11/wp-17319279183187918963461078857586', '2024/09/wp-1725439035660315716930646411279'].map((k) => pic(k, { sizes: '(min-width: 900px) 22vw, 60vw' })).join('\n    ')}
  </div>
</section>

<section class="section contact-strip">
  <div class="wrap contact-cards">
    <h2 class="display">Get in touch</h2>
    <a class="ccard" href="mailto:${B.email}"><span class="k">Email us</span><span class="v">${B.email}</span></a>
    <a class="ccard" href="tel:${B.phoneIntl}"><span class="k">Call us</span><span class="v">${B.phoneDisplay}</span></a>
    <a class="ccard" href="${B.mapsUrl}" rel="noopener" target="_blank"><span class="k">Location</span><span class="v">${B.street}, ${B.locality}, ${B.town} ${B.postcode}</span><span class="sr-only"> (opens Google Maps in a new tab)</span></a>
  </div>
</section>
${ctaBand()}`,
});

// Services
pages.push({
  slug: '/services/', current: '/services/', file: 'services/index.html',
  title: 'Services | Birthday, Wedding & Event Balloons | Full Moon Balloons',
  description: 'Bespoke balloon arrangements for birthdays, weddings and occasion events, and commercial events, crafted by Full Moon Balloons in Gornal, Dudley.',
  extraLd: [{ '@context': 'https://schema.org', '@type': 'ItemList', name: 'Full Moon Balloons services',
    itemListElement: C.services.map((s, i) => ({ '@type': 'ListItem', position: i + 1, item: { '@type': 'Service', name: s.title, description: s.text[0], provider: { '@id': `${SITE}/#business` }, url: `${SITE}/services/#${s.id}` } })) }],
  body: `${pageHero(B.strap, 'Services', 'Bespoke, luxury balloon arrangements for all occasions, from personalised balloons to big commercial events.')}
<section class="section services">
  <div class="wrap">
    ${C.services.map((s, i) => `<article class="service ${i === 1 ? 'service-feature' : i % 2 ? 'flip' : ''}" id="${s.id}">
      <div class="service-media">${pic(s.img, { sizes: '(min-width: 900px) 45vw, 100vw', eager: i === 0 })}</div>
      <div class="service-copy">
        <h2 class="display">${s.title}</h2>
        ${s.text.map((p) => `<p>${esc(p)}</p>`).join('\n        ')}
        <a class="btn btn-primary" href="/contact-us/#enquiry">Book now</a>
      </div>
    </article>`).join('\n    ')}
  </div>
</section>
<section class="features" aria-label="Why Full Moon Balloons">
  <ul class="wrap features-row" role="list">
    ${C.features.map(([t, d]) => `<li><strong>${t}</strong><span>${d}</span></li>`).join('\n    ')}
  </ul>
</section>
${ctaBand()}`,
});

// Gallery: every photo from the old site, in the old gallery's order, then the photos that appeared on other pages
const order = (await fs.readFile(path.join(root, 'scripts/gallery_order.txt'), 'utf8')).trim().split('\n').map((l) => l.replace(/\.(jpe?g|png|webp)$/i, '').toLowerCase());
const galleryKeys = [...new Set([...order, ...Object.keys(manifest).filter((k) => /^\d{4}\//.test(k))])].filter((k) => !NON_PHOTOS.has(k) && manifest[k]);
pages.push({
  slug: '/gallery/', current: '/gallery/', file: 'gallery/index.html',
  title: 'Gallery | Balloon Displays, Bouquets & Events | Full Moon Balloons',
  description: 'See our work: elegant centrepieces, balloon garlands, personalised bubble balloons and colourful birthday displays by Full Moon Balloons, Dudley.',
  extraLd: [{ '@context': 'https://schema.org', '@type': 'ImageGallery', name: 'Full Moon Balloons gallery', url: `${SITE}/gallery/`,
    image: galleryKeys.slice(0, 30).map((k) => ({ '@type': 'ImageObject', contentUrl: `${SITE}/assets/img/${k}.jpg`, description: manifest[k].alt })) }],
  body: `${pageHero('Our work', 'Gallery', C.galleryIntro)}
<section class="section gallery-section">
  <div class="wrap">
    <p class="gallery-count">${galleryKeys.length} photos · select any photo to view it larger</p>
    <ul class="masonry" role="list" data-gallery>
      ${galleryKeys.map((k) => `<li><a href="/assets/img/${k}.jpg" data-full="/assets/img/${k}.webp" data-w="${manifest[k].w}" data-h="${manifest[k].h}">${pic(k, { sizes: '(min-width: 1100px) 25vw, (min-width: 700px) 33vw, 50vw' })}</a></li>`).join('\n      ')}
    </ul>
  </div>
</section>
<dialog class="lightbox" data-lightbox aria-label="Photo viewer">
  <button type="button" class="lb-close" data-lb-close><span class="sr-only">Close</span><span aria-hidden="true">×</span></button>
  <button type="button" class="lb-prev" data-lb-prev><span class="sr-only">Previous photo</span><span aria-hidden="true">‹</span></button>
  <figure><img alt="" data-lb-img><figcaption data-lb-cap></figcaption></figure>
  <button type="button" class="lb-next" data-lb-next><span class="sr-only">Next photo</span><span aria-hidden="true">›</span></button>
</dialog>
${ctaBand('Love what you see?')}`,
});

// Reviews
pages.push({
  slug: '/reviews/', current: '/reviews/', file: 'reviews/index.html',
  title: 'Customer Reviews & Testimonials | Full Moon Balloons',
  description: 'Read what our happy customers say about Full Moon Balloons: personalised balloons, birthday displays and bespoke arrangements in Gornal, Dudley.',
  body: `${pageHero('Testimonials', 'Reviews', C.reviewsIntro)}
<section class="section reviews">
  <div class="wrap reviews-layout">
    <div class="reviews-media">
      ${pic('2024/05/fb_img_1716823666035', { alt: 'Bespoke balloon arrangement by Full Moon Balloons', sizes: '(min-width: 900px) 30vw, 100vw', eager: true })}
      ${pic('2024/06/wp-17180962846264527589419817921179', { alt: 'Birthday balloons by Full Moon Balloons', sizes: '(min-width: 900px) 30vw, 100vw' })}
    </div>
    <div class="reviews-list">
      ${C.reviews.map((r) => quote(r)).join('\n      ')}
    </div>
  </div>
</section>
${ctaBand('Ready to make your occasion unforgettable?')}`,
});

// Contact
pages.push({
  slug: '/contact-us/', current: '/contact-us/', file: 'contact-us/index.html',
  title: 'Contact Us | Book Your Balloons | Full Moon Balloons, Dudley',
  description: 'Start your booking with Full Moon Balloons. Email fullmoonballoons@hotmail.com, call 07710 523569 or send an enquiry. 342 Himley Rd, Gornal, Dudley DY3 2PY.',
  body: `${pageHero('Initial enquiry', 'Contact Us', null)}
<section class="section contact">
  <div class="wrap contact-grid">
    <div class="enquiry" id="enquiry">
      <h2 class="display">Start your booking</h2>
      <p>${esc(C.enquiryIntro)}</p>
      <form class="form" action="#enquiry" data-to="${B.email}" data-enquiry novalidate>
        <div class="field"><label for="f-name">Name</label><input id="f-name" name="name" autocomplete="name" required></div>
        <div class="field-row">
          <div class="field"><label for="f-phone">Phone number</label><input id="f-phone" name="phone" type="tel" autocomplete="tel" inputmode="tel"></div>
          <div class="field"><label for="f-email">Email address</label><input id="f-email" name="email" type="email" autocomplete="email" required></div>
        </div>
        <div class="field"><label for="f-msg">Message</label><textarea id="f-msg" name="message" rows="6" required aria-describedby="f-msg-hint"></textarea><p class="hint" id="f-msg-hint">Tell us the occasion, date, colours and the look you have in mind.</p></div>
        <p class="form-error" role="alert" data-form-error hidden></p>
        <button class="btn btn-primary" type="submit">Send</button>
        <p class="hint">Sending opens your email app with your enquiry ready to go. You can also email <a href="mailto:${B.email}">${B.email}</a> or call <a href="tel:${B.phoneIntl}">${B.phoneDisplay}</a>.</p>
      </form>
    </div>
    <aside class="contact-aside" aria-label="Contact details">
      <div class="ccard-stack">
        <a class="ccard" href="mailto:${B.email}"><span class="k">Email us</span><span class="v">${B.email}</span></a>
        <a class="ccard" href="tel:${B.phoneIntl}"><span class="k">Call us</span><span class="v">${B.phoneDisplay}</span></a>
        <a class="ccard" href="${B.mapsUrl}" rel="noopener" target="_blank"><span class="k">Location</span><span class="v">${B.street}<br>${B.locality}, ${B.town} ${B.postcode}</span><span class="sr-only"> (opens Google Maps in a new tab)</span></a>
      </div>
      <p class="follow">Follow our latest work</p>
      ${social('social-dark')}
    </aside>
  </div>
</section>
<section class="features" aria-label="Why Full Moon Balloons">
  <ul class="wrap features-row" role="list">
    ${C.features.map(([t, d]) => `<li><strong>${t}</strong><span>${d}</span></li>`).join('\n    ')}
  </ul>
</section>`,
});

// Privacy policy (client's own text, carried over as published)
const privacy = await fs.readFile(path.join(root, 'src/privacy-policy.html'), 'utf8');
pages.push({
  slug: '/privacy-policy/', current: null, file: 'privacy-policy/index.html',
  title: 'Privacy Policy | Full Moon Balloons',
  description: 'How Full Moon Balloons collects, uses and protects your personal data, and the rights you have over it.',
  body: `${pageHero(null, 'Privacy Policy', null)}
<section class="section"><div class="wrap prose">${privacy}</div></section>`,
});

// 404
pages.push({
  slug: '/404.html', current: null, file: '404.html', noSitemap: true,
  title: 'Page not found | Full Moon Balloons',
  description: 'Sorry, we couldn’t find that page.',
  body: `<section class="page-hero nf"><div class="moon-glow" aria-hidden="true"></div><div class="wrap">
  <p class="eyebrow">Error 404</p><h1 class="display">This page has floated away</h1>
  <p class="lead">Sorry, we couldn’t find that page. It may have moved when we refreshed our website.</p>
  <div class="actions"><a class="btn btn-primary" href="/">Back to home</a><a class="btn btn-ghost-light" href="/gallery/">View the gallery</a></div>
</div></section>`,
});

// ---------- write ----------
await fs.rm(OUT, { recursive: true, force: true });
await fs.mkdir(OUT, { recursive: true });
for (const p of pages) {
  const html = layout(p);
  const file = path.join(OUT, p.file);
  await fs.mkdir(path.dirname(file), { recursive: true });
  await fs.writeFile(file, html);
}
// assets
await fs.cp(path.join(root, 'assets'), path.join(OUT, 'assets'), { recursive: true, filter: (s) => !s.endsWith('manifest.json') });
await fs.copyFile(path.join(root, 'assets/favicon/favicon.ico'), path.join(OUT, 'favicon.ico'));
await fs.writeFile(path.join(OUT, 'site.webmanifest'), JSON.stringify({ name: B.name, short_name: 'Full Moon', start_url: '/', display: 'standalone', background_color: '#565b5d', theme_color: '#565b5d',
  icons: [{ src: '/assets/favicon/icon-192.png', sizes: '192x192', type: 'image/png' }, { src: '/assets/favicon/icon-512.png', sizes: '512x512', type: 'image/png' }] }, null, 1));

// sitemap with image entries
const sm = pages.filter((p) => !p.noSitemap).map((p) => {
  const imgs = p.slug === '/gallery/' ? galleryKeys : [];
  return `  <url><loc>${SITE}${p.slug}</loc><lastmod>${TODAY}</lastmod>${imgs.map((k) => `<image:image><image:loc>${SITE}/assets/img/${k}.jpg</image:loc></image:image>`).join('')}</url>`;
}).join('\n');
await fs.writeFile(path.join(OUT, 'sitemap.xml'), `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:image="http://www.google.com/schemas/sitemap-image/1.1">\n${sm}\n</urlset>\n`);

await fs.writeFile(path.join(OUT, 'robots.txt'), INDEXABLE
  ? `User-agent: *\nAllow: /\n\nSitemap: ${SITE}/sitemap.xml\n`
  : `# DEVELOPMENT BUILD - search engines blocked.\n# At go-live set "indexable": true in site.config.json and rebuild.\nUser-agent: *\nDisallow: /\n`);

// Apache / LiteSpeed config for Hostinger
const htaccess = await fs.readFile(path.join(root, 'src/htaccess.conf'), 'utf8');
await fs.writeFile(path.join(OUT, '.htaccess'), (INDEXABLE ? '' : '# DEVELOPMENT BUILD: tell crawlers not to index anything (removed automatically when indexable=true)\n<IfModule mod_headers.c>\nHeader set X-Robots-Tag "noindex, nofollow"\n</IfModule>\n\n') + htaccess);

console.log(`Built ${pages.length} pages, ${galleryKeys.length} gallery photos -> public/`);
if (!INDEXABLE) console.log('\n  *** DEVELOPMENT BUILD: noindex is ON (site.config.json "indexable": false). Flip it at go-live. ***\n');
