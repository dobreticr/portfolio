/**
 * projects.js — Project filter logic for projects.html
 */

'use strict';

document.addEventListener('DOMContentLoaded', () => {
  initProjectFilter();
});

/* ============================================================
   PROJECT FILTER — filter by data-category attribute
   ============================================================ */

function initProjectFilter() {
  const filterBtns = document.querySelectorAll('.filter-btn');
  const projectCards = document.querySelectorAll('.project-card[data-category]');
  const projectsGrid = document.querySelector('.projects-grid');

  if (!filterBtns.length || !projectCards.length) return;

  // Check for reduced motion preference
  const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  let currentFilter = 'all';
  let isAnimating = false;

  filterBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      const filter = btn.getAttribute('data-filter');
      if (!filter || filter === currentFilter || isAnimating) return;

      // Update active button state
      filterBtns.forEach(b => b.classList.remove('active'));
      btn.classList.add('active');

      currentFilter = filter;
      filterCards(filter);
    });
  });

  function filterCards(filter) {
    if (prefersReduced) {
      // Instant show/hide without animation
      projectCards.forEach(card => {
        const categories = card.getAttribute('data-category') || '';
        const categoryList = categories.split(' ').map(c => c.trim().toLowerCase());
        const match = filter === 'all' || categoryList.includes(filter.toLowerCase());
        card.style.display = match ? '' : 'none';
      });
      return;
    }

    isAnimating = true;

    // Phase 1: Fade out non-matching cards
    const matchingCards = [];
    const nonMatchingCards = [];

    projectCards.forEach(card => {
      const categories = card.getAttribute('data-category') || '';
      const categoryList = categories.split(' ').map(c => c.trim().toLowerCase());
      const match = filter === 'all' || categoryList.includes(filter.toLowerCase());

      if (match) {
        matchingCards.push(card);
      } else {
        nonMatchingCards.push(card);
      }
    });

    // Hide non-matching
    nonMatchingCards.forEach(card => {
      card.style.transition = 'opacity 0.22s ease, transform 0.22s ease';
      card.style.opacity = '0';
      card.style.transform = 'scale(0.95)';
      card.style.pointerEvents = 'none';

      setTimeout(() => {
        card.style.display = 'none';
        card.style.opacity = '';
        card.style.transform = '';
        card.style.pointerEvents = '';
        card.style.transition = '';
      }, 240);
    });

    // Show matching after brief delay
    setTimeout(() => {
      matchingCards.forEach((card, index) => {
        card.style.display = '';
        card.style.opacity = '0';
        card.style.transform = 'translateY(16px) scale(0.97)';
        card.style.transition = 'none';

        // Force reflow
        void card.offsetWidth;

        card.style.transition = `opacity 0.35s cubic-bezier(0.4, 0, 0.2, 1) ${index * 0.06}s, transform 0.35s cubic-bezier(0.4, 0, 0.2, 1) ${index * 0.06}s`;
        card.style.opacity = '1';
        card.style.transform = 'translateY(0) scale(1)';
      });

      const totalDelay = matchingCards.length * 60 + 380;
      setTimeout(() => {
        isAnimating = false;
        // Clean up inline styles
        matchingCards.forEach(card => {
          card.style.opacity = '';
          card.style.transform = '';
          card.style.transition = '';
        });
      }, totalDelay);

    }, nonMatchingCards.length > 0 ? 200 : 0);
  }

  // Initialize — ensure all cards visible and grid is correct
  projectCards.forEach(card => {
    card.style.display = '';
  });

  // Announce filter result for screen readers
  filterBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      const filter = btn.getAttribute('data-filter');
      const count = getVisibleCount(filter);
      announceResult(count, filter);
    });
  });

  function getVisibleCount(filter) {
    let count = 0;
    projectCards.forEach(card => {
      const categories = card.getAttribute('data-category') || '';
      const categoryList = categories.split(' ').map(c => c.trim().toLowerCase());
      if (filter === 'all' || categoryList.includes(filter.toLowerCase())) count++;
    });
    return count;
  }

  function announceResult(count, filter) {
    let liveRegion = document.querySelector('[aria-live="polite"][data-filter-announce]');
    if (!liveRegion) {
      liveRegion = document.createElement('div');
      liveRegion.setAttribute('aria-live', 'polite');
      liveRegion.setAttribute('data-filter-announce', 'true');
      liveRegion.style.cssText = 'position:absolute;width:1px;height:1px;overflow:hidden;clip:rect(0,0,0,0);';
      document.body.appendChild(liveRegion);
    }
    const label = filter === 'all' ? 'all categories' : filter;
    liveRegion.textContent = `Showing ${count} project${count !== 1 ? 's' : ''} in ${label}`;
  }
}
