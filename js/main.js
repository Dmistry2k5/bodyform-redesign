/* ============================================================
   BODYFORM PHYSIOTHERAPY — Interaction & Animation Engine
   ============================================================ */
(function () {
  'use strict';
  const $  = (s, c = document) => c.querySelector(s);
  const $$ = (s, c = document) => [...c.querySelectorAll(s)];
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* -------------------------------------------------
     1. CINEMATIC LANDING SEQUENCE
        logo draws on → wordmark rises → runner dashes
        across → curtain lifts to reveal the page
  --------------------------------------------------*/
  const loader = $('#loader');
  const body = document.body;
  body.classList.add('no-scroll');

  function endIntro() {
    if (!loader || loader.classList.contains('done')) return;
    loader.classList.add('done');
    body.classList.remove('no-scroll');
    startHeroCanvas();
    if (window.gsap) {
      gsap.to(loader, { yPercent: -100, duration: 1.0, ease: 'power4.inOut',
        onComplete: () => loader.remove() });
    } else { loader.style.display = 'none'; loader.remove(); }
    revealHeroContent();
  }

  function revealHeroContent() {
    if (!window.gsap || reduced) return;
    gsap.from('.hero-copy > *', { y: 40, opacity: 0, duration: 1, stagger: .12, ease: 'power3.out', delay: .15 });
    gsap.from('.hero-card', { y: 50, opacity: 0, duration: 1.1, ease: 'power3.out', delay: .5 });
    gsap.fromTo('.hero-runner', { x: -80, opacity: 0 }, { x: 0, opacity: 1, duration: 1.4, ease: 'power2.out', delay: .6 });
  }

  function runIntro() {
    if (reduced || !window.gsap) { endIntro(); return; }
    // measure each stroke so it draws cleanly
    $$('.loader-mark .dl').forEach(p => {
      const len = p.getTotalLength();
      p.style.setProperty('--len', len);
      p.style.strokeDasharray = len;
      p.style.strokeDashoffset = len;
    });
    const tl = gsap.timeline({ onComplete: endIntro });
    tl.to('.loader-mark .dl', { strokeDashoffset: 0, duration: 1.3, stagger: .16, ease: 'power2.inOut' })
      .to('.pulse-dot', { opacity: 1, scale: 1.5, transformOrigin: 'center', duration: .35, yoyo: true, repeat: 1 }, '-=.25')
      .to('.loader-word b', { y: '0%', duration: .8, ease: 'power4.out' }, '-=.45')
      .to('.loader-word span', { opacity: 1, duration: .6 }, '-=.4')
      .to({}, { duration: .55 })
      // the finished logo docks upward — "moves onto the site"
      .to('.loader-stage', { y: () => -(window.innerHeight / 2) + 70, scale: .3, duration: .95, ease: 'power3.inOut' })
      .to('.loader-stage', { opacity: 0, duration: .3 }, '-=.25');
  }

  $('#skipIntro')?.addEventListener('click', endIntro);
  // safety: never trap the user
  setTimeout(() => { if (loader && !loader.classList.contains('done')) endIntro(); }, 7000);
  window.addEventListener('load', () => setTimeout(runIntro, 200));
  if (document.readyState === 'complete') setTimeout(runIntro, 200);

  /* -------------------------------------------------
     2. HERO ANIMATED CANVAS  (flowing wellness waves)
  --------------------------------------------------*/
  let heroStarted = false;
  function startHeroCanvas() {
    if (heroStarted) return; heroStarted = true;
    const cv = $('#heroCanvas'); if (!cv) return;
    const ctx = cv.getContext('2d');
    let w, h, dpr, t = 0, raf;
    const waves = [
      { amp: 42, len: .010, sp: .018, y: .70, col: 'rgba(242,106,33,.16)' },
      { amp: 58, len: .008, sp: .012, y: .78, col: 'rgba(31,42,72,.45)' },
      { amp: 34, len: .014, sp: .022, y: .86, col: 'rgba(255,139,77,.12)' },
      { amp: 70, len: .006, sp: .008, y: .94, col: 'rgba(14,21,38,.55)' }
    ];
    const dots = Array.from({ length: 46 }, () => ({
      x: Math.random(), y: Math.random(), r: Math.random() * 2 + .6,
      sp: Math.random() * .00016 + .00004, ph: Math.random() * 6.28
    }));
    function size() {
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      w = cv.clientWidth; h = cv.clientHeight;
      cv.width = w * dpr; cv.height = h * dpr; ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }
    function frame() {
      ctx.clearRect(0, 0, w, h);
      // drifting particles
      dots.forEach(d => {
        d.ph += 0.01;
        const px = d.x * w + Math.sin(d.ph) * 14;
        const py = (d.y + Math.sin(t * d.sp * 60 + d.ph) * .01) * h;
        ctx.beginPath(); ctx.arc(px, py, d.r, 0, 6.283);
        ctx.fillStyle = 'rgba(255,180,120,' + (0.10 + Math.abs(Math.sin(d.ph)) * .22) + ')';
        ctx.fill();
      });
      // waves
      waves.forEach(wv => {
        ctx.beginPath(); ctx.moveTo(0, h);
        for (let x = 0; x <= w; x += 8) {
          const y = wv.y * h + Math.sin(x * wv.len + t * wv.sp * 60) * wv.amp
                    + Math.sin(x * wv.len * .5 + t * wv.sp * 30) * wv.amp * .4;
          ctx.lineTo(x, y);
        }
        ctx.lineTo(w, h); ctx.closePath();
        ctx.fillStyle = wv.col; ctx.fill();
      });
      t += 1; raf = requestAnimationFrame(frame);
    }
    size(); if (!reduced) frame(); else { t = 40; frame(); cancelAnimationFrame(raf); }
    window.addEventListener('resize', size);
    // pause when tab hidden (perf)
    document.addEventListener('visibilitychange', () => {
      if (document.hidden) cancelAnimationFrame(raf);
      else if (!reduced) frame();
    });
  }

  /* -------------------------------------------------
     3. NAV: scroll state, dark-over-hero, mobile menu
  --------------------------------------------------*/
  const nav = $('#nav'), hero = $('#home');
  const onScroll = () => {
    nav.classList.toggle('scrolled', window.scrollY > 40);
    if (hero) {
      const past = window.scrollY > hero.offsetHeight - 90;
      nav.classList.toggle('on-dark', !past);
    }
  };
  window.addEventListener('scroll', onScroll, { passive: true }); onScroll();

  const toggle = $('#navToggle'), menu = $('#mobileMenu');
  toggle?.addEventListener('click', () => {
    const open = menu.classList.toggle('open');
    toggle.classList.toggle('open', open);
    body.classList.toggle('no-scroll', open);
  });
  $$('#mobileMenu a').forEach(a => a.addEventListener('click', () => {
    menu.classList.remove('open'); toggle.classList.remove('open'); body.classList.remove('no-scroll');
  }));

  // smooth-scroll for same-page anchors
  $$('a[href^="#"]').forEach(a => a.addEventListener('click', e => {
    const id = a.getAttribute('href');
    if (id.length > 1) { const el = $(id); if (el) { e.preventDefault(); el.scrollIntoView({ behavior: 'smooth' }); } }
  }));

  /* -------------------------------------------------
     4. SCROLL REVEALS  (fail-safe: content never stays hidden)
  --------------------------------------------------*/
  const revealAll = () => $$('.reveal').forEach(el => { el.classList.remove('armed'); el.classList.add('in'); });
  try {
    if ('IntersectionObserver' in window && !reduced) {
      const io = new IntersectionObserver((entries) => {
        entries.forEach(en => { if (en.isIntersecting) { en.target.classList.remove('armed'); en.target.classList.add('in'); io.unobserve(en.target); } });
      }, { threshold: .12, rootMargin: '0px 0px -50px 0px' });
      $$('.reveal').forEach(el => { el.classList.add('armed'); io.observe(el); });
    } else { revealAll(); }
  } catch (e) { revealAll(); }
  // Hard failsafe — if anything hitches, force every section visible.
  setTimeout(revealAll, 3200);
  window.addEventListener('load', () => setTimeout(revealAll, 1200));

  /* -------------------------------------------------
     5. STAT COUNTERS
  --------------------------------------------------*/
  const counters = $$('[data-count]');
  const cio = new IntersectionObserver((entries) => {
    entries.forEach(en => {
      if (!en.isIntersecting) return;
      const el = en.target, target = +el.dataset.count, suf = el.dataset.suffix || '';
      const dur = 1500, t0 = performance.now();
      const tick = (now) => {
        const p = Math.min((now - t0) / dur, 1);
        const val = Math.floor((1 - Math.pow(1 - p, 3)) * target);
        el.textContent = val.toLocaleString() + suf;
        if (p < 1) requestAnimationFrame(tick);
      };
      requestAnimationFrame(tick); cio.unobserve(el);
    });
  }, { threshold: .6 });
  counters.forEach(c => cio.observe(c));

  /* -------------------------------------------------
     6. FAQ ACCORDION
  --------------------------------------------------*/
  $$('.faq-item').forEach(item => {
    const q = $('.faq-q', item), a = $('.faq-a', item);
    q.addEventListener('click', () => {
      const open = item.classList.contains('open');
      $$('.faq-item').forEach(o => { o.classList.remove('open'); $('.faq-a', o).style.maxHeight = null; });
      if (!open) { item.classList.add('open'); a.style.maxHeight = a.scrollHeight + 'px'; }
    });
  });

  /* -------------------------------------------------
     7. TESTIMONIAL DOTS
  --------------------------------------------------*/
  const track = $('#tstTrack'), dotsWrap = $('#tstDots');
  if (track && dotsWrap) {
    const cards = $$('.tcard', track);
    cards.forEach((_, i) => {
      const b = document.createElement('button');
      b.addEventListener('click', () => cards[i].scrollIntoView({ behavior: 'smooth', inline: 'center', block: 'nearest' }));
      dotsWrap.appendChild(b);
    });
    const dots = $$('button', dotsWrap);
    const sio = new IntersectionObserver((entries) => {
      entries.forEach(en => {
        if (en.isIntersecting) {
          const i = cards.indexOf(en.target);
          dots.forEach((d, di) => d.classList.toggle('active', di === i));
        }
      });
    }, { root: track, threshold: .6 });
    cards.forEach(c => sio.observe(c));
    dots[0]?.classList.add('active');
  }

  /* -------------------------------------------------
     8. CONTACT FORM (Netlify-ready + graceful success)
  --------------------------------------------------*/
  const form = $('#contactForm');
  form?.addEventListener('submit', (e) => {
    // If deployed on Netlify, forms post natively. This gives instant UX feedback.
    const data = new FormData(form);
    if (location.hostname.includes('netlify') || form.dataset.netlify) {
      e.preventDefault();
      fetch('/', { method: 'POST', headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
        body: new URLSearchParams(data).toString() })
        .then(showSuccess).catch(showSuccess); // show success even offline/local
    } else { e.preventDefault(); showSuccess(); }
  });
  function showSuccess() {
    form.style.display = 'none';
    $('#formSuccess').classList.add('show');
  }

  /* -------------------------------------------------
     9. YEAR
  --------------------------------------------------*/
  $('#year').textContent = new Date().getFullYear();

  /* -------------------------------------------------
     10. GSAP SCROLL PARALLAX (subtle)
  --------------------------------------------------*/
  if (window.gsap && window.ScrollTrigger && !reduced) {
    gsap.registerPlugin(ScrollTrigger);
    gsap.to('.hero-runner', { yPercent: -18, ease: 'none',
      scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom top', scrub: true } });
    gsap.to('.about-media .accent-blob', { rotation: 40, ease: 'none',
      scrollTrigger: { trigger: '.about-media', start: 'top bottom', end: 'bottom top', scrub: true } });
  }
})();
