// Analytics consent and enquiry tracking, loaded in the <head> of every page.
// It must run before the Google Tag Manager script, so keep it above that tag and never add async or defer.
window.dataLayer = window.dataLayer || [];
function gtag() { dataLayer.push(arguments); }

(() => {
  // EU/EEA countries and their separately coded territories, plus the UK and Switzerland.
  const CONSENT_REGIONS = [
    'AT', 'BE', 'BG', 'HR', 'CY', 'CZ', 'DK', 'EE', 'FI', 'FR', 'DE', 'GR', 'HU', 'IE', 'IT', 'LV', 'LT', 'LU',
    'MT', 'NL', 'PL', 'PT', 'RO', 'SK', 'SI', 'ES', 'SE', 'IS', 'LI', 'NO', 'AX', 'GF', 'GP', 'MF', 'MQ', 'RE', 'YT',
    'GB', 'CH'
  ];
  const KEY = 'analytics-consent'; // 'granted' or 'denied'
  const readChoice = () => { try { return localStorage.getItem(KEY); } catch { return null; } };
  const saveChoice = value => { try { localStorage.setItem(KEY, value); } catch { /* storage blocked: ask again next time */ } };

  // Visitors in these regions get no analytics or advertising cookies until they accept.
  gtag('consent', 'default', {
    ad_storage: 'denied',
    ad_user_data: 'denied',
    ad_personalization: 'denied',
    analytics_storage: 'denied',
    region: CONSENT_REGIONS
  });
  const applyChoice = value => gtag('consent', 'update', { analytics_storage: value });
  const saved = readChoice();
  if (saved === 'granted' || saved === 'denied') applyChoice(saved);
  gtag('js', new Date());

  // Cloudflare reports the visitor's country. If that fails, fall back to the device's time zone.
  const needsConsent = async () => {
    try {
      const response = await fetch('/cdn-cgi/trace');
      const country = response.ok && (await response.text()).match(/^loc=([A-Z]{2})$/m)?.[1];
      if (country && country !== 'XX') return CONSENT_REGIONS.includes(country);
    } catch { /* use the fallback */ }
    return /^(Europe|Atlantic\/(Reykjavik|Canary|Madeira|Azores|Faroe))/.test(Intl.DateTimeFormat().resolvedOptions().timeZone || '');
  };

  const removeAnalyticsCookies = () => {
    const parts = location.hostname.split('.');
    document.cookie.split('; ').map(c => c.split('=')[0]).filter(name => /^_ga(_|$)/.test(name)).forEach(name => {
      document.cookie = `${name}=; Max-Age=0; path=/`;
      for (let i = 0; i < parts.length - 1; i++) {
        document.cookie = `${name}=; Max-Age=0; path=/; domain=.${parts.slice(i).join('.')}`;
      }
    });
  };

  const showBanner = () => {
    if (document.querySelector('.consent')) return;
    const banner = document.createElement('section');
    banner.className = 'consent';
    banner.setAttribute('aria-label', 'Cookie choices');
    banner.innerHTML = '<p>May we use Google Analytics cookies to see how visitors use this site? If you decline, no analytics cookies are set, and Google receives only limited, cookie-free signals. You can change your choice under “Cookie settings” at the bottom of the page.</p>'
      + '<div><button type="button" data-choice="denied">Decline</button><button type="button" data-choice="granted">Accept</button></div>';
    banner.addEventListener('click', event => {
      const choice = event.target.closest('button')?.dataset.choice;
      if (!choice) return;
      saveChoice(choice);
      applyChoice(choice);
      if (choice === 'denied') removeAnalyticsCookies();
      banner.remove();
    });
    document.body.append(banner);
  };

  const setUpConsent = async () => {
    if (!saved && !(await needsConsent())) return;
    const settings = document.createElement('button');
    settings.type = 'button';
    settings.className = 'consent-settings';
    settings.textContent = 'Cookie settings';
    settings.addEventListener('click', showBanner);
    document.querySelector('.footer')?.lastElementChild.before(settings);
    if (!saved) showBanner();
  };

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

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', setUpConsent);
  else setUpConsent();
})();
