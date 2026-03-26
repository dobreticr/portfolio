/* APEX Fitness JS */

/* Header scroll */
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

/* Animated counters */
function animateCounter(el) {
  const target = parseInt(el.dataset.target);
  const dur = 1600;
  const start = performance.now();
  function step(now) {
    const p = Math.min((now - start) / dur, 1);
    const eased = 1 - Math.pow(1 - p, 3);
    el.textContent = Math.floor(target * eased).toLocaleString();
    if (p < 1) requestAnimationFrame(step);
  }
  requestAnimationFrame(step);
}
const heroObserver = new IntersectionObserver(entries => {
  entries.forEach(e => {
    if (e.isIntersecting) {
      e.target.querySelectorAll('[data-target]').forEach(animateCounter);
      heroObserver.unobserve(e.target);
    }
  });
}, { threshold: 0.4 });
const heroStats = document.querySelector('.hero__stats');
if (heroStats) heroObserver.observe(heroStats);

/* Schedule filter */
document.querySelectorAll('.sched-btn').forEach(btn => {
  btn.addEventListener('click', () => {
    document.querySelectorAll('.sched-btn').forEach(b => b.classList.remove('active'));
    btn.classList.add('active');
    const day = btn.dataset.day;
    document.querySelectorAll('.sched-row').forEach(row => {
      row.classList.toggle('hidden', day !== 'all' && row.dataset.day !== day);
    });
  });
});

/* Testimonial carousel */
const track = document.getElementById('testimonial-track');
const dots = document.querySelectorAll('.dot');
let current = 0;
let autoplay;

function goTo(idx) {
  current = idx;
  track.style.transform = `translateX(-${current * 100}%)`;
  dots.forEach((d, i) => d.classList.toggle('active', i === current));
}
dots.forEach(d => d.addEventListener('click', () => { clearInterval(autoplay); goTo(parseInt(d.dataset.slide)); startAutoplay(); }));
function startAutoplay() {
  autoplay = setInterval(() => goTo((current + 1) % dots.length), 4500);
}
startAutoplay();

/* BMI Calculator */
document.getElementById('bmi-btn')?.addEventListener('click', () => {
  const h = parseFloat(document.getElementById('bmi-height').value) / 100;
  const w = parseFloat(document.getElementById('bmi-weight').value);
  if (!h || !w || h <= 0 || w <= 0) return;
  const bmi = w / (h * h);
  const bmiNum = document.getElementById('bmi-num');
  const bmiLabel = document.getElementById('bmi-label');
  const barFill = document.getElementById('bmi-bar-fill');
  const result = document.getElementById('bmi-result');
  result.style.display = 'block';
  bmiNum.textContent = bmi.toFixed(1);
  let label, color, pct;
  if (bmi < 18.5)      { label = 'Underweight'; color = '#60a5fa'; pct = 15; }
  else if (bmi < 25)   { label = 'Normal Weight'; color = '#39ff14'; pct = 40; }
  else if (bmi < 30)   { label = 'Overweight'; color = '#fbbf24'; pct = 65; }
  else                 { label = 'Obese'; color = '#ef4444'; pct = 90; }
  bmiLabel.textContent = label;
  bmiNum.style.color = color;
  barFill.style.width = pct + '%';
  barFill.style.background = color;
});

/* Scroll reveal */
const revealObs = new IntersectionObserver(entries => {
  entries.forEach((e, i) => {
    if (e.isIntersecting) {
      const delay = e.target.closest('.programs__grid, .trainers__grid')
        ? Array.from(e.target.parentElement.children).indexOf(e.target) * 80 : 0;
      setTimeout(() => e.target.classList.add('visible'), delay);
      revealObs.unobserve(e.target);
    }
  });
}, { threshold: 0.1 });
document.querySelectorAll('.reveal').forEach(el => revealObs.observe(el));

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
    btn.textContent = "🎉 We'll be in touch soon!";
    btn.style.background = '#2d7d5f';
    btn.disabled = true;
    e.target.reset();
  }
});
