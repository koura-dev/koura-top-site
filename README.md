# koura.top — KOURA Software Solutions website

Static site for [koura.top](https://koura.top): Arabic and English pages, no framework, no build
step for the site itself. Every page is a plain `index.html` served as-is. The only dev dependency
is Playwright, used by the layout tests.

## Pages

The site is two mirrored trees. Arabic lives under `/ar/` (the root redirects there), English under
`/en/`; each language has the same set of pages.

| Path | Page |
| --- | --- |
| `index.html` | Home |
| `custom-software/` | Custom software |
| `gym-management-app/` | Gym management software |
| `maintenance-support/` | Maintenance and support |
| `mobile-apps/` | Mobile apps |
| `qoura/` | Qoura, the gym product |
| `ui-ux-design/` | UI/UX design |
| `web-development/` | Web development |
| `blog/` | Blog index and the three articles under it |
| `founder/` | CEO page |
| `privacy/`, `terms/` | Legal pages |

`404.html` and `offline.html` sit at the root.

Every page is self-contained: its own `<head>`, meta tags, JSON-LD and copy. A change to shared
markup (header, drawer, footer) has to be made in every page file, in both languages.

## Shared assets

- `assets/css/style.css` — all styles. Design tokens are CSS variables at the top (`--ink`,
  `--orange`, `--paper`, `--display`, `--body`).
- `assets/js/main.js` — progressive enhancement: burger menu, copy-email buttons, scroll reveal,
  nav highlighting. **Every page with a `.burger` element must load this file**, or the mobile menu
  stays dead. The tests enforce it.
- `assets/js/pwa.js` — registers the service worker.
- `sw.js` — service worker. `VERSION` names the cache; bump it whenever the site is published so
  returning visitors get a fresh copy.
- `assets/fonts/` — Archivo (Latin display/body) and Almarai (Arabic), self-hosted.
- `assets/img/` — logo files, Qoura screenshots, payment icons, `og.png`.
- `_headers`, `_redirects`, `_worker.js` — Cloudflare Pages rules: CSP, legacy redirects, crawler
  headers.
- `manifest-en.webmanifest`, `manifest-ar.webmanifest` — PWA manifests.
- `sitemap.xml`, `robots.txt`, `llms.txt` — crawler files.

### Version stamps

CSS and JS are referenced with a `?v=` query string (`style.css?v=26`, `main.js?v=26`). After
changing either file, raise the number in every page that references it and bump `VERSION` in
`sw.js`, so browsers and the service worker do not serve the old build.

## Running it locally

Any static server works, for example:

```bash
python3 -m http.server 4173
# then open http://127.0.0.1:4173/en/
```

## Tests

Playwright checks the two things that break silently on this site: the mobile menu and the hero
layout at narrow widths.

```bash
npm install
npx playwright install chromium
npm test
```

The suite in `tests/mobile-nav-overflow.spec.mjs` covers:

- every page that ships a `.burger` element references `main.js`;
- the burger opens and closes the drawer at 360px, on every page that has one;
- no horizontal overflow at 360px and 1366px on the six service pages in both languages;
- the hero heading stays inside its column and clear of the K mark at 360px and 1366px on every
  page with a hero.

`tests/server.mjs` is a small static server the suite starts on port 4173.

## Layout notes worth keeping

- The hero copy column is a CSS container (`container-type: inline-size`) and the hero heading is
  sized in `cqi`, not only in `vw`. The display face is wide: a word such as "Management" is about
  8.3em, so a viewport-sized heading runs past its column and under the K mark. Sizing the heading
  from its own column keeps that from happening at any width.
- Grid tracks that hold text use `minmax(0, 1fr)` plus `min-width: 0` on the children, so a long
  word cannot widen a track past the viewport.
- Do not paper over overflow with `overflow-x: hidden`; fix the element that is too wide.

## Editing content

Copy lives directly in the HTML, in both language trees. Colours and type are CSS variables at the
top of `style.css`.

## What is not on the site

No invented case studies, no client logos, no testimonials, no founder photo. The work section lists
the company's own projects: Qoura and the Smile Up clinic site. The company name stays "KOURA" in
Latin letters in both languages.
