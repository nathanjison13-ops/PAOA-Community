(() => {
  'use strict';

  const config = window.PAOA_CONFIG || {};
  const notice = document.getElementById('notice');
  const skeleton = document.getElementById('skeletonScreen');
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  let noticeTimer = 0;
  let loaderTimer = 0;
  let loaderShown = false;
  let loaderFinished = false;

  function showNotice(message) {
    if (!notice) return;
    notice.textContent = message;
    notice.classList.add('show');
    window.clearTimeout(noticeTimer);
    noticeTimer = window.setTimeout(() => notice.classList.remove('show'), 3400);
  }

  function validDiscordInvite(value) {
    if (typeof value !== 'string') return false;
    try {
      const url = new URL(value.trim());
      return url.protocol === 'https:' && (
        (url.hostname === 'discord.gg' && /^\/[a-z0-9_-]+\/?$/i.test(url.pathname)) ||
        (url.hostname === 'discord.com' && /^\/invite\/[a-z0-9_-]+\/?$/i.test(url.pathname))
      );
    } catch {
      return false;
    }
  }

  function validSupportUrl(value) {
    if (typeof value !== 'string') return false;
    try {
      const url = new URL(value.trim());
      return url.protocol === 'https:' &&
        (url.hostname === 'buymeacoffee.com' || url.hostname === 'www.buymeacoffee.com') &&
        /^\/[a-z0-9_-]+\/?$/i.test(url.pathname);
    } catch {
      return false;
    }
  }

  function configureLink(link, value, validator, message) {
    if (!link) return false;
    if (validator(value)) {
      link.href = value.trim();
      link.target = '_blank';
      link.rel = 'noopener noreferrer';
      link.removeAttribute('role');
      link.removeAttribute('tabindex');
      link.removeAttribute('aria-disabled');
      link.classList.remove('is-unavailable');
      return true;
    }

    link.removeAttribute('href');
    link.removeAttribute('target');
    link.removeAttribute('rel');
    link.setAttribute('role', 'button');
    link.setAttribute('tabindex', '0');
    link.setAttribute('aria-disabled', 'true');
    link.classList.add('is-unavailable');
    const explain = event => {
      event.preventDefault();
      showNotice(message);
    };
    link.addEventListener('click', explain);
    link.addEventListener('keydown', event => {
      if (event.key !== 'Enter' && event.key !== ' ') return;
      explain(event);
    });
    return false;
  }

  document.querySelectorAll('.invite-trigger').forEach(link => {
    configureLink(link, config.discordInvite, validDiscordInvite,
      'The Discord invite has not been configured yet.');
  });

  const coffeeLink = document.getElementById('coffeeLink');
  if (coffeeLink) {
    const supportReady = configureLink(coffeeLink, config.buyMeACoffee, validSupportUrl,
      'The support link has not been configured yet.');
    coffeeLink.hidden = !supportReady;
  }

  // The skeleton appears only when the first page load is genuinely taking time.
  // It mirrors the real page and never inserts an artificial delay on fast visits.
  function finishSkeleton() {
    if (loaderFinished) return;
    loaderFinished = true;
    window.clearTimeout(loaderTimer);
    if (!skeleton || !loaderShown) return;
    skeleton.classList.add('is-done');
    window.setTimeout(() => skeleton.remove(), reducedMotion ? 0 : 460);
  }

  if (skeleton) {
    loaderTimer = window.setTimeout(() => {
      if (loaderFinished) return;
      loaderShown = true;
      skeleton.classList.add('is-visible');
    }, 280);

    window.addEventListener('load', () => {
      const fontsReady = document.fonts && document.fonts.ready
        ? Promise.race([document.fonts.ready, new Promise(resolve => window.setTimeout(resolve, 700))])
        : Promise.resolve();
      fontsReady.then(finishSkeleton);
    }, { once: true });
    window.setTimeout(finishSkeleton, 1800);
  }

  // Mobile navigation.
  const menuToggle = document.getElementById('menuToggle');
  const mobileNav = document.getElementById('mobileNav');
  function closeMobileNav() {
    if (!menuToggle || !mobileNav) return;
    menuToggle.setAttribute('aria-expanded', 'false');
    menuToggle.setAttribute('aria-label', 'Open navigation');
    mobileNav.hidden = true;
  }
  if (menuToggle && mobileNav) {
    menuToggle.addEventListener('click', () => {
      const expanded = menuToggle.getAttribute('aria-expanded') === 'true';
      menuToggle.setAttribute('aria-expanded', String(!expanded));
      menuToggle.setAttribute('aria-label', expanded ? 'Open navigation' : 'Close navigation');
      mobileNav.hidden = expanded;
    });
    mobileNav.querySelectorAll('a[href^="#"]').forEach(link => link.addEventListener('click', closeMobileNav));
    document.addEventListener('keydown', event => {
      if (event.key === 'Escape') closeMobileNav();
    });
    window.addEventListener('resize', () => {
      if (window.innerWidth > 850) closeMobileNav();
    }, { passive: true });
  }

  // Scroll palette: the whole canvas changes between the two support colors
  // as the center of the viewport passes through each themed section.
  const themeSections = [...document.querySelectorAll('[data-theme]')];
  if ('IntersectionObserver' in window && themeSections.length) {
    const themeObserver = new IntersectionObserver(entries => {
      const active = entries.filter(entry => entry.isIntersecting)
        .sort((a, b) => Math.abs(a.boundingClientRect.top + a.boundingClientRect.height / 2 - window.innerHeight / 2)
          - Math.abs(b.boundingClientRect.top + b.boundingClientRect.height / 2 - window.innerHeight / 2))[0];
      if (active) {
        document.body.dataset.theme = active.target.dataset.theme;
        const themeColor = document.querySelector('meta[name="theme-color"]');
        if (themeColor) themeColor.setAttribute('content', active.target.dataset.theme === 'pine' ? '#1A382B' : '#F0F4F1');
      }
    }, { threshold: 0, rootMargin: '-42% 0px -42% 0px' });
    themeSections.forEach(section => themeObserver.observe(section));
  }

  // Enter elements once as they reach the viewport; skip all movement when reduced motion is requested.
  const revealItems = document.querySelectorAll('.reveal');
  if ('IntersectionObserver' in window && !reducedMotion) {
    const revealObserver = new IntersectionObserver(entries => {
      entries.forEach(entry => {
        if (!entry.isIntersecting) return;
        entry.target.classList.add('is-visible');
        revealObserver.unobserve(entry.target);
      });
    }, { threshold: 0.13, rootMargin: '0px 0px -28px 0px' });
    revealItems.forEach(item => revealObserver.observe(item));
  } else {
    revealItems.forEach(item => item.classList.add('is-visible'));
  }

  // A small pointer response adds depth to the hero artwork on desktop only.
  const heroArt = document.getElementById('heroArt');
  const finePointer = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
  if (heroArt && finePointer && !reducedMotion && window.innerWidth > 850) {
    let pointerFrame = 0;
    const layers = heroArt.querySelectorAll('[data-depth]');
    heroArt.addEventListener('pointermove', event => {
      const bounds = heroArt.getBoundingClientRect();
      const x = (event.clientX - bounds.left) / bounds.width - 0.5;
      const y = (event.clientY - bounds.top) / bounds.height - 0.5;
      if (pointerFrame) cancelAnimationFrame(pointerFrame);
      pointerFrame = requestAnimationFrame(() => {
        layers.forEach(layer => {
          const depth = Number(layer.dataset.depth) || 1;
          layer.style.setProperty('--pointer-x', (x * depth * 3).toFixed(1) + 'px');
          layer.style.setProperty('--pointer-y', (y * depth * 3).toFixed(1) + 'px');
        });
      });
    }, { passive: true });
    heroArt.addEventListener('pointerleave', () => {
      if (pointerFrame) cancelAnimationFrame(pointerFrame);
      layers.forEach(layer => {
        layer.style.removeProperty('--pointer-x');
        layer.style.removeProperty('--pointer-y');
      });
    }, { passive: true });
  }

  // Reading progress bar and sticky-header state share one animation frame.
  const progress = document.getElementById('scrollProgress');
  const header = document.getElementById('siteHeader');
  let scrollFrame = 0;
  function updateScrollUI() {
    const range = document.documentElement.scrollHeight - window.innerHeight;
    const amount = range > 0 ? Math.min(1, Math.max(0, window.scrollY / range)) : 0;
    if (progress) progress.style.transform = 'scaleX(' + amount.toFixed(4) + ')';
    if (header) header.classList.toggle('is-scrolled', window.scrollY > 20);
    scrollFrame = 0;
  }
  window.addEventListener('scroll', () => {
    if (scrollFrame) return;
    scrollFrame = requestAnimationFrame(updateScrollUI);
  }, { passive: true });
  updateScrollUI();

  // Pause infinite decoration when the page is not visible.
  document.addEventListener('visibilitychange', () => {
    document.body.classList.toggle('page-hidden', document.hidden);
  });
})();