# Full Moon Balloons website

A new static website for **Full Moon Balloons** (bespoke balloon arrangements, Gornal, Dudley), built to replace the WordPress site at <https://fullmoonballoons.uk>. Built by AgentEngines.

> **This repository is currently a DEVELOPMENT build.** Every page carries `noindex`, `robots.txt` blocks crawlers and `.htaccess` sends `X-Robots-Tag: noindex`. That is all controlled by **one switch**: `"indexable"` in [`site.config.json`](site.config.json). See the [go-live checklist](#go-live-checklist). Do not point the real domain at this site without flipping it.

## Stack

- Plain HTML, one CSS file and one small vanilla JS file (mobile menu, gallery lightbox, enquiry form). No runtime framework, no tracking, no cookies, no third-party requests.
- A ~300-line Node build script (`scripts/build.mjs`) renders the pages from `scripts/content.mjs` into `public/`.
- Images: every photo from the old site is kept untouched in `originals/` (except six Facebook post screenshots and the "Like us on Facebook" badge, removed on 9 Dec 2026 at Gary's request). `scripts/images.mjs` (uses `sharp`) creates web versions in `assets/img/` (JPEG + WebP, 480px WebP for small screens) and `manifest.json` with real width/height and alt text.
- Fonts are self-hosted (Cormorant Garamond upright for the display headings and the "My story" passage, and Montserrat for body text; all SIL Open Font Licence). On this branch the headings use Cormorant Garamond upright at weight 400, the option the customer chose on 13 Dec 2026, a preview of the customer's request for a version that is "not italic with the thin sleeker text". Heading history: Lobster Two italic, the same family the old site used, until 11 Dec 2026, when the customer asked for a more sophisticated, elegant heading font (Cormorant Garamond italic semi-bold); on 12 Dec 2026 the customer asked for headings that are "a lot more italic", matching a Great Vibes sample, so Great Vibes replaced it for the headings. Later on 12 Dec 2026 the customer asked for a version that is "not italic with the thin sleeker text", so this branch previews upright Cormorant Garamond headings; on 13 Dec 2026 the customer chose the upright Cormorant Garamond 400 option. Later on 13 Dec 2026 the customer asked to keep Great Vibes on the homepage hero banner only, but on 14 Dec 2026 they changed their mind again and asked for upright Cormorant Garamond 400 on all headings on all pages, including the homepage hero title, so that is what this branch now shows.

## Pages (URLs unchanged from the WordPress site)

| URL | Content |
| --- | --- |
| `/` | Hero, About us, My story, What we create, features, reviews, recent work, contact |
| `/services/` | Birthdays, Occasion Events, Commercial Events |
| `/gallery/` | All 87 product photos from the old site with a lightbox |
| `/reviews/` | All 35 customer testimonials from the old Reviews page |
| `/contact-us/` | Initial enquiry form (opens the visitor's email app), email, phone, address |
| `/privacy-policy/` | The client's existing privacy policy, as published |
| `/404.html` | Not-found page |

Plus `sitemap.xml` (with image entries), `robots.txt`, `site.webmanifest`, favicon set, `.htaccess`.

## Build and preview

```bash
npm install          # only needed for `npm run images`
npm run build        # writes public/
npm run serve        # http://localhost:4321
```

`npm run images` only needs re-running if files in `originals/` change.

## Deploy (Hostinger web/cloud hosting)

Upload the **contents of `public/`** (including the hidden `.htaccess`) to the website's `public_html`. The development copy is on a Hostinger temporary domain (see the PR/hand-over notes for the URL).

## Brand

Colours come from the old site's Elementor kit: night `#0A0A0A`, ink `#010708`, paper `#F9FBFC`, silver `#A6AFB3`, mist grey `#ADADAD` (logo background) and ruby accent `#B92B2B` (buttons). The logo is the original Full Moon Balloons logo; `logo-white.png` is the same lettering with the grey background removed so it sits on the dark header.

## Go-live checklist

Needs Gary's/the client's yes before each step.

1. **Flip the switch:** in `site.config.json` set `"indexable": true`.
2. `npm run build && npm run check:golive` — must print "Go-live check passed". This removes the noindex meta tags, the `X-Robots-Tag` header and the `Disallow: /` robots rule, and adds the sitemap to `robots.txt`.
3. Commit, push, and upload the new `public/` to the live website on Hostinger.
4. **Domain:** in hPanel add `fullmoonballoons.uk` to this website (or connect it as the site's domain), then change DNS for `fullmoonballoons.uk` and `www` to Hostinger (A/CNAME records shown in hPanel, or switch nameservers). The current WordPress site keeps running until DNS changes, so there is no downtime. Keep any existing MX/email records if the domain has email.
5. Turn on the free SSL certificate for the domain in hPanel and check `http://` and `www.` both redirect to `https://fullmoonballoons.uk/` (`.htaccess` already does this).
6. **Google Search Console:** the old site's verification tag was a Jetpack meta tag (`google-site-verification`). Verify the domain with a DNS TXT record instead (or add the tag to `layout()` in `scripts/build.mjs`), then submit `https://fullmoonballoons.uk/sitemap.xml` and request indexing of the home page.
7. Spot-check the redirects below, then retire the WordPress site only after the new one is confirmed live.

## Redirect map (in `src/htaccess.conf`)

All six page URLs are identical, so rankings carry over. Extra redirects:

| Old URL | New |
| --- | --- |
| `/home/` | `/` |
| `/feed/`, `/comments/feed/` | `/` |
| `/sitemap_index.xml`, `/sitemap-1.xml`, `/image-sitemap-1.xml`, `/video-sitemap-1.xml`, `/wp-sitemap.xml` | `/sitemap.xml` |
| `/wp-content/uploads/YYYY/MM/name(-WxH)(-scaled).jpg` | `/assets/img/YYYY/MM/name.jpg` (same photo) |
| any other `/wp-content/uploads/...` | `/gallery/` |

WordPress attachment pages (e.g. `/file-…/`, `/wp-…/`) fall through to the 404 page.

## Content notes

- All wording, reviews and contact details come from the old site; only spelling (UK English) and typos were tidied. Nothing was invented: no prices, stats or new reviews.
- Not carried over: the two sample testimonials on the old Gallery page ("Emma T." and "Tom D.") used the theme's placeholder avatar image and look like template filler, so they were left out.
- Social-media screenshots removed (9 Dec 2026): six Facebook post screenshots showing the post header, captions and Like/Comment/Share bars, plus the "Like us on Facebook" badge image. The Instagram and Facebook buttons in the footer and on the Contact page are kept and link to https://www.instagram.com/fullmoon.balloons/ and https://www.facebook.com/fullmoonballoons.
- The privacy policy is the client's own text. It still mentions comments, cookies, analytics and `privacy@fullmoonballoons.com`, none of which apply to the new site (no comments, cookies or analytics). The client should review and update it.
- The old contact form posted to WordPress. The new form opens the visitor's email app with the enquiry filled in, addressed to `fullmoonballoons@hotmail.com`. A server-side form (e.g. a small PHP mailer on Hostinger) can be added later if wanted.
