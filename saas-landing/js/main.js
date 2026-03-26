/* FlowDesk SaaS Landing JS */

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
}
hamburger.addEventListener('click', () => toggleNav(!navMenu.classList.contains('open')));
navOverlay?.addEventListener('click', () => toggleNav(false));
navMenu.querySelectorAll('.nav__link').forEach(l => l.addEventListener('click', () => toggleNav(false)));

/* Testimonial carousel */
const track = document.getElementById('test-track');
const tdots = document.querySelectorAll('.t-dot');
let cur = 0, autoplay;
function goTo(i) {
  cur = i;
  track.style.transform = `translateX(-${cur * 100}%)`;
  tdots.forEach((d, j) => d.classList.toggle('active', j === cur));
}
tdots.forEach(d => d.addEventListener('click', () => { clearInterval(autoplay); goTo(+d.dataset.slide); startAuto(); }));
function startAuto() { autoplay = setInterval(() => goTo((cur + 1) % tdots.length), 5000); }
startAuto();

/* FAQ accordion */
document.querySelectorAll('.faq-item__q').forEach(btn => {
  btn.addEventListener('click', () => {
    const item = btn.closest('.faq-item');
    const wasOpen = item.classList.contains('open');
    document.querySelectorAll('.faq-item').forEach(i => i.classList.remove('open'));
    if (!wasOpen) item.classList.add('open');
  });
});

/* Reveal */
const revealObs = new IntersectionObserver(entries => {
  entries.forEach(e => {
    if (e.isIntersecting) {
      const delay = e.target.closest('.features__grid')
        ? Array.from(e.target.parentElement.children).indexOf(e.target) * 80 : 0;
      setTimeout(() => e.target.classList.add('visible'), delay);
      revealObs.unobserve(e.target);
    }
  });
}, { threshold: 0.1 });
document.querySelectorAll('.reveal').forEach(el => revealObs.observe(el));

/* CTA form */
document.getElementById('cta-form')?.addEventListener('submit', e => {
  e.preventDefault();
  const input = e.target.querySelector('input[type="email"]');
  if (input.value) {
    const btn = e.target.querySelector('button');
    btn.textContent = '🎉 Check your inbox!';
    btn.style.background = '#22c55e';
    btn.disabled = true;
    input.value = '';
  }
});
