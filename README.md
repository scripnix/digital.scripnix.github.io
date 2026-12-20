# Scripnix Digital

The root page is the Scripnix Digital & IT website. It introduces digital marketing, cloud, AI, IT consulting, software automation, data services and an enquiry form.

## Run locally

Run `node server.js` from this folder and open `http://127.0.0.1:8080`.

The enquiry form opens an email to `info@scripnix.com`. Product, service and contact details should be checked before launch.

## SEO files

- `robots.txt` and `sitemap.xml` point search engines at https://digital.scripnix.com/. Update `<lastmod>` in the sitemap when the page changes, and add a `<url>` for every new page.
- The homepage's `<head>` holds the canonical URL, social sharing tags (Open Graph / Twitter) and the business details as JSON-LD structured data. Keep the email, phone and services there in step with the page.
- Shared stylesheet and script: `assets/css/site.css` and `assets/js/site.js`, used by every page.
- Logo: `assets/img/logo.png` (header and footer), `assets/img/logo-512.png` (structured data). Icons: `favicon.ico`, `assets/img/icon-192.png`, `apple-touch-icon.png`. Share image: `assets/og-image.png` (1200×630).

## Service pages

Each service has its own page under `services/<name>/index.html` (for example `services/cloud-infrastructure/`). They are plain HTML: edit them directly. When you add, rename or remove one, also update:

- the service card links and the "SERVICES" link row above the footer in `index.html` (the same row appears on every service page),
- the "Other services" list on each service page,
- `sitemap.xml` and the `url` of that service in the homepage's JSON-LD.

"Talk to our team" links use `/?service=<name>#contact`, which pre-selects the service in the enquiry form.
