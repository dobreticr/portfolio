/* ===========================
   HAVEN — Real Estate JS
   =========================== */

/* ---- Sticky header ---- */
const header = document.getElementById('header');
window.addEventListener('scroll', () => {
  header.classList.toggle('scrolled', window.scrollY > 10);
});

/* ---- Mobile nav ---- */
const hamburger = document.getElementById('hamburger');
const navMenu   = document.getElementById('nav-menu');
const navOverlay = document.getElementById('nav-overlay');

function toggleNav(open) {
  navMenu.classList.toggle('open', open);
  navOverlay.classList.toggle('open', open);
  hamburger.setAttribute('aria-expanded', String(open));
}

hamburger.addEventListener('click', () => toggleNav(!navMenu.classList.contains('open')));
navOverlay.addEventListener('click', () => toggleNav(false));
navMenu.querySelectorAll('.nav__link').forEach(l => l.addEventListener('click', () => toggleNav(false)));

/* ---- Save (heart) buttons ---- */
document.querySelectorAll('.save-btn').forEach(btn => {
  btn.addEventListener('click', (e) => {
    e.stopPropagation();
    btn.classList.toggle('saved');
    const saved = btn.classList.contains('saved');
    btn.setAttribute('aria-label', saved ? 'Unsave property' : 'Save property');
  });
});

/* ---- Filter tabs ---- */
const filterTabs = document.querySelectorAll('.filter-tab');
const listingCards = document.querySelectorAll('.listing-card');

filterTabs.forEach(tab => {
  tab.addEventListener('click', () => {
    filterTabs.forEach(t => t.classList.remove('active'));
    tab.classList.add('active');
    const filter = tab.dataset.filter;
    listingCards.forEach(card => {
      if (filter === 'all' || card.dataset.type === filter) {
        card.classList.remove('hidden');
      } else {
        card.classList.add('hidden');
      }
    });
  });
});

/* ---- Animated counters ---- */
function animateCounter(el) {
  const target   = parseFloat(el.dataset.target);
  const decimal  = el.dataset.decimal ? parseInt(el.dataset.decimal) : 0;
  const duration = 1800;
  const start    = performance.now();

  function step(now) {
    const elapsed  = now - start;
    const progress = Math.min(elapsed / duration, 1);
    const eased    = 1 - Math.pow(1 - progress, 3);
    const value    = target * eased;
    el.textContent = decimal > 0
      ? value.toFixed(decimal)
      : Math.floor(value).toLocaleString();
    if (progress < 1) requestAnimationFrame(step);
  }
  requestAnimationFrame(step);
}

const statsObserver = new IntersectionObserver((entries) => {
  entries.forEach(entry => {
    if (entry.isIntersecting) {
      entry.target.querySelectorAll('[data-target]').forEach(animateCounter);
      statsObserver.unobserve(entry.target);
    }
  });
}, { threshold: 0.4 });

const statsSection = document.querySelector('.stats');
if (statsSection) statsObserver.observe(statsSection);

/* ---- Mortgage Calculator ---- */
const loanInput  = document.getElementById('loan-amount');
const rateInput  = document.getElementById('interest-rate');
const termInput  = document.getElementById('loan-term');
const loanDisp   = document.getElementById('loan-display');
const rateDisp   = document.getElementById('rate-display');
const termDisp   = document.getElementById('term-display');
const paymentOut = document.getElementById('monthly-payment');

function calcMortgage() {
  const P = parseFloat(loanInput.value);
  const r = parseFloat(rateInput.value) / 100 / 12;
  const n = parseFloat(termInput.value) * 12;
  let monthly;
  if (r === 0) {
    monthly = P / n;
  } else {
    monthly = P * r * Math.pow(1 + r, n) / (Math.pow(1 + r, n) - 1);
  }
  loanDisp.textContent  = '$' + Math.round(P).toLocaleString();
  rateDisp.textContent  = parseFloat(rateInput.value).toFixed(1) + '%';
  termDisp.textContent  = termInput.value + ' years';
  paymentOut.textContent = '$' + Math.round(monthly).toLocaleString();
}

if (loanInput) {
  [loanInput, rateInput, termInput].forEach(i => i.addEventListener('input', calcMortgage));
  calcMortgage();
}

/* ---- Scroll reveal ---- */
const revealObserver = new IntersectionObserver((entries) => {
  entries.forEach((entry, i) => {
    if (entry.isIntersecting) {
      const delay = entry.target.closest('.agents__grid, .testimonials__grid, .listings__grid')
        ? Array.from(entry.target.parentElement.children).indexOf(entry.target) * 80
        : 0;
      setTimeout(() => entry.target.classList.add('visible'), delay);
      revealObserver.unobserve(entry.target);
    }
  });
}, { threshold: 0.12 });

document.querySelectorAll('.reveal').forEach(el => revealObserver.observe(el));

/* ---- Contact form ---- */
const contactForm = document.getElementById('contact-form');
if (contactForm) {
  contactForm.addEventListener('submit', (e) => {
    e.preventDefault();
    const name  = document.getElementById('cf-name');
    const email = document.getElementById('cf-email');
    let valid = true;

    [name, email].forEach(field => {
      field.style.borderColor = field.value.trim() ? '' : '#e53e3e';
      if (!field.value.trim()) valid = false;
    });

    if (email.value && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.value)) {
      email.style.borderColor = '#e53e3e';
      valid = false;
    }

    if (valid) {
      const btn = contactForm.querySelector('button[type="submit"]');
      btn.textContent = 'Request Sent! We\'ll be in touch.';
      btn.style.background = '#2d7d5f';
      btn.disabled = true;
      contactForm.reset();
    }
  });
}
