// Full Moon Balloons: small progressive enhancements. The site works without JavaScript.
(() => {
  document.documentElement.classList.add('js');

  // Mobile navigation
  const toggle = document.querySelector('[data-nav-toggle]');
  const nav = document.getElementById('site-nav');
  if (toggle && nav) {
    const close = () => { nav.classList.remove('open'); toggle.setAttribute('aria-expanded', 'false'); };
    toggle.addEventListener('click', () => {
      const open = toggle.getAttribute('aria-expanded') !== 'true';
      toggle.setAttribute('aria-expanded', String(open));
      nav.classList.toggle('open', open);
    });
    document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && nav.classList.contains('open')) { close(); toggle.focus(); } });
    matchMedia('(min-width: 900px)').addEventListener('change', close);
  }

  // Gentle reveal on scroll
  const targets = document.querySelectorAll('.section .display, .about-collage, .story-images, .tile, .quote, .service, .ccard');
  if ('IntersectionObserver' in window && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
    const io = new IntersectionObserver((entries) => entries.forEach((en) => { if (en.isIntersecting) { en.target.classList.add('in'); io.unobserve(en.target); } }), { rootMargin: '0px 0px -8% 0px' });
    targets.forEach((t) => { if (t.getBoundingClientRect().top > innerHeight) { t.classList.add('reveal'); io.observe(t); } });
  }

  // Gallery lightbox
  const gallery = document.querySelector('[data-gallery]');
  const lb = document.querySelector('[data-lightbox]');
  if (gallery && lb && typeof lb.showModal === 'function') {
    const links = [...gallery.querySelectorAll('a')];
    const img = lb.querySelector('[data-lb-img]');
    const cap = lb.querySelector('[data-lb-cap]');
    let i = 0, opener = null;
    const show = (n) => {
      i = (n + links.length) % links.length;
      const a = links[i], alt = a.querySelector('img').alt;
      img.src = a.dataset.full; img.width = +a.dataset.w; img.height = +a.dataset.h; img.alt = alt;
      cap.textContent = `${alt} (${i + 1} of ${links.length})`;
    };
    links.forEach((a, n) => a.addEventListener('click', (e) => { e.preventDefault(); opener = a; show(n); lb.showModal(); }));
    lb.querySelector('[data-lb-close]').addEventListener('click', () => lb.close());
    lb.querySelector('[data-lb-prev]').addEventListener('click', () => show(i - 1));
    lb.querySelector('[data-lb-next]').addEventListener('click', () => show(i + 1));
    lb.addEventListener('keydown', (e) => { if (e.key === 'ArrowLeft') show(i - 1); if (e.key === 'ArrowRight') show(i + 1); });
    lb.addEventListener('click', (e) => { if (e.target === lb) lb.close(); });
    lb.addEventListener('close', () => { img.removeAttribute('src'); opener && opener.focus(); });
    let x0 = null;
    lb.addEventListener('touchstart', (e) => { x0 = e.touches[0].clientX; }, { passive: true });
    lb.addEventListener('touchend', (e) => { if (x0 === null) return; const dx = e.changedTouches[0].clientX - x0; if (Math.abs(dx) > 50) show(i + (dx < 0 ? 1 : -1)); x0 = null; });
  }

  // Enquiry form: builds an email in the visitor's own mail app (no data stored on this site)
  const form = document.querySelector('[data-enquiry]');
  if (form) {
    const err = form.querySelector('[data-form-error]');
    form.addEventListener('submit', (e) => {
      e.preventDefault();
      const f = form.elements;
      const bad = [];
      [['name', 'your name'], ['email', 'your email address'], ['message', 'a message']].forEach(([k, label]) => {
        const el = f[k];
        const ok = el.value.trim() && (k !== 'email' || /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(el.value.trim()));
        el.setAttribute('aria-invalid', ok ? 'false' : 'true');
        if (!ok) bad.push(label);
      });
      if (bad.length) { err.textContent = `Please add ${bad.join(', ')}.`; err.hidden = false; form.querySelector('[aria-invalid="true"]').focus(); return; }
      err.hidden = true;
      const to = form.getAttribute('action').replace('mailto:', '');
      const subject = `Initial enquiry from ${f.name.value.trim()}`;
      const body = `Name: ${f.name.value.trim()}\nPhone: ${f.phone.value.trim()}\nEmail: ${f.email.value.trim()}\n\n${f.message.value.trim()}`;
      location.href = `mailto:${to}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
    });
  }
})();
