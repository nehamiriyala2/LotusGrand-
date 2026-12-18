/* Hotel Lotus Grand: interactions */
(() => {
  'use strict';

  const PHONE = '919985977709'; // WhatsApp number, country code, no "+"
  const waLink = (text) => `https://wa.me/${PHONE}?text=${encodeURIComponent(text)}`;

  /* ---- Any element with data-wa opens WhatsApp with its message ---- */
  document.querySelectorAll('[data-wa]').forEach((el) => {
    el.href = waLink(el.dataset.wa);
    el.target = '_blank';
    el.rel = 'noopener';
  });

  /* ---- Navbar: solid background after scroll, mobile menu ---- */
  const nav = document.getElementById('nav');
  const toggle = document.getElementById('navToggle');
  const links = document.getElementById('navLinks');
  const onScroll = () => nav.classList.toggle('is-solid', window.scrollY > 40 || links.classList.contains('is-open'));
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  const setMenu = (open) => {
    links.classList.toggle('is-open', open);
    toggle.setAttribute('aria-expanded', open);
    toggle.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
    onScroll();
  };
  toggle.addEventListener('click', () => setMenu(!links.classList.contains('is-open')));
  links.querySelectorAll('a').forEach((a) => a.addEventListener('click', () => setMenu(false)));

  /* ---- Fade-up on scroll ---- */
  const io = 'IntersectionObserver' in window
    ? new IntersectionObserver((entries) => entries.forEach((e) => {
        if (e.isIntersecting) { e.target.classList.add('is-in'); io.unobserve(e.target); }
      }), { threshold: 0.12 })
    : null;
  document.querySelectorAll('.fade').forEach((el) => (io ? io.observe(el) : el.classList.add('is-in')));

  /* ---- Booking bar: dates default to today / tomorrow, send to WhatsApp ---- */
  if (document.getElementById('bookingForm')) {
    const inEl = document.getElementById('bkIn');
    const outEl = document.getElementById('bkOut');
    const iso = (d) => d.toISOString().slice(0, 10);
    const today = new Date();
    const tomorrow = new Date(today.getTime() + 864e5);
    inEl.min = outEl.min = iso(today);
    inEl.value = iso(today);
    outEl.value = iso(tomorrow);
    inEl.addEventListener('change', () => {
      outEl.min = inEl.value;
      if (outEl.value <= inEl.value) {
        outEl.value = iso(new Date(new Date(inEl.value).getTime() + 864e5));
      }
    });
    document.getElementById('bookingForm').addEventListener('submit', (e) => {
      e.preventDefault();
      const guests = document.getElementById('bkGuests').value;
      const msg = `Hello Hotel Lotus Grand, I'd like to book a room.\nCheck-in: ${inEl.value}\nCheck-out: ${outEl.value}\nGuests: ${guests}\nPlease share availability and rates.`;
      window.open(waLink(msg), '_blank', 'noopener');
    });
  }

  /* ---- Enquiry form -> WhatsApp (no backend required) ---- */
  if (document.getElementById('enquiryForm')) {
    const form = document.getElementById('enquiryForm');
    const err = document.getElementById('formErr');
    form.addEventListener('submit', (e) => {
      e.preventDefault();
      const name = document.getElementById('enName').value.trim();
      const phone = document.getElementById('enPhone').value.trim();
      const note = document.getElementById('enMsg').value.trim();
      const ok = name && /^[0-9+ ]{10,15}$/.test(phone);
      err.hidden = !!ok;
      if (!ok) return;
      const msg = `Hello Hotel Lotus Grand,\nName: ${name}\nPhone: ${phone}\nMessage: ${note || '(none)'}`;
      window.open(waLink(msg), '_blank', 'noopener');
      form.reset();
    });
  }

  /* ---- Gallery lightbox with keyboard + arrows ---- */
  if (document.getElementById('lightbox')) {
    const lb = document.getElementById('lightbox');
    const lbImg = document.getElementById('lbImg');
    const items = [...document.querySelectorAll('#masonry .m')];
    let idx = 0, lastFocus = null;

    const show = (i) => {
      idx = (i + items.length) % items.length;
      lbImg.src = items[idx].dataset.full;
      lbImg.alt = items[idx].querySelector('img').alt;
    };
    const open = (i) => { lastFocus = document.activeElement; show(i); lb.hidden = false; document.body.style.overflow = 'hidden'; document.getElementById('lbClose').focus(); };
    const close = () => { lb.hidden = true; document.body.style.overflow = ''; lbImg.src = ''; lastFocus && lastFocus.focus(); };

    items.forEach((el, i) => el.addEventListener('click', () => open(i)));
    document.getElementById('lbClose').addEventListener('click', close);
    document.getElementById('lbPrev').addEventListener('click', () => show(idx - 1));
    document.getElementById('lbNext').addEventListener('click', () => show(idx + 1));
    lb.addEventListener('click', (e) => { if (e.target === lb) close(); });
    document.addEventListener('keydown', (e) => {
      if (lb.hidden) return;
      if (e.key === 'Escape') close();
      if (e.key === 'ArrowLeft') show(idx - 1);
      if (e.key === 'ArrowRight') show(idx + 1);
    });
  }

  /* ---- Hide broken remote images gracefully ---- */
  document.querySelectorAll('img').forEach((img) => img.addEventListener('error', () => { img.style.visibility = 'hidden'; }));
})();
