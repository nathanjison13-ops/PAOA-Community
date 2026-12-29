(() => {
  'use strict';

  const config = window.PAOA_CONFIG || {};
  const notice = document.getElementById('notice');
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  let noticeTimer = 0;

  function showNotice(message) {
    if (!notice) return;
    notice.textContent = message;
    notice.classList.add('show');
    window.clearTimeout(noticeTimer);
    noticeTimer = window.setTimeout(() => notice.classList.remove('show'), 3400);
  }

  function isDiscordInvite(value) {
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

  function isBuyMeACoffeeUrl(value) {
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

  function configureExternalLink(link, value, validator, message, options = {}) {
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

  const discordValid = isDiscordInvite(config.discordInvite);
  document.querySelectorAll('.invite-trigger').forEach(link => {
    configureExternalLink(
      link,
      config.discordInvite,
      isDiscordInvite,
      'The Discord invite has not been configured yet.'
    );
  });

  const coffeeLink = document.getElementById('coffeeLink');
  if (coffeeLink) {
    const coffeeValid = configureExternalLink(
      coffeeLink,
      config.buyMeACoffee,
      isBuyMeACoffeeUrl,
      'The support link has not been configured yet.'
    );
    coffeeLink.hidden = !coffeeValid;
  }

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
      if (window.innerWidth > 900) closeMobileNav();
    }, { passive: true });
  }

  const revealItems = document.querySelectorAll('.reveal');
  if ('IntersectionObserver' in window && !reducedMotion) {
    const observer = new IntersectionObserver(entries => {
      entries.forEach(entry => {
        if (!entry.isIntersecting) return;
        entry.target.classList.add('is-visible');
        observer.unobserve(entry.target);
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -32px 0px' });
    revealItems.forEach(item => observer.observe(item));
  } else {
    revealItems.forEach(item => item.classList.add('is-visible'));
  }

  const heroVisual = document.querySelector('.hero-visual');
  const finePointer = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
  if (heroVisual && !reducedMotion && finePointer && window.innerWidth > 900) {
    let frame = 0;
    const layers = heroVisual.querySelectorAll('[data-depth]');
    heroVisual.addEventListener('pointermove', event => {
      const bounds = heroVisual.getBoundingClientRect();
      const x = ((event.clientX - bounds.left) / bounds.width) - 0.5;
      const y = ((event.clientY - bounds.top) / bounds.height) - 0.5;
      if (frame) cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => {
        heroVisual.style.setProperty('--tilt-x', (x * 2.4).toFixed(2) + 'deg');
        heroVisual.style.setProperty('--tilt-y', (-y * 2.4).toFixed(2) + 'deg');
        layers.forEach(layer => {
          const depth = Number(layer.dataset.depth) || 1;
          layer.style.setProperty('--move-x', (x * depth * -4).toFixed(1) + 'px');
          layer.style.setProperty('--move-y', (y * depth * -4).toFixed(1) + 'px');
          layer.style.setProperty('--move-z', (depth * 5) + 'px');
        });
      });
    }, { passive: true });
    heroVisual.addEventListener('pointerleave', () => {
      if (frame) cancelAnimationFrame(frame);
      heroVisual.style.setProperty('--tilt-x', '0deg');
      heroVisual.style.setProperty('--tilt-y', '0deg');
      layers.forEach(layer => {
        layer.style.removeProperty('--move-x');
        layer.style.removeProperty('--move-y');
        layer.style.removeProperty('--move-z');
      });
    }, { passive: true });
  }
})();