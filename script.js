// Raiya Health Network — homepage interactions
(function () {
  const top = document.querySelector('.site-top');

  // Track the fixed nav height (the heroes pad their top by it)
  const syncTopHeight = () => document.documentElement.style.setProperty('--top-h', top.offsetHeight + 'px');
  syncTopHeight();
  window.addEventListener('resize', syncTopHeight);
  if (document.fonts) document.fonts.ready.then(syncTopHeight);

  // Header is transparent over the hero; green with a shadow once the page scrolls
  const onScroll = () => top.classList.toggle('scrolled', window.scrollY > 10);
  onScroll();
  window.addEventListener('scroll', onScroll, { passive: true });

  // Mobile menu
  const toggle = document.querySelector('.menu-toggle');
  const links = document.querySelector('.nav-links');
  toggle.addEventListener('click', () => {
    const open = links.classList.toggle('open');
    toggle.setAttribute('aria-expanded', open);
    top.classList.toggle('menu-open', open);
  });
  links.querySelectorAll('a').forEach(a => a.addEventListener('click', () => {
    links.classList.remove('open');
    toggle.setAttribute('aria-expanded', 'false');
    top.classList.remove('menu-open');
  }));

  // FAQ: only one open at a time
  const faqs = document.querySelectorAll('.faq-list details');
  faqs.forEach(d => d.addEventListener('toggle', () => {
    if (d.open) faqs.forEach(o => { if (o !== d) o.open = false; });
  }));

  const emailOk = v => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v.trim());
  const note = (el, msg, ok) => { el.textContent = msg; el.className = 'form-note ' + (ok ? 'ok' : 'err'); };

  // About page: highlight the section-bar link for the section in view
  const secLinks = document.querySelectorAll('.section-nav a');
  if (secLinks.length && 'IntersectionObserver' in window) {
    const byId = {};
    secLinks.forEach(a => { byId[a.getAttribute('href').slice(1)] = a; });
    const so = new IntersectionObserver(entries => entries.forEach(en => {
      if (!en.isIntersecting) return;
      secLinks.forEach(a => a.classList.remove('current'));
      const a = byId[en.target.id];
      if (a) {
        a.classList.add('current');
        const bar = a.parentElement; // keep the active chip visible on narrow screens
        bar.scrollTo({ left: a.offsetLeft - (bar.clientWidth - a.offsetWidth) / 2, behavior: 'smooth' });
      }
    }), { rootMargin: '-45% 0px -50% 0px' });
    Object.keys(byId).forEach(id => { const s = document.getElementById(id); if (s) so.observe(s); });
  }

  // About page: hide the section bar once the closing block reaches the top
  const secNav = document.querySelector('.section-nav'), closingSec = document.querySelector('.closing');
  if (secNav && closingSec) {
    const navCheck = () => secNav.classList.toggle('is-gone', closingSec.getBoundingClientRect().top < 180);
    window.addEventListener('scroll', navCheck, { passive: true }); navCheck();
  }

  // Pre-select the "interested as" option from partnership buttons
  const form = document.getElementById('register-form');
  if (form) {
  const setCategory = (value) => {
    const r = form.querySelector(`input[name="category"][value="${value}"]`);
    if (r) r.checked = true;
  };
  document.querySelectorAll('a[data-category]').forEach(a =>
    a.addEventListener('click', () => setCategory(a.dataset.category)));

  // Registration form (front-end only — connect to a backend / form service before launch)
  form.addEventListener('submit', (e) => {
    e.preventDefault();
    if (e.submitter && e.submitter.dataset.category) setCategory(e.submitter.dataset.category);
    let valid = true;
    form.querySelectorAll('input:not([type="radio"]), select').forEach(f => {
      const bad = f.type === 'checkbox' ? !f.checked
        : f.type === 'email' ? !emailOk(f.value)
        : f.required && !f.value.trim();
      (f.type === 'checkbox' ? f.closest('.consent') : f).classList.toggle('invalid', bad);
      if (bad) valid = false;
    });
    const out = form.querySelector('.form-note');
    if (!valid) return note(out, 'Please add your name, a valid email, and tick the consent box.', false);
    const data = Object.fromEntries(new FormData(form));
    console.log('Raiya registration:', data);
    note(out, `Thank you, ${data.name}! You're on the list — we'll be in touch with launch updates.`, true);
    form.reset();
  });
  form.addEventListener('input', e => e.target.classList.remove('invalid'));
  form.addEventListener('change', e => { if (e.target.type === 'checkbox') e.target.closest('.consent').classList.remove('invalid'); });
  }

  // Quick email signup
  document.querySelectorAll('.quick-form').forEach(qf => qf.addEventListener('submit', (e) => {
    e.preventDefault();
    const input = qf.querySelector('input');
    const out = qf.parentElement.querySelector('.form-note');
    if (!emailOk(input.value)) { input.classList.add('invalid'); return note(out, 'Please enter a valid email address.', false); }
    input.classList.remove('invalid');
    note(out, "You're on the list! We'll email you launch updates.", true);
    qf.reset();
  }));

  // Reveal on scroll
  const items = document.querySelectorAll('.section-head, .service-card, .africa-card, .step-card, .mv-card, .audience-card, .join-faq, .register-form, .about-intro, .challenge-tile, .about-answer, .purpose, .contact-details, .ab-head, .network-panel, .ab-question, .timeline li, .name-graphic, .principles div, .founder-card, .founder-story, .founder-message, .founder-quote, .values-grid article, .approach');
  if ('IntersectionObserver' in window) {
    const io = new IntersectionObserver(entries => entries.forEach(en => {
      if (en.isIntersecting) { en.target.classList.add('in'); io.unobserve(en.target); }
    }), { threshold: 0.12 });
    items.forEach(el => { el.classList.add('reveal'); io.observe(el); });
  }

  document.getElementById('year').textContent = new Date().getFullYear();
})();
