(() => {
  'use strict';

  const config = window.PAOA_CONFIG || {};
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const notice = document.getElementById('notice');
  let noticeTimer = 0;

  function showNotice(message) {
    if (!notice) return;
    notice.textContent = message;
    notice.classList.add('is-visible');
    window.clearTimeout(noticeTimer);
    noticeTimer = window.setTimeout(() => notice.classList.remove('is-visible'), 3600);
  }

  function validDiscordInvite(value) {
    if (typeof value !== 'string') return false;
    try {
      const url = new URL(value.trim());
      const validHost = url.hostname === 'discord.gg' || url.hostname === 'www.discord.gg' ||
        url.hostname === 'discord.com' || url.hostname === 'www.discord.com';
      const validPath = url.hostname.toLowerCase().includes('discord.gg')
        ? /^\/[a-z0-9_-]+\/?$/i.test(url.pathname)
        : /^\/invite\/[a-z0-9_-]+\/?$/i.test(url.pathname);
      return url.protocol === 'https:' && validHost && validPath;
    } catch {
      return false;
    }
  }

  function configureDiscordLink(link) {
    if (!link) return;
    if (validDiscordInvite(config.discordInvite)) {
      link.href = config.discordInvite.trim();
      link.target = '_blank';
      link.rel = 'noopener noreferrer';
      link.removeAttribute('role');
      link.removeAttribute('tabindex');
      link.removeAttribute('aria-disabled');
      link.classList.remove('is-unavailable');
      return;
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
      showNotice('The PAOA Discord invite has not been configured yet.');
    };
    link.addEventListener('click', explain);
    link.addEventListener('keydown', event => {
      if (event.key !== 'Enter' && event.key !== ' ') return;
      explain(event);
    });
  }

  document.querySelectorAll('.invite-trigger').forEach(configureDiscordLink);

  // Mobile navigation: close after choosing a section or pressing Escape.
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
      const open = menuToggle.getAttribute('aria-expanded') === 'true';
      menuToggle.setAttribute('aria-expanded', String(!open));
      menuToggle.setAttribute('aria-label', open ? 'Open navigation' : 'Close navigation');
      mobileNav.hidden = open;
    });
    mobileNav.querySelectorAll('a[href^="#"]').forEach(link => link.addEventListener('click', closeMobileNav));
    document.addEventListener('keydown', event => {
      if (event.key === 'Escape') closeMobileNav();
    });
    window.addEventListener('resize', () => {
      if (window.innerWidth > 820) closeMobileNav();
    }, { passive: true });
  }

  // Feature preview tabs support mouse, touch and arrow-key navigation.
  const tabs = [...document.querySelectorAll('[data-preview-tab]')];
  const panels = [...document.querySelectorAll('[data-preview-panel]')];
  function activatePreview(name, moveFocus = false) {
    tabs.forEach(tab => {
      const active = tab.dataset.previewTab === name;
      tab.classList.toggle('is-active', active);
      tab.setAttribute('aria-selected', String(active));
      tab.tabIndex = active ? 0 : -1;
      if (active && moveFocus) tab.focus();
    });
    panels.forEach(panel => {
      panel.hidden = panel.dataset.previewPanel !== name;
    });
  }
  tabs.forEach((tab, index) => {
    tab.addEventListener('click', () => activatePreview(tab.dataset.previewTab));
    tab.addEventListener('keydown', event => {
      let next = index;
      if (event.key === 'ArrowRight') next = (index + 1) % tabs.length;
      else if (event.key === 'ArrowLeft') next = (index - 1 + tabs.length) % tabs.length;
      else if (event.key === 'Home') next = 0;
      else if (event.key === 'End') next = tabs.length - 1;
      else return;
      event.preventDefault();
      activatePreview(tabs[next].dataset.previewTab, true);
    });
  });

  // Exploded-view layer selector: highlight one real PAOA feature layer at a time.
  const layerButtons = [...document.querySelectorAll('[data-layer-target]')];
  const explodedStack = document.getElementById('explodedStack');
  const explodedLayers = [...document.querySelectorAll('[data-exploded-layer]')];
  function activateExplodedLayer(name) {
    if (explodedStack) explodedStack.dataset.activeLayer = name;
    layerButtons.forEach(button => {
      const active = button.dataset.layerTarget === name;
      button.classList.toggle('is-active', active);
      button.setAttribute('aria-pressed', String(active));
    });
    explodedLayers.forEach(layer => {
      layer.classList.toggle('is-active', layer.dataset.explodedLayer === name);
    });
  }
  layerButtons.forEach(button => {
    button.addEventListener('click', () => activateExplodedLayer(button.dataset.layerTarget));
  });
  if (layerButtons.length) activateExplodedLayer(layerButtons[0].dataset.layerTarget);

  // Reveal once as content enters view. If motion is reduced or IO is unavailable,
  // content remains visible without movement.
  const revealItems = document.querySelectorAll('.reveal');
  if ('IntersectionObserver' in window && !reducedMotion) {
    const revealObserver = new IntersectionObserver(entries => {
      entries.forEach(entry => {
        if (!entry.isIntersecting) return;
        entry.target.classList.add('is-visible');
        revealObserver.unobserve(entry.target);
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -36px 0px' });
    revealItems.forEach(item => revealObserver.observe(item));
  } else {
    revealItems.forEach(item => item.classList.add('is-visible'));
  }

  // The scroll indicator and compact header state share one animation frame.
  const progress = document.getElementById('scrollProgress');
  const header = document.getElementById('siteHeader');
  let scrollFrame = 0;
  function updateScrollUI() {
    const range = document.documentElement.scrollHeight - window.innerHeight;
    const amount = range > 0 ? Math.min(1, Math.max(0, window.scrollY / range)) : 0;
    if (progress) progress.style.transform = `scaleX(${amount.toFixed(4)})`;
    if (header) header.classList.toggle('is-scrolled', window.scrollY > 24);
    scrollFrame = 0;
  }
  window.addEventListener('scroll', () => {
    if (scrollFrame) return;
    scrollFrame = window.requestAnimationFrame(updateScrollUI);
  }, { passive: true });
  updateScrollUI();

  const year = document.getElementById('year');
  if (year) year.textContent = String(new Date().getFullYear());

  // Pause decorative transitions while the page is hidden.
  document.addEventListener('visibilitychange', () => {
    document.body.classList.toggle('page-hidden', document.hidden);
  });
})();