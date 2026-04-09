/* ═══════════════════════════════════════════════
   MUHAMMAD UMAR PORTFOLIO — script.js
═══════════════════════════════════════════════ */

'use strict';

/* ─────────────────────────────────────
   UTILITIES
───────────────────────────────────── */
function debounce(fn, delay) {
  let timer;
  return function (...args) {
    clearTimeout(timer);
    timer = setTimeout(() => fn.apply(this, args), delay);
  };
}

/* ─────────────────────────────────────
   NAVIGATION
───────────────────────────────────── */
function initNav() {
  const navbar    = document.getElementById('navbar');
  const hamburger = document.getElementById('nav-hamburger');
  const overlay   = document.getElementById('nav-mobile-overlay');
  const mobileLinks = overlay.querySelectorAll('a');
  const navLinks  = document.querySelectorAll('.nav-links a');
  const sections  = document.querySelectorAll('section[id]');

  /* Scroll: add .scrolled class */
  function onScroll() {
    if (window.scrollY > 30) {
      navbar.classList.add('scrolled');
    } else {
      navbar.classList.remove('scrolled');
    }
    updateActiveLink();
  }
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  /* Active link highlighting */
  function updateActiveLink() {
    let current = '';
    sections.forEach(section => {
      const top = section.getBoundingClientRect().top;
      if (top <= 120) current = section.getAttribute('id');
    });
    navLinks.forEach(link => {
      link.classList.toggle('active', link.getAttribute('href') === `#${current}`);
    });
  }

  /* Hamburger toggle */
  function openMenu() {
    hamburger.classList.add('open');
    overlay.classList.add('open');
    hamburger.setAttribute('aria-expanded', 'true');
    document.body.style.overflow = 'hidden';
  }
  function closeMenu() {
    hamburger.classList.remove('open');
    overlay.classList.remove('open');
    hamburger.setAttribute('aria-expanded', 'false');
    document.body.style.overflow = '';
  }

  hamburger.addEventListener('click', () => {
    if (overlay.classList.contains('open')) closeMenu();
    else openMenu();
  });

  mobileLinks.forEach(link => {
    link.addEventListener('click', closeMenu);
  });

  /* Close on Escape */
  document.addEventListener('keydown', e => {
    if (e.key === 'Escape') closeMenu();
  });
}

/* ─────────────────────────────────────
   SCROLL REVEAL (Intersection Observer)
───────────────────────────────────── */
function initScrollReveal() {
  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add('visible');
          observer.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.1, rootMargin: '0px 0px -50px 0px' }
  );

  document.querySelectorAll('.reveal').forEach(el => observer.observe(el));
}

/* ─────────────────────────────────────
   BOOKING CALENDAR
───────────────────────────────────── */
function initCalendar() {
  const grid         = document.getElementById('cal-grid');
  const monthLabel   = document.getElementById('cal-month-label');
  const prevBtn      = document.getElementById('cal-prev');
  const nextBtn      = document.getElementById('cal-next');
  const timeslotGrid = document.getElementById('timeslot-grid');
  const dateLabel    = document.getElementById('timeslot-date');
  const confirmBtn   = document.getElementById('confirm-booking');

  if (!grid) return;

  const MONTHS = [
    'January','February','March','April','May','June',
    'July','August','September','October','November','December'
  ];

  /* Slot times */
  const SLOTS = [
    '09:00 AM', '10:00 AM', '11:00 AM',
    '12:00 PM', '01:00 PM', '02:00 PM',
    '03:00 PM', '04:00 PM', '05:00 PM',
  ];

  const state = {
    year:         new Date().getFullYear(),
    month:        new Date().getMonth(),
    selectedDate: null,
    selectedSlot: null,
  };

  /* Pad date to YYYY-MM-DD */
  function toKey(y, m, d) {
    return `${y}-${String(m + 1).padStart(2,'0')}-${String(d).padStart(2,'0')}`;
  }

  /* Render calendar grid */
  function renderCalendar() {
    grid.innerHTML = '';
    monthLabel.textContent = `${MONTHS[state.month]} ${state.year}`;

    const firstDay  = new Date(state.year, state.month, 1).getDay(); // 0=Sun
    const daysInMonth = new Date(state.year, state.month + 1, 0).getDate();
    const today     = new Date();
    today.setHours(0, 0, 0, 0);

    /* Empty cells before first day */
    for (let i = 0; i < firstDay; i++) {
      const empty = document.createElement('div');
      empty.className = 'cal-day cal-day--empty';
      grid.appendChild(empty);
    }

    /* Day cells */
    for (let d = 1; d <= daysInMonth; d++) {
      const cell  = document.createElement('div');
      const date  = new Date(state.year, state.month, d);
      const key   = toKey(state.year, state.month, d);
      const dow   = date.getDay(); // 0=Sun, 6=Sat
      const isPast= date < today;
      const isWeekend = dow === 0 || dow === 6;
      const isToday   = date.getTime() === today.getTime();
      const isSelected= key === state.selectedDate;

      cell.textContent = d;
      cell.setAttribute('role', 'gridcell');

      const classes = ['cal-day'];
      if (isPast || isWeekend) {
        classes.push('cal-day--disabled');
        cell.setAttribute('aria-disabled', 'true');
      } else {
        classes.push('cal-day--available');
        cell.setAttribute('aria-label', `${MONTHS[state.month]} ${d}, available`);
        cell.addEventListener('click', () => selectDate(key, d));
      }
      if (isToday)    classes.push('cal-day--today');
      if (isSelected) classes.push('cal-day--selected');

      cell.className = classes.join(' ');
      grid.appendChild(cell);
    }

    /* Disable prev if we're at current month */
    const now = new Date();
    prevBtn.disabled = state.year === now.getFullYear() && state.month === now.getMonth();
    prevBtn.style.opacity = prevBtn.disabled ? '0.35' : '';
  }

  /* Handle date selection */
  function selectDate(key, d) {
    state.selectedDate = key;
    state.selectedSlot = null;
    confirmBtn.disabled = true;

    const formatted = `${MONTHS[state.month]} ${d}, ${state.year}`;
    dateLabel.textContent = `Available slots for ${formatted}`;

    renderCalendar();
    renderSlots();
  }

  /* Render time slot buttons */
  function renderSlots() {
    timeslotGrid.innerHTML = '';
    SLOTS.forEach(slot => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.textContent = slot;
      btn.className = 'time-slot';
      btn.addEventListener('click', () => selectSlot(slot, btn));
      timeslotGrid.appendChild(btn);
    });
  }

  /* Handle slot selection */
  function selectSlot(slot, el) {
    state.selectedSlot = slot;
    timeslotGrid.querySelectorAll('.time-slot').forEach(b => b.classList.remove('selected'));
    el.classList.add('selected');
    confirmBtn.disabled = false;
  }

  /* Month navigation */
  prevBtn.addEventListener('click', () => {
    if (state.month === 0) { state.month = 11; state.year--; }
    else state.month--;
    state.selectedDate = null;
    state.selectedSlot = null;
    confirmBtn.disabled = true;
    dateLabel.textContent = '← Select a date to see available slots';
    timeslotGrid.innerHTML = '<p class="timeslot-empty">No date selected</p>';
    renderCalendar();
  });

  nextBtn.addEventListener('click', () => {
    if (state.month === 11) { state.month = 0; state.year++; }
    else state.month++;
    state.selectedDate = null;
    state.selectedSlot = null;
    confirmBtn.disabled = true;
    dateLabel.textContent = '← Select a date to see available slots';
    timeslotGrid.innerHTML = '<p class="timeslot-empty">No date selected</p>';
    renderCalendar();
  });

  /* Confirm button */
  confirmBtn.addEventListener('click', () => {
    if (!state.selectedDate || !state.selectedSlot) return;
    const [y, m, d] = state.selectedDate.split('-');
    const dateStr = `${MONTHS[parseInt(m) - 1]} ${parseInt(d)}, ${y}`;
    alert(`Session booked for ${dateStr} at ${state.selectedSlot}.\n\nFull Google Calendar integration coming soon!`);
  });

  renderCalendar();
}

/* ─────────────────────────────────────
   CONTACT FORM
───────────────────────────────────── */
function initContactForm() {
  const form       = document.getElementById('contact-form');
  const submitBtn  = document.getElementById('submit-btn');
  const feedback   = document.getElementById('form-feedback');
  if (!form) return;

  const fields = {
    name:    { el: document.getElementById('f-name'),    err: document.getElementById('err-name') },
    email:   { el: document.getElementById('f-email'),   err: document.getElementById('err-email') },
    message: { el: document.getElementById('f-message'), err: document.getElementById('err-message') },
  };

  const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

  function validateField(key) {
    const { el, err } = fields[key];
    el.classList.remove('invalid');
    err.textContent = '';

    if (!el.value.trim()) {
      el.classList.add('invalid');
      err.textContent = key === 'name'    ? 'Please enter your name.'
                      : key === 'email'   ? 'Please enter your email.'
                      : 'Please enter a message.';
      return false;
    }
    if (key === 'email' && !EMAIL_RE.test(el.value.trim())) {
      el.classList.add('invalid');
      err.textContent = 'Please enter a valid email address.';
      return false;
    }
    return true;
  }

  /* Inline validation on blur */
  Object.keys(fields).forEach(key => {
    fields[key].el.addEventListener('blur', () => validateField(key));
    fields[key].el.addEventListener('input', () => {
      fields[key].el.classList.remove('invalid');
      fields[key].err.textContent = '';
    });
  });

  form.addEventListener('submit', e => {
    e.preventDefault();

    const valid = ['name', 'email', 'message'].map(validateField).every(Boolean);
    if (!valid) return;

    /* Simulated async submit */
    submitBtn.disabled = true;
    submitBtn.textContent = 'Sending…';
    feedback.textContent = '';
    feedback.className = 'form-feedback';

    setTimeout(() => {
      submitBtn.disabled = false;
      submitBtn.textContent = 'Send Message';
      form.reset();

      feedback.textContent = '✓ Message sent! I\'ll get back to you within 24 hours.';
      feedback.className = 'form-feedback success';

      setTimeout(() => {
        feedback.textContent = '';
        feedback.className = 'form-feedback';
      }, 6000);
    }, 1200);
  });
}

/* ─────────────────────────────────────
   SMOOTH SCROLL (for older browsers)
───────────────────────────────────── */
function initSmoothScroll() {
  document.querySelectorAll('a[href^="#"]').forEach(link => {
    link.addEventListener('click', e => {
      const id = link.getAttribute('href');
      if (id === '#') return;
      const target = document.querySelector(id);
      if (!target) return;
      e.preventDefault();
      target.scrollIntoView({ behavior: 'smooth', block: 'start' });
    });
  });
}

/* ─────────────────────────────────────
   INIT — DOMContentLoaded
───────────────────────────────────── */
document.addEventListener('DOMContentLoaded', () => {
  initNav();
  initScrollReveal();
  initCalendar();
  initContactForm();
  initSmoothScroll();
});
