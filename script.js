(() => {
  'use strict';
  const root = document.documentElement;
  root.classList.add('js');

  const $ = (sel, ctx = document) => ctx.querySelector(sel);
  const $$ = (sel, ctx = document) => [...ctx.querySelectorAll(sel)];
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // Product screenshots. Drop the image files into assets/screens/ using these names
  // (or edit the paths/captions here). Missing files show a "coming soon" placeholder.
  const GALLERIES = {
    qapipex: {
      title: 'QAPipeX Screens',
      screens: [
        { src: 'assets/screens/qapipex-1.png', caption: 'Dashboard: projects, test runs and approved test cases at a glance' },
        { src: 'assets/screens/qapipex-2.png', caption: 'Test case steps: structured, reviewable actions with expected results' },
        { src: 'assets/screens/qapipex-3.png', caption: 'Test Suites & Cases: filter by pending, approved or rejected' },
        { src: 'assets/screens/qapipex-4.png', caption: 'Test Runs: failed test with error, screenshot and trace as evidence' },
        { src: 'assets/screens/qapipex-5.png', caption: 'Reports: pass rate by project and failure trends' },
      ],
    },
    errorzero: {
      title: 'ErrorZero Screens',
      screens: [
        { src: 'assets/screens/errorzero-1.png', caption: 'Overview: active bugs, priority breakdown and resolution trend' },
        { src: 'assets/screens/errorzero-2.png', caption: 'Bug Triage: search and filter bugs by project, status and date' },
        { src: 'assets/screens/errorzero-3.png', caption: 'Project Analytics: opened vs closed trend, detection source and resolution time' },
        { src: 'assets/screens/errorzero-4.png', caption: 'Automation API: project-scoped keys let test tools file bugs directly' },
        { src: 'assets/screens/errorzero-5.png', caption: 'New Bug: severity, priority, labels, steps to reproduce and expected vs actual' },
      ],
    },
  };

  /* 1. Footer year */
  $('#year').textContent = new Date().getFullYear();

  /* 2. Header border on scroll */
  const header = $('.site-header');
  const onScroll = () => header.classList.toggle('scrolled', window.scrollY > 8);
  onScroll();
  window.addEventListener('scroll', onScroll, { passive: true });

  /* 3. Mobile menu */
  const toggle = $('.nav-toggle');
  const nav = $('#site-nav');
  const setMenu = (open) => {
    toggle.setAttribute('aria-expanded', String(open));
    nav.classList.toggle('open', open);
  };
  toggle.addEventListener('click', () => setMenu(toggle.getAttribute('aria-expanded') !== 'true'));
  $$('a', nav).forEach((a) => a.addEventListener('click', () => setMenu(false)));
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape') setMenu(false); });

  /* 4. Reveal on scroll */
  const reveals = $$('.reveal');
  if ('IntersectionObserver' in window && !reduceMotion) {
    const io = new IntersectionObserver((entries) => {
      entries.forEach((en) => {
        if (en.isIntersecting) { en.target.classList.add('in'); io.unobserve(en.target); }
      });
    }, { threshold: 0.12 });
    reveals.forEach((el) => io.observe(el));
  } else {
    reveals.forEach((el) => el.classList.add('in'));
  }

  /* 5. Active nav link (scroll-spy) */
  const links = $$('.site-nav a[href^="#"]:not(.btn)');
  const map = new Map(links.map((a) => [a.getAttribute('href').slice(1), a]));
  if ('IntersectionObserver' in window) {
    const spy = new IntersectionObserver((entries) => {
      entries.forEach((en) => {
        const link = map.get(en.target.id);
        if (!link) return;
        if (en.isIntersecting) {
          links.forEach((l) => l.classList.remove('active'));
          link.classList.add('active');
        }
      });
    }, { rootMargin: '-45% 0px -50% 0px' });
    map.forEach((_, id) => { const s = document.getElementById(id); if (s) spy.observe(s); });
  }

  /* 6. Hero focus list: highlight one item at a time */
  const items = $$('#focus-list li');
  if (items.length && !reduceMotion) {
    let i = 0;
    const tick = () => {
      items.forEach((li, idx) => li.classList.toggle('on', idx === i));
      i = (i + 1) % items.length;
    };
    tick();
    setInterval(tick, 1600);
  } else if (items[0]) {
    items[0].classList.add('on');
  }

  /* 6b. Hero orbit: icons travel around a tilted ellipse, passing behind and in front of the photo */
  const orbit = $('#orbit');
  if (orbit) {
    const photo = $('.orbit-photo', orbit);
    const icons = $$('.orbit-icon', orbit);
    const SPEED = 0.4;                       // rad/s, about 16s per loop
    const step = (Math.PI * 2) / icons.length;
    let rx = 0, ry = 0;                      // ellipse radii, derived from photo width
    let elapsed = 0;                         // seconds of animation actually played
    let last = 0, raf = 0, visible = false;

    const measure = () => {
      const w = photo.offsetWidth;
      rx = 1.1 * w;
      ry = 0.33 * w;
    };

    const render = (t) => {
      icons.forEach((el, i) => {
        const angle = i * step + SPEED * t;
        const depth = Math.sin(angle);                 // -1 (far) .. 1 (near)
        const k = (depth + 1) / 2;
        const x = rx * Math.cos(angle);
        const y = ry * depth;
        el.style.transform = `translate(${x.toFixed(1)}px, ${y.toFixed(1)}px) scale(${(0.7 + 0.35 * k).toFixed(3)})`;
        el.style.opacity = (0.45 + 0.55 * k).toFixed(3);
        el.style.zIndex = depth > 0 ? 10 : 1;          // in front of the photo / behind it
      });
    };

    const frame = (now) => {
      elapsed += (now - last) / 1000;
      last = now;
      render(elapsed);
      raf = requestAnimationFrame(frame);
    };
    const start = () => {
      if (raf || reduceMotion) return;
      last = performance.now();
      raf = requestAnimationFrame(frame);
    };
    const stop = () => { cancelAnimationFrame(raf); raf = 0; };

    measure();
    render(0);                                         // static positions (also the reduced-motion result)

    if ('ResizeObserver' in window) {
      new ResizeObserver(() => { measure(); render(elapsed); }).observe(orbit);
    } else {
      window.addEventListener('resize', () => { measure(); render(elapsed); });
    }

    if (!reduceMotion) {
      if ('IntersectionObserver' in window) {
        // Only animate while the hero is on screen
        new IntersectionObserver((entries) => {
          visible = entries[0].isIntersecting;
          visible ? start() : stop();
        }).observe(orbit);
      } else {
        start();
      }
    }
  }

  /* 7. Screens gallery pop-up */
  const dlg = $('#gallery');
  const gImg = $('#gallery-img');
  const gMissing = $('#gallery-missing');
  const gCaption = $('#gallery-caption');
  const gCount = $('#gallery-count');
  const gThumbs = $('#gallery-thumbs');
  let current = null; // { screens, index, opener }

  const show = (i) => {
    const { screens } = current;
    current.index = (i + screens.length) % screens.length;
    const s = screens[current.index];
    gMissing.hidden = true;
    gImg.hidden = false;
    gImg.alt = s.caption;
    gImg.src = s.src;
    gCaption.textContent = s.caption;
    gCount.textContent = `${current.index + 1} / ${screens.length}`;
    $$('button', gThumbs).forEach((b, idx) => b.setAttribute('aria-current', String(idx === current.index)));
  };

  gImg.addEventListener('error', () => { gImg.hidden = true; gMissing.hidden = false; });

  const openGallery = (key, opener) => {
    const g = GALLERIES[key];
    if (!g) return;
    current = { screens: g.screens, index: 0, opener };
    $('#gallery-title').textContent = g.title;
    gThumbs.innerHTML = '';
    g.screens.forEach((s, i) => {
      const li = document.createElement('li');
      const b = document.createElement('button');
      b.type = 'button';
      b.setAttribute('aria-label', `Show screen ${i + 1}: ${s.caption}`);
      const t = document.createElement('img');
      t.src = s.src; t.alt = ''; t.loading = 'lazy';
      t.addEventListener('error', () => { t.remove(); b.textContent = String(i + 1); });
      b.appendChild(t);
      b.addEventListener('click', () => show(i));
      li.appendChild(b);
      gThumbs.appendChild(li);
    });
    show(0);
    dlg.showModal();
    document.body.style.overflow = 'hidden';
  };

  $$('[data-gallery]').forEach((btn) =>
    btn.addEventListener('click', () => openGallery(btn.dataset.gallery, btn)));

  $('#gallery-prev').addEventListener('click', () => show(current.index - 1));
  $('#gallery-next').addEventListener('click', () => show(current.index + 1));
  $('#gallery-close').addEventListener('click', () => dlg.close());
  // Click on the dark backdrop closes it
  dlg.addEventListener('click', (e) => { if (e.target === dlg) dlg.close(); });
  dlg.addEventListener('close', () => {
    document.body.style.overflow = '';
    if (current && current.opener) current.opener.focus();
  });
  dlg.addEventListener('keydown', (e) => {
    if (e.key === 'ArrowLeft') show(current.index - 1);
    if (e.key === 'ArrowRight') show(current.index + 1);
  });

  // Touch swipe
  let touchX = null;
  dlg.addEventListener('touchstart', (e) => { touchX = e.touches[0].clientX; }, { passive: true });
  dlg.addEventListener('touchend', (e) => {
    if (touchX === null) return;
    const dx = e.changedTouches[0].clientX - touchX;
    if (Math.abs(dx) > 50) show(current.index + (dx < 0 ? 1 : -1));
    touchX = null;
  });
})();
