/**
 * LENS Photography Portfolio — main.js
 * Vanilla JS, no external dependencies.
 */

'use strict';

/* ============================================================
   1. PAGE LOAD ANIMATION
   ============================================================ */
document.addEventListener('DOMContentLoaded', () => {
  document.body.classList.remove('loading');
  document.body.classList.add('loaded');
});

/* ============================================================
   2. CUSTOM CURSOR
   ============================================================ */
(function initCursor() {
  const dot = document.getElementById('cursor-dot');
  const ring = document.getElementById('cursor-ring');

  if (!dot || !ring) return;

  // Ring lags behind dot for a fluid feel
  let ringX = 0;
  let ringY = 0;
  let dotX = 0;
  let dotY = 0;
  let rafId = null;

  const lerp = (a, b, t) => a + (b - a) * t;

  const onMouseMove = (e) => {
    dotX = e.clientX;
    dotY = e.clientY;

    dot.style.transform = `translate(${dotX}px, ${dotY}px) translate(-50%, -50%)`;

    if (!rafId) {
      rafId = requestAnimationFrame(animateRing);
    }
  };

  const animateRing = () => {
    ringX = lerp(ringX, dotX, 0.14);
    ringY = lerp(ringY, dotY, 0.14);

    ring.style.transform = `translate(${ringX}px, ${ringY}px) translate(-50%, -50%)`;

    const distX = dotX - ringX;
    const distY = dotY - ringY;
    const dist = Math.sqrt(distX * distX + distY * distY);

    if (dist > 0.5) {
      rafId = requestAnimationFrame(animateRing);
    } else {
      rafId = null;
    }
  };

  document.addEventListener('mousemove', onMouseMove, { passive: true });

  // Hover state for interactive elements
  const interactiveSelectors = [
    'a', 'button', '.gallery-item', '.filter-btn',
    '.social-link', '.form-submit', '.lightbox-close',
    '.lightbox-nav', '.service-cta'
  ].join(', ');

  document.addEventListener('mouseover', (e) => {
    if (e.target.closest(interactiveSelectors)) {
      document.body.classList.add('cursor-hover');
    }
  }, { passive: true });

  document.addEventListener('mouseout', (e) => {
    if (e.target.closest(interactiveSelectors)) {
      document.body.classList.remove('cursor-hover');
    }
  }, { passive: true });

  document.addEventListener('mousedown', () => {
    document.body.classList.add('cursor-active');
  });

  document.addEventListener('mouseup', () => {
    document.body.classList.remove('cursor-active');
  });
})();

/* ============================================================
   3. SCROLL PROGRESS BAR
   ============================================================ */
(function initScrollProgress() {
  const bar = document.getElementById('scroll-progress');
  if (!bar) return;

  const update = () => {
    const scrollTop = window.scrollY || document.documentElement.scrollTop;
    const docHeight = document.documentElement.scrollHeight - document.documentElement.clientHeight;
    const pct = docHeight > 0 ? (scrollTop / docHeight) * 100 : 0;
    bar.style.width = pct.toFixed(2) + '%';
  };

  window.addEventListener('scroll', update, { passive: true });
  update();
})();

/* ============================================================
   4. STICKY HEADER — transparent → opaque on scroll
   ============================================================ */
(function initHeader() {
  const header = document.querySelector('.site-header');
  if (!header) return;

  const threshold = 60;

  const update = () => {
    if (window.scrollY > threshold) {
      header.classList.add('scrolled');
    } else {
      header.classList.remove('scrolled');
    }
  };

  window.addEventListener('scroll', update, { passive: true });
  update();
})();

/* ============================================================
   5. SMOOTH SCROLL FOR NAV LINKS
   ============================================================ */
(function initSmoothScroll() {
  document.querySelectorAll('a[href^="#"]').forEach((anchor) => {
    anchor.addEventListener('click', (e) => {
      const target = document.querySelector(anchor.getAttribute('href'));
      if (!target) return;
      e.preventDefault();

      const offset = parseInt(getComputedStyle(document.documentElement)
        .getPropertyValue('--nav-height')) || 72;

      const top = target.getBoundingClientRect().top + window.scrollY - offset;
      window.scrollTo({ top, behavior: 'smooth' });
    });
  });
})();

/* ============================================================
   6. SCROLL REVEAL ANIMATIONS
   ============================================================ */
(function initReveal() {
  const elements = document.querySelectorAll('.reveal');
  if (!elements.length) return;

  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('visible');
          observer.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.12, rootMargin: '0px 0px -48px 0px' }
  );

  elements.forEach((el) => observer.observe(el));
})();

/* ============================================================
   7. PORTFOLIO GALLERY FILTER
   ============================================================ */
(function initGalleryFilter() {
  const filterBtns = document.querySelectorAll('.filter-btn');
  const galleryItems = document.querySelectorAll('.gallery-item');

  if (!filterBtns.length || !galleryItems.length) return;

  const setActive = (btn) => {
    filterBtns.forEach((b) => b.classList.remove('active'));
    btn.classList.add('active');
  };

  filterBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      const filter = btn.dataset.filter;
      setActive(btn);

      galleryItems.forEach((item) => {
        const category = item.dataset.category;
        const matches = filter === 'all' || category === filter;

        if (matches) {
          item.classList.remove('hidden', 'fade-out');
          // Force reflow to restart transition
          void item.offsetWidth;
          item.classList.add('fade-in');
        } else {
          item.classList.remove('fade-in');
          item.classList.add('fade-out');

          // After fade-out transition hides it
          const onTransitionEnd = () => {
            item.classList.add('hidden');
            item.removeEventListener('transitionend', onTransitionEnd);
          };
          item.addEventListener('transitionend', onTransitionEnd, { once: true });
        }
      });
    });
  });
})();

/* ============================================================
   8. LIGHTBOX
   ============================================================ */
(function initLightbox() {
  const overlay = document.getElementById('lightbox-overlay');
  const photo = document.getElementById('lightbox-photo');
  const titleEl = document.getElementById('lightbox-title');
  const counterEl = document.getElementById('lightbox-counter');
  const closeBtn = document.getElementById('lightbox-close');
  const prevBtn = document.getElementById('lightbox-prev');
  const nextBtn = document.getElementById('lightbox-next');

  if (!overlay) return;

  // Build ordered list of gallery items for navigation
  const getAllVisibleItems = () =>
    [...document.querySelectorAll('.gallery-item:not(.hidden)')];

  let currentIndex = 0;

  const openLightbox = (item, items) => {
    currentIndex = items.indexOf(item);
    renderLightbox(items);
    overlay.classList.add('open');
    document.body.style.overflow = 'hidden';
  };

  const closeLightbox = () => {
    overlay.classList.remove('open');
    document.body.style.overflow = '';
  };

  const renderLightbox = (items) => {
    const item = items[currentIndex];
    if (!item) return;

    const photoEl = item.querySelector('.gallery-photo');
    const titleText = item.querySelector('.gallery-item-title')?.textContent || '';

    // Get the computed gradient background from the photo element
    const bg = getComputedStyle(photoEl).background || photoEl.style.background;

    photo.classList.add('transitioning');
    setTimeout(() => {
      photo.style.background = bg;
      if (titleEl) titleEl.textContent = titleText;
      if (counterEl) counterEl.textContent = `${currentIndex + 1} / ${items.length}`;
      photo.classList.remove('transitioning');
    }, 150);
  };

  const navigate = (dir) => {
    const items = getAllVisibleItems();
    currentIndex = (currentIndex + dir + items.length) % items.length;
    renderLightbox(items);
  };

  // Attach open events to gallery items
  document.querySelector('.gallery-grid')?.addEventListener('click', (e) => {
    const item = e.target.closest('.gallery-item');
    if (!item) return;
    const items = getAllVisibleItems();
    openLightbox(item, items);
  });

  closeBtn?.addEventListener('click', closeLightbox);
  prevBtn?.addEventListener('click', () => navigate(-1));
  nextBtn?.addEventListener('click', () => navigate(1));

  // Close on overlay background click
  overlay.addEventListener('click', (e) => {
    if (e.target === overlay || e.target.classList.contains('lightbox-content')) {
      closeLightbox();
    }
  });

  // Keyboard navigation
  document.addEventListener('keydown', (e) => {
    if (!overlay.classList.contains('open')) return;

    switch (e.key) {
      case 'Escape':
        closeLightbox();
        break;
      case 'ArrowLeft':
        navigate(-1);
        break;
      case 'ArrowRight':
        navigate(1);
        break;
    }
  });
})();

/* ============================================================
   9. CONTACT FORM — basic client-side validation + feedback
   ============================================================ */
(function initContactForm() {
  const form = document.getElementById('contact-form');
  if (!form) return;

  form.addEventListener('submit', (e) => {
    e.preventDefault();

    const submitBtn = form.querySelector('.form-submit');
    const originalContent = submitBtn.innerHTML;

    // Validate required fields
    let valid = true;
    form.querySelectorAll('[required]').forEach((field) => {
      if (!field.value.trim()) {
        valid = false;
        field.style.borderColor = '#c0392b';
        field.addEventListener('input', () => {
          field.style.borderColor = '';
        }, { once: true });
      }
    });

    if (!valid) return;

    // Simulate sending
    submitBtn.innerHTML = `
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
        <path d="M12 2v4M12 18v4M4.93 4.93l2.83 2.83M16.24 16.24l2.83 2.83M2 12h4M18 12h4M4.93 19.07l2.83-2.83M16.24 7.76l2.83-2.83"/>
      </svg>
      Sending...
    `;
    submitBtn.disabled = true;
    submitBtn.style.opacity = '0.7';

    setTimeout(() => {
      submitBtn.innerHTML = `
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
          <polyline points="20 6 9 17 4 12"/>
        </svg>
        Message Sent!
      `;
      submitBtn.style.background = '#2d7a4a';
      submitBtn.style.opacity = '1';

      setTimeout(() => {
        submitBtn.innerHTML = originalContent;
        submitBtn.disabled = false;
        submitBtn.style.background = '';
        submitBtn.style.opacity = '';
        form.reset();
      }, 3000);
    }, 1500);
  });
})();

/* ============================================================
   10. GALLERY MASONRY — reflow helper for column layout
       (CSS columns handles layout; JS handles initial visibility)
   ============================================================ */
(function initGalleryItems() {
  const items = document.querySelectorAll('.gallery-item');
  items.forEach((item) => {
    item.classList.add('fade-in');
  });
})();
