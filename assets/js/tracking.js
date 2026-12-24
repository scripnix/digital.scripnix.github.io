// Analytics cookie rules and enquiry tracking, loaded in the <head> of every page.
// It must run before the Google Tag Manager script, so keep it above that tag and never add async or defer.
window.dataLayer = window.dataLayer || [];
function gtag() { dataLayer.push(arguments); }
// Holds Clarity commands until Tag Manager loads Clarity.
window.clarity = window.clarity || function () { (window.clarity.q = window.clarity.q || []).push(arguments); };

(() => {
  // There is no cookie banner. Visitors in the EU/EEA and their separately coded territories, the UK and Switzerland
  // cannot agree to cookies, so Google Analytics and Clarity run without cookies there.
  const NO_COOKIE_REGIONS = [
    'AT', 'BE', 'BG', 'HR', 'CY', 'CZ', 'DK', 'EE', 'FI', 'FR', 'DE', 'GR', 'HU', 'IE', 'IT', 'LV', 'LT', 'LU',
    'MT', 'NL', 'PL', 'PT', 'RO', 'SK', 'SI', 'ES', 'SE', 'IS', 'LI', 'NO', 'AX', 'GF', 'GP', 'MF', 'MQ', 'RE', 'YT',
    'GB', 'CH'
  ];
  gtag('consent', 'default', {
    ad_storage: 'denied',
    ad_user_data: 'denied',
    ad_personalization: 'denied',
    analytics_storage: 'denied',
    region: NO_COOKIE_REGIONS
  });
  gtag('js', new Date());

  // Tell Clarity directly: in testing it did not pick up Google's consent signal.
  const setClarityCookies = value => window.clarity('consentv2', { ad_Storage: 'denied', analytics_Storage: value });
  const europeanTimeZone = /^(Europe|Atlantic\/(Reykjavik|Canary|Madeira|Azores|Faroe))/.test(Intl.DateTimeFormat().resolvedOptions().timeZone || '');
  if (europeanTimeZone) setClarityCookies('denied');
  // Cloudflare reports the visitor's country. If that fails, the time zone decides.
  fetch('/cdn-cgi/trace').then(response => response.ok ? response.text() : '').then(text => {
    const country = text.match(/^loc=([A-Z]{2})$/m)?.[1];
    if (!country || country === 'XX') return;
    if (NO_COOKIE_REGIONS.includes(country)) setClarityCookies('denied');
    else if (europeanTimeZone) setClarityCookies('granted');
  }).catch(() => { /* the time zone decides */ });

  // Enquiry events. Never send what a visitor typed (name, email, phone, message) to Analytics.
  const placeOf = link => {
    if (link.matches('.wa-float')) return 'floating button';
    if (link.closest('.utility')) return 'top bar';
    if (link.closest('.footer')) return 'footer';
    if (link.closest('#contact')) return 'contact section';
    return 'page';
  };
  const eventFor = href => {
    if (/^https:\/\/(wa\.me|api\.whatsapp\.com)\//i.test(href)) return 'whatsapp_click';
    if (/^tel:/i.test(href)) return 'phone_click';
    if (/^mailto:/i.test(href)) return 'email_click';
    return null;
  };
  // Page views, scrolls, outbound links, downloads and form starts come from Analytics' own enhanced measurement.
  const labelOf = element => element.textContent.replace(/[↗↘↓]/g, '').replace(/\s+/g, ' ').trim().slice(0, 100);
  document.addEventListener('click', event => {
    const link = event.target.closest?.('a[href]');
    if (!link) return;
    const contact = eventFor(link.href);
    if (contact) {
      gtag('event', contact, { link_location: placeOf(link) });
    } else if (link.matches('.button, .quote-top, .text-link')) {
      gtag('event', 'cta_click', { link_text: labelOf(link), link_location: link.matches('.quote-top') ? 'header' : placeOf(link) });
    } else if (link.pathname.startsWith('/services/')) {
      gtag('event', 'service_click', { link_text: labelOf(link), link_location: link.closest('.site-links') ? 'footer links' : link.closest('.related') ? 'other services' : placeOf(link) });
    } else if (link.closest('.header, .crumbs, .footer')) {
      gtag('event', 'menu_click', { link_text: link.matches('.brand') ? 'Logo' : labelOf(link), link_location: link.closest('.crumbs') ? 'breadcrumb' : link.closest('.footer') ? 'footer' : 'header' });
    }
  });
  document.addEventListener('toggle', event => {
    if (event.target.open && event.target.matches?.('.faq details')) {
      gtag('event', 'faq_open', { question: labelOf(event.target.querySelector('summary')) });
    }
  }, true);
  document.addEventListener('submit', event => {
    if (event.target.id !== 'digital-form') return;
    gtag('event', 'generate_lead', {
      method: 'whatsapp_form',
      service: event.target.elements.service.value || 'Not specified'
    });
  });
})();
