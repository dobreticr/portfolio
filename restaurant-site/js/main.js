/* EMBER Restaurant JS */
'use strict';

/* ---- Sticky header ---- */
(function() {
  const header = document.getElementById('site-header');
  if (!header) return;
  let ticking = false;
  window.addEventListener('scroll', () => {
    if (!ticking) {
      requestAnimationFrame(() => {
        header.classList.toggle('scrolled', window.scrollY > 60);
        ticking = false;
      });
      ticking = true;
    }
  }, { passive: true });
})();

/* ---- Mobile nav ---- */
(function() {
  const toggle = document.getElementById('nav-toggle');
  const nav    = document.getElementById('main-nav');
  if (!toggle || !nav) return;

  const backdrop = document.createElement('div');
  backdrop.style.cssText = 'position:fixed;inset:0;background:rgba(0,0,0,.6);z-index:998;opacity:0;pointer-events:none;transition:opacity .3s ease;';
  document.body.appendChild(backdrop);

  function open() {
    nav.classList.add('open');
    toggle.classList.add('open');
    backdrop.style.opacity = '1';
    backdrop.style.pointerEvents = 'all';
    toggle.setAttribute('aria-expanded', 'true');
    document.body.style.overflow = 'hidden';
  }
  function close() {
    nav.classList.remove('open');
    toggle.classList.remove('open');
    backdrop.style.opacity = '0';
    backdrop.style.pointerEvents = 'none';
    toggle.setAttribute('aria-expanded', 'false');
    document.body.style.overflow = '';
  }
  toggle.addEventListener('click', () => nav.classList.contains('open') ? close() : open());
  backdrop.addEventListener('click', close);
  nav.querySelectorAll('.nav-link, .nav-cta').forEach(l => l.addEventListener('click', close));
  document.addEventListener('keydown', e => { if (e.key === 'Escape') close(); });
  window.matchMedia('(min-width: 769px)').addEventListener('change', e => { if (e.matches) close(); });
})();

/* ---- Menu tabs ---- */
(function() {
  const tablist  = document.getElementById('menu-tabs');
  const tabBtns  = tablist ? [...tablist.querySelectorAll('.tab-btn')] : [];
  const panels   = [...document.querySelectorAll('.tab-panel')];
  const indicator = tablist ? tablist.querySelector('.tab-indicator') : null;
  if (!tabBtns.length) return;

  function moveIndicator(btn) {
    if (!indicator || !tablist) return;
    const tr = tablist.getBoundingClientRect();
    const br = btn.getBoundingClientRect();
    indicator.style.left  = (br.left - tr.left + tablist.scrollLeft) + 'px';
    indicator.style.width = br.width + 'px';
  }

  function activate(btn) {
    const tab = btn.dataset.tab;
    tabBtns.forEach(b => { b.classList.remove('active'); b.setAttribute('aria-selected', 'false'); });
    btn.classList.add('active'); btn.setAttribute('aria-selected', 'true');
    moveIndicator(btn);
    panels.forEach(p => {
      const match = p.id === 'tab-' + tab;
      p.classList.toggle('active', match);
      match ? p.removeAttribute('hidden') : p.setAttribute('hidden', '');
      if (match) {
        p.querySelectorAll('.reveal:not(.revealed)').forEach(el => setTimeout(() => el.classList.add('revealed'), 20));
      }
    });
  }

  tabBtns.forEach((btn, i) => {
    btn.addEventListener('click', () => activate(btn));
    btn.addEventListener('keydown', e => {
      if (e.key === 'ArrowRight') { e.preventDefault(); tabBtns[(i+1)%tabBtns.length].focus(); activate(tabBtns[(i+1)%tabBtns.length]); }
      if (e.key === 'ArrowLeft')  { e.preventDefault(); tabBtns[(i-1+tabBtns.length)%tabBtns.length].focus(); activate(tabBtns[(i-1+tabBtns.length)%tabBtns.length]); }
    });
  });

  requestAnimationFrame(() => {
    const active = tabBtns.find(b => b.classList.contains('active')) || tabBtns[0];
    if (active) moveIndicator(active);
  });
  window.addEventListener('resize', () => {
    const a = tabBtns.find(b => b.classList.contains('active'));
    if (a) moveIndicator(a);
  }, { passive: true });
})();

/* ---- Scroll reveal ---- */
(function() {
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    document.querySelectorAll('.reveal').forEach(el => el.classList.add('revealed'));
    return;
  }
  const obs = new IntersectionObserver(entries => {
    entries.forEach(e => { if (e.isIntersecting) { e.target.classList.add('revealed'); obs.unobserve(e.target); } });
  }, { threshold: 0.1, rootMargin: '0px 0px -40px 0px' });
  document.querySelectorAll('.reveal').forEach(el => obs.observe(el));

  // Hero reveals immediately
  document.querySelectorAll('.hero .reveal').forEach((el, i) => {
    setTimeout(() => el.classList.add('revealed'), 100 + i * 80);
  });
})();

/* ---- Reservation form ---- */
(function() {
  const form     = document.getElementById('reservation-form');
  const success  = document.getElementById('form-success');
  const newBtn   = document.getElementById('new-reservation-btn');
  const submitBtn = document.getElementById('res-submit');
  if (!form) return;

  const dateInput = document.getElementById('res-date');
  if (dateInput) dateInput.min = new Date().toISOString().split('T')[0];

  const validators = {
    'res-name':  v => v.trim().length >= 2 ? '' : 'Please enter your full name.',
    'res-email': v => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v.trim()) ? '' : 'Please enter a valid email.',
    'res-phone': v => /^[\d\s+\-()]{7,20}$/.test(v.trim()) ? '' : 'Please enter a valid phone number.',
    'res-party': v => v ? '' : 'Please select a party size.',
    'res-date':  v => { if (!v) return 'Please select a date.'; const d = new Date(v+'T00:00:00'); const t = new Date(); t.setHours(0,0,0,0); return d < t ? 'Please select a future date.' : ''; },
    'res-time':  v => v ? '' : 'Please select a time.',
  };

  function showError(id, msg) {
    const input = document.getElementById(id);
    const err   = document.getElementById('err-' + id.replace('res-',''));
    if (!input || !err) return;
    err.textContent = msg;
    input.style.borderColor = msg ? 'var(--red)' : '';
  }
  function validate(id) {
    const input = document.getElementById(id);
    if (!input || !validators[id]) return true;
    const msg = validators[id](input.value);
    showError(id, msg);
    return !msg;
  }

  Object.keys(validators).forEach(id => {
    const input = document.getElementById(id);
    if (!input) return;
    input.addEventListener('blur', () => validate(id));
    input.addEventListener('input', () => { if (input.style.borderColor) validate(id); });
  });

  form.addEventListener('submit', e => {
    e.preventDefault();
    let allValid = Object.keys(validators).every(id => validate(id));
    if (!allValid) { form.querySelector('[style*="red"], [id^="err"]:not(:empty)')?.focus(); return; }

    submitBtn.textContent = 'Sending…';
    submitBtn.disabled = true;
    setTimeout(() => {
      submitBtn.textContent = 'Confirm Reservation';
      submitBtn.disabled = false;
      form.hidden = true;
      if (success) { success.hidden = false; }
    }, 1400);
  });

  newBtn?.addEventListener('click', () => {
    form.reset();
    Object.keys(validators).forEach(id => showError(id, ''));
    if (success) success.hidden = true;
    form.hidden = false;
    form.querySelector('input')?.focus();
  });
})();

/* ---- Smooth scroll ---- */
document.addEventListener('click', e => {
  const link = e.target.closest('a[href^="#"]');
  if (!link) return;
  const hash = link.getAttribute('href');
  const target = hash === '#' ? null : document.querySelector(hash);
  e.preventDefault();
  if (!target) { window.scrollTo({ top: 0, behavior: 'smooth' }); return; }
  const headerH = parseInt(getComputedStyle(document.documentElement).getPropertyValue('--header-h')) || 72;
  window.scrollTo({ top: target.getBoundingClientRect().top + window.scrollY - headerH, behavior: 'smooth' });
});

/* ---- Back to top ---- */
(function() {
  const btn = document.getElementById('back-to-top');
  if (!btn) return;
  window.addEventListener('scroll', () => { btn.hidden = window.scrollY <= 600; }, { passive: true });
  btn.addEventListener('click', () => window.scrollTo({ top: 0, behavior: 'smooth' }));
})();

/* ---- Footer year ---- */
const yearEl = document.getElementById('footer-year');
if (yearEl) yearEl.textContent = new Date().getFullYear();

/* ---- Scroll-spy ---- */
(function() {
  const sections = [...document.querySelectorAll('section[id]')];
  const navLinks = [...document.querySelectorAll('.nav-link')];
  if (!sections.length) return;
  const obs = new IntersectionObserver(entries => {
    entries.forEach(e => {
      if (e.isIntersecting) {
        navLinks.forEach(l => l.classList.toggle('active', l.getAttribute('href') === '#' + e.target.id));
      }
    });
  }, { rootMargin: '-80px 0px -55% 0px', threshold: 0 });
  sections.forEach(s => obs.observe(s));
})();
