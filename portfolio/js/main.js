/**
 * main.js — Navigation, scroll, shared utilities
 * Loaded on every page.
 */

'use strict';

/* ============================================================
   PAGE LOAD — body fade in
   ============================================================ */

document.addEventListener('DOMContentLoaded', () => {
  // Trigger page fade-in
  requestAnimationFrame(() => {
    document.body.classList.add('loaded');
  });

  initNav();
  initActiveNav();
  initBackToTop();
  initSmoothScroll();
  initScrollReveal();
  initNavScroll();
});

/* ============================================================
   NAVIGATION — hamburger toggle
   ============================================================ */

function initNav() {
  const hamburger = document.querySelector('.nav-hamburger');
  const mobileOverlay = document.querySelector('.nav-mobile-overlay');
  const mobileLinks = document.querySelectorAll('.nav-mobile-overlay a');

  if (!hamburger || !mobileOverlay) return;

  function openNav() {
    hamburger.classList.add('open');
    hamburger.setAttribute('aria-expanded', 'true');
    mobileOverlay.classList.add('open');
    document.body.classList.add('nav-open');
  }

  function closeNav() {
    hamburger.classList.remove('open');
    hamburger.setAttribute('aria-expanded', 'false');
    mobileOverlay.classList.remove('open');
    document.body.classList.remove('nav-open');
  }

  hamburger.addEventListener('click', () => {
    const isOpen = hamburger.classList.contains('open');
    isOpen ? closeNav() : openNav();
  });

  // Close on link click
  mobileLinks.forEach(link => {
    link.addEventListener('click', closeNav);
  });

  // Close on overlay click (outside links)
  mobileOverlay.addEventListener('click', (e) => {
    if (e.target === mobileOverlay) closeNav();
  });

  // Close on Escape key
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && hamburger.classList.contains('open')) {
      closeNav();
    }
  });
}

/* ============================================================
   ACTIVE NAV STATE — highlight current page link
   ============================================================ */

function initActiveNav() {
  const currentPath = window.location.pathname;

  // Get the filename from the path
  const currentFile = currentPath.split('/').pop() || 'index.html';

  const allNavLinks = document.querySelectorAll('.nav-links a, .nav-mobile-overlay a');

  allNavLinks.forEach(link => {
    const href = link.getAttribute('href');
    if (!href) return;

    const linkFile = href.split('/').pop();

    // Match exact page or root/index
    const isActive =
      linkFile === currentFile ||
      (currentFile === '' && linkFile === 'index.html') ||
      (currentFile === 'index.html' && href === './') ||
      (currentFile === 'index.html' && href === '/');

    if (isActive) {
      link.classList.add('active');
      link.setAttribute('aria-current', 'page');
    } else {
      link.classList.remove('active');
      link.removeAttribute('aria-current');
    }
  });
}

/* ============================================================
   NAV SCROLL BEHAVIOR — add .scrolled class on scroll
   ============================================================ */

function initNavScroll() {
  const nav = document.querySelector('.nav');
  if (!nav) return;

  function handleScroll() {
    if (window.scrollY > 40) {
      nav.classList.add('scrolled');
    } else {
      nav.classList.remove('scrolled');
    }
  }

  window.addEventListener('scroll', handleScroll, { passive: true });
  handleScroll(); // run once on load
}

/* ============================================================
   BACK TO TOP — show/hide and scroll behavior
   ============================================================ */

function initBackToTop() {
  const btn = document.querySelector('.back-to-top');
  if (!btn) return;

  function handleScroll() {
    if (window.scrollY > 400) {
      btn.classList.add('visible');
    } else {
      btn.classList.remove('visible');
    }
  }

  window.addEventListener('scroll', handleScroll, { passive: true });

  btn.addEventListener('click', () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  });
}

/* ============================================================
   SMOOTH SCROLL — for anchor links
   ============================================================ */

function initSmoothScroll() {
  document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', (e) => {
      const href = anchor.getAttribute('href');
      if (href === '#') return;

      const target = document.querySelector(href);
      if (!target) return;

      e.preventDefault();
      const navHeight = parseInt(
        getComputedStyle(document.documentElement).getPropertyValue('--nav-height'),
        10
      ) || 72;

      const top = target.getBoundingClientRect().top + window.scrollY - navHeight - 16;
      window.scrollTo({ top, behavior: 'smooth' });
    });
  });
}

/* ============================================================
   SCROLL REVEAL — Intersection Observer for .reveal elements
   ============================================================ */

function initScrollReveal() {
  const targets = document.querySelectorAll('.reveal, .reveal-left, .reveal-right');
  if (!targets.length) return;

  // Check if reduced motion is preferred
  const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  if (prefersReduced) {
    targets.forEach(el => el.classList.add('visible'));
    return;
  }

  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add('visible');
          observer.unobserve(entry.target);
        }
      });
    },
    {
      threshold: 0.12,
      rootMargin: '0px 0px -40px 0px'
    }
  );

  targets.forEach(el => observer.observe(el));
}

/* ============================================================
   ACCORDION — services FAQ and any other accordions
   ============================================================ */

function initAccordion() {
  const items = document.querySelectorAll('.accordion-item');
  if (!items.length) return;

  items.forEach(item => {
    const trigger = item.querySelector('.accordion-trigger');
    if (!trigger) return;

    trigger.addEventListener('click', () => {
      const isOpen = item.classList.contains('open');

      // Close all
      items.forEach(i => {
        i.classList.remove('open');
        const t = i.querySelector('.accordion-trigger');
        if (t) t.setAttribute('aria-expanded', 'false');
      });

      // Open clicked one if it was closed
      if (!isOpen) {
        item.classList.add('open');
        trigger.setAttribute('aria-expanded', 'true');
      }
    });
  });
}

// Call accordion on DOMContentLoaded
document.addEventListener('DOMContentLoaded', initAccordion);

/* ============================================================
   UTILITY — debounce helper
   ============================================================ */

function debounce(fn, delay = 150) {
  let timer;
  return (...args) => {
    clearTimeout(timer);
    timer = setTimeout(() => fn.apply(this, args), delay);
  };
}

/* ============================================================
   UTILITY — throttle helper
   ============================================================ */

function throttle(fn, limit = 100) {
  let inThrottle;
  return (...args) => {
    if (!inThrottle) {
      fn.apply(this, args);
      inThrottle = true;
      setTimeout(() => (inThrottle = false), limit);
    }
  };
}
