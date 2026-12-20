(() => {
  const menu = document.querySelector('#menu-toggle');
  const nav = document.querySelector('#nav');
  menu.addEventListener('click', () => {
    const open = nav.classList.toggle('open');
    menu.setAttribute('aria-expanded', String(open));
    menu.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
    menu.textContent = open ? '×' : '☰';
  });
  nav.querySelectorAll('a').forEach(link => link.addEventListener('click', () => {
    nav.classList.remove('open');
    menu.setAttribute('aria-expanded', 'false');
    menu.setAttribute('aria-label', 'Open menu');
    menu.textContent = '☰';
  }));

  const form = document.querySelector('#digital-form');
  if (!form) return;

  // Service pages link to /?service=<slug>#contact; pre-select that service.
  const slug = text => text.toLowerCase().replace(/&/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
  const wanted = new URLSearchParams(location.search).get('service');
  if (wanted) {
    const option = [...form.elements.service.options].find(o => o.value && slug(o.value) === wanted);
    if (option) form.elements.service.value = option.value;
  }

  const enquiryText = () => {
    const data = new FormData(form);
    return [
      `Name: ${data.get('name')}`,
      `Company: ${data.get('company') || 'Not provided'}`,
      `Email: ${data.get('email')}`,
      `Phone: ${data.get('phone') || 'Not provided'}`,
      `Service: ${data.get('service') || 'Not specified'}`,
      '',
      'Message:',
      data.get('message') || 'Please contact me to discuss.'
    ].join('\n');
  };

  form.addEventListener('submit', event => {
    event.preventDefault();
    const subject = `Digital & IT enquiry — ${form.elements.service.value || 'New conversation'}`;
    window.location.href = `mailto:info@scripnix.com?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(enquiryText())}`;
  });

  const waSend = document.querySelector('#wa-send');
  if (waSend) waSend.addEventListener('click', () => {
    if (!form.reportValidity()) return;
    const text = `New enquiry from digital.scripnix.com\n${enquiryText()}`;
    window.open(`https://wa.me/919205004912?text=${encodeURIComponent(text)}`, '_blank', 'noopener');
  });
})();

