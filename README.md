# Scripnix Digital

The root page is the Scripnix Digital & IT website. It introduces digital marketing, customer engagement, automation, cloud, AI, IT consulting and an enquiry form.

## Run locally

Run `node server.js` from this folder and open `http://127.0.0.1:8080`.

No Node.js? Run `python3 -m http.server 8080 --bind 127.0.0.1` from this folder instead. It serves the same pages, but a missing page shows Python's plain error instead of `404.html`.

The enquiry form opens WhatsApp with the visitor’s details prefilled. Product, service and contact details should be checked before launch.

## SEO files

- `robots.txt` and `sitemap.xml` point search engines at https://digital.scripnix.com/. Update `<lastmod>` in the sitemap when the page changes, and add a `<url>` for every new page.
- The homepage's `<head>` holds the canonical URL, social sharing tags (Open Graph / Twitter) and the business details as JSON-LD structured data. Keep the email, phone and services there in step with the page.
- `2e740db8eb3f87422dc9eaa6f88aee59.txt` is the IndexNow key file. It lets us tell Bing about changed pages straight away. Keep it in the root folder, and don't rename it or change its contents. The key is public by design, not a password.
- `.github/workflows/indexnow.yml` runs `tools/indexnow.py` after every push to `main`. It waits until the site is live, then sends the pages whose `index.html` changed to IndexNow. To send every page in the sitemap, open Actions > IndexNow on GitHub and choose "Run workflow". A failed run doesn't affect the site.
- Shared stylesheet and script: `assets/css/site.css` and `assets/js/site.js`, used by every page.
- Logo: `assets/img/logo.png` (header and footer), `assets/img/logo-512.png` (structured data). Icons: `favicon.ico`, `assets/img/icon-192.png`, `apple-touch-icon.png`. Share image: `assets/og-image.png` (1200×630). When you replace it, raise the `?v=` number on its `og:image` and `twitter:image` URLs on every page, so WhatsApp, LinkedIn and others fetch the new one.

## Service pages

Each service has its own page under `services/<name>/index.html` (for example `services/cloud-infrastructure/`). They are plain HTML: edit them directly. When you add, rename or remove one, also update:

- the service card links and the "SERVICES" link row above the footer in `index.html` (the same row appears on every service page),
- the "Other services" list on each service page,
- `sitemap.xml` and the `url` of that service in the homepage's JSON-LD.

"Talk to our team" links use `/?service=<name>#contact`, which pre-selects the service in the enquiry form.

## Analytics and cookies

- `assets/js/tracking.js` loads in every page's `<head>`, just above the Google Tag Manager script (`GTM-NPD7ZDNB`). Keep that order: the cookie rules have to be set before the tag runs. Raise its `?v=` number on every page when you change it.
- There is no cookie banner. For visitors in the EU/EEA, UK and Switzerland, `tracking.js` keeps Google Analytics and Microsoft Clarity cookies off. Everyone else is tracked normally.
- `whatsapp_click`, `phone_click` and `email_click` (with `link_location`) are sent by Tag Manager, not the website code. Don't add them to `tracking.js`, or clicks will be counted twice.
- `tracking.js` sends `generate_lead` when the enquiry form opens WhatsApp (with `method` and `service`).
- Browsing events: `cta_click`, `service_click` and `menu_click` (with `link_text` and `link_location`), and `faq_open` (with `question`). Page views, scrolls, outbound clicks, downloads and form starts come from Analytics' enhanced measurement, so don't add them here.
- Never add names, emails, phone numbers or messages to an event.
