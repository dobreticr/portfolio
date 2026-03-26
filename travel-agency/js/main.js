/* TERRA Travel Agency JS */

/* Header */
const header = document.getElementById('header');
window.addEventListener('scroll', () => header.classList.toggle('scrolled', window.scrollY > 10));

/* Mobile nav */
const hamburger = document.getElementById('hamburger');
const navMenu = document.getElementById('nav-menu');
const navOverlay = document.getElementById('nav-overlay');
function toggleNav(open) {
  navMenu.classList.toggle('open', open);
  navOverlay.classList.toggle('open', open);
  hamburger.setAttribute('aria-expanded', String(open));
}
hamburger.addEventListener('click', () => toggleNav(!navMenu.classList.contains('open')));
navOverlay.addEventListener('click', () => toggleNav(false));
navMenu.querySelectorAll('.nav__link').forEach(l => l.addEventListener('click', () => toggleNav(false)));

/* Particles */
function createParticles() {
  const container = document.getElementById('particles');
  if (!container) return;
  for (let i = 0; i < 18; i++) {
    const p = document.createElement('span');
    p.className = 'particle';
    const size = Math.random() * 8 + 4;
    p.style.cssText = `
      width: ${size}px; height: ${size}px;
      left: ${Math.random() * 100}%;
      animation-duration: ${Math.random() * 12 + 8}s;
      animation-delay: ${Math.random() * 8}s;
      opacity: ${Math.random() * 0.4 + 0.1};
    `;
    container.appendChild(p);
  }
}
createParticles();

/* Trips carousel */
const tripsTrack = document.getElementById('trips-track');
const prevBtn = document.getElementById('prev-btn');
const nextBtn = document.getElementById('next-btn');
let tripOffset = 0;
const visibleCards = () => window.innerWidth <= 768 ? 1 : window.innerWidth <= 1024 ? 2 : 4;
const totalCards = tripsTrack ? tripsTrack.children.length : 0;

function updateCarousel() {
  const vc = visibleCards();
  const maxOffset = totalCards - vc;
  tripOffset = Math.max(0, Math.min(tripOffset, maxOffset));
  const cardWidth = tripsTrack.children[0]?.offsetWidth || 0;
  const gap = 24;
  tripsTrack.style.transform = `translateX(-${tripOffset * (cardWidth + gap)}px)`;
}

prevBtn?.addEventListener('click', () => { tripOffset = Math.max(0, tripOffset - 1); updateCarousel(); });
nextBtn?.addEventListener('click', () => { tripOffset++; updateCarousel(); });
window.addEventListener('resize', updateCarousel);

/* Animated counters */
function animateCounter(el) {
  const target = parseInt(el.dataset.target);
  const dur = 1800;
  const start = performance.now();
  function step(now) {
    const p = Math.min((now - start) / dur, 1);
    const eased = 1 - Math.pow(1 - p, 3);
    el.textContent = Math.floor(target * eased).toLocaleString();
    if (p < 1) requestAnimationFrame(step);
  }
  requestAnimationFrame(step);
}
const statsObs = new IntersectionObserver(entries => {
  entries.forEach(e => {
    if (e.isIntersecting) {
      e.target.querySelectorAll('[data-target]').forEach(animateCounter);
      statsObs.unobserve(e.target);
    }
  });
}, { threshold: 0.4 });
const statsSection = document.querySelector('.stats-section');
if (statsSection) statsObs.observe(statsSection);

/* Scroll reveal */
const revealObs = new IntersectionObserver(entries => {
  entries.forEach(e => {
    if (e.isIntersecting) {
      const delay = e.target.closest('.destinations__grid, .testimonials__grid')
        ? Array.from(e.target.parentElement.children).indexOf(e.target) * 80 : 0;
      setTimeout(() => e.target.classList.add('visible'), delay);
      revealObs.unobserve(e.target);
    }
  });
}, { threshold: 0.1 });
document.querySelectorAll('.reveal').forEach(el => revealObs.observe(el));

/* Newsletter */
document.getElementById('nl-form')?.addEventListener('submit', e => {
  e.preventDefault();
  const btn = e.target.querySelector('button');
  btn.textContent = '✓ Subscribed!';
  btn.style.background = '#22c55e';
  btn.disabled = true;
  e.target.reset();
});

/* Contact form */
document.getElementById('contact-form')?.addEventListener('submit', e => {
  e.preventDefault();
  const name = document.getElementById('cf-name');
  const email = document.getElementById('cf-email');
  let valid = true;
  [name, email].forEach(f => {
    f.style.borderColor = f.value.trim() ? '' : '#ef4444';
    if (!f.value.trim()) valid = false;
  });
  if (valid) {
    const btn = e.target.querySelector('button[type="submit"]');
    btn.textContent = '✈️ Enquiry received! We\'ll be in touch soon.';
    btn.style.background = '#22c55e';
    btn.disabled = true;
    e.target.reset();
  }
});
