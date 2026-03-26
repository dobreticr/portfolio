/**
 * contact.js — Form validation, availability toggle, Formspree integration
 */

'use strict';

/* ============================================================
   AVAILABILITY TOGGLE — change this to control badge
   ============================================================ */

const AVAILABLE = true;

/* ============================================================
   INIT
   ============================================================ */

document.addEventListener('DOMContentLoaded', () => {
  initAvailabilityBadge();
  initContactForm();
});

/* ============================================================
   AVAILABILITY BADGE
   ============================================================ */

function initAvailabilityBadge() {
  const badge = document.querySelector('.availability-badge');
  if (!badge) return;

  const dot = badge.querySelector('.availability-dot');
  const text = badge.querySelector('.availability-text');

  if (AVAILABLE) {
    badge.classList.add('available');
    badge.classList.remove('unavailable');
    if (dot) dot.style.animation = 'pulse 2s ease infinite';
    if (text) text.textContent = 'Currently available for new projects';
  } else {
    badge.classList.add('unavailable');
    badge.classList.remove('available');
    if (dot) dot.style.animation = 'pulseRed 2s ease infinite';
    if (text) text.textContent = 'Fully booked — check back soon';
  }
}

/* ============================================================
   CONTACT FORM — validation + Formspree submit
   ============================================================ */

function initContactForm() {
  const form = document.querySelector('.contact-form');
  const successMessage = document.querySelector('.success-message');
  if (!form) return;

  // Validation rules
  const validators = {
    name: {
      validate: (val) => val.trim().length >= 2,
      message: 'Please enter your name (at least 2 characters).'
    },
    email: {
      validate: (val) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(val.trim()),
      message: 'Please enter a valid email address.'
    },
    'project-type': {
      validate: (val) => val !== '' && val !== 'placeholder',
      message: 'Please select a project type.'
    },
    budget: {
      validate: (val) => val !== '' && val !== 'placeholder',
      message: 'Please select a budget range.'
    },
    message: {
      validate: (val) => val.trim().length >= 20,
      message: 'Your message must be at least 20 characters.'
    }
  };

  // Real-time validation on blur
  Object.keys(validators).forEach(fieldName => {
    const field = form.querySelector(`[name="${fieldName}"]`);
    if (!field) return;

    field.addEventListener('blur', () => {
      validateField(field, validators[fieldName]);
    });

    field.addEventListener('input', () => {
      const group = field.closest('.form-group');
      if (group && group.classList.contains('has-error')) {
        validateField(field, validators[fieldName]);
      }
    });
  });

  // Form submit
  form.addEventListener('submit', async (e) => {
    e.preventDefault();

    let isValid = true;

    // Validate all fields
    Object.keys(validators).forEach(fieldName => {
      const field = form.querySelector(`[name="${fieldName}"]`);
      if (!field) return;
      if (!validateField(field, validators[fieldName])) {
        isValid = false;
      }
    });

    if (!isValid) {
      // Focus first errored field
      const firstError = form.querySelector('.form-group.has-error .form-control');
      if (firstError) firstError.focus();
      return;
    }

    // Submit
    const submitBtn = form.querySelector('[type="submit"]');
    const originalBtnText = submitBtn ? submitBtn.textContent : '';

    if (submitBtn) {
      submitBtn.disabled = true;
      submitBtn.textContent = 'Sending...';
    }

    try {
      const formData = new FormData(form);

      const response = await fetch(form.action, {
        method: 'POST',
        body: formData,
        headers: {
          Accept: 'application/json'
        }
      });

      const data = await response.json().catch(() => ({}));

      if (data.success) {
        showSuccess();
        form.reset();
      } else {
        showFormError(data.message || 'Something went wrong. Please email me directly at dobreticr@gmail.com');
      }
    } catch (err) {
      showFormError('Network error. Please email me directly at dobreticr@gmail.com');
    } finally {
      if (submitBtn) {
        submitBtn.disabled = false;
        submitBtn.textContent = originalBtnText;
      }
    }
  });

  function validateField(field, rule) {
    const group = field.closest('.form-group');
    if (!group) return true;

    const errorEl = group.querySelector('.form-error');
    const isValid = rule.validate(field.value);

    if (!isValid) {
      group.classList.add('has-error');
      if (errorEl) errorEl.textContent = rule.message;
      field.setAttribute('aria-invalid', 'true');
    } else {
      group.classList.remove('has-error');
      if (errorEl) errorEl.textContent = '';
      field.removeAttribute('aria-invalid');
    }

    return isValid;
  }

  function showSuccess() {
    if (!successMessage) return;
    form.style.display = 'none';
    successMessage.classList.add('show');
    successMessage.focus();
  }

  function showFormError(message) {
    let errorBanner = form.querySelector('.form-submit-error');
    if (!errorBanner) {
      errorBanner = document.createElement('p');
      errorBanner.className = 'form-submit-error';
      errorBanner.style.cssText = 'color: #ff3c50; font-size: 0.875rem; margin-top: 12px; text-align: center;';
      const submitBtn = form.querySelector('[type="submit"]');
      if (submitBtn) submitBtn.insertAdjacentElement('afterend', errorBanner);
    }
    errorBanner.textContent = message;
  }
}
