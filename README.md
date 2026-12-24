# KOURA Software Solutions — website

Static site. No build step, no framework, no dependencies. Upload the folder as-is.

## Files

- `index.html` — English page (LTR)
- `ar.html` — Arabic page (RTL)
- `assets/css/style.css` — all styles
- `assets/js/main.js` — mobile menu, scroll reveal, nav highlight (optional; the site works without it)
- `assets/fonts/` — Archivo (Latin display/body) and Almarai (Arabic), self-hosted
- `assets/img/` — logo files, Qoura logo, `og.png` (social preview)

## Before publishing

1. **Hosting**: GitHub Pages, Netlify, Cloudflare Pages or any static host. Drop the folder in; `index.html` is the homepage.
2. **Domain**: point the domain at the host, then update the `og:image` and add a `canonical` tag with the real address.
3. **Links**: WhatsApp `https://wa.me/201145237482`, email `koura.software@gmail.com`, Qoura `https://koura-dev.github.io/qoura-site/#features`. All are plain `href`s in both HTML files.

## Editing content

Text lives directly in the HTML. The English and Arabic pages are separate files, so any change has to be made twice, once per file, in the same section.

Colours and type are CSS variables at the top of `style.css` (`--ink`, `--orange`, `--paper`, `--display`, `--body`).

## What is not on the site

No invented case studies, no client logos, no testimonials. The work section lists one project, Qoura, because it is the only one.
