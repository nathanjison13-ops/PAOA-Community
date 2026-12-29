(() => {
  'use strict';

  const config = window.PAOA_CONFIG || {};
  const notice = document.getElementById('notice');
  let noticeTimer = 0;

  function showNotice(message) {
    if (!notice) return;
    notice.textContent = message;
    notice.classList.add('show');
    window.clearTimeout(noticeTimer);
    noticeTimer = window.setTimeout(() => notice.classList.remove('show'), 3200);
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

  function configureExternalLink(id, value, isValid, message) {
    const link = document.getElementById(id);
    if (!link) return;

    if (isValid(value)) {
      link.href = value.trim();
      link.target = '_blank';
      link.rel = 'noopener noreferrer';
      link.removeAttribute('role');
      link.removeAttribute('tabindex');
      link.removeAttribute('aria-disabled');
      return;
    }

    // Avoid leaving an unconfigured CTA pointing back to this page with href="#".
    link.removeAttribute('href');
    link.removeAttribute('target');
    link.removeAttribute('rel');
    link.setAttribute('role', 'button');
    link.setAttribute('tabindex', '0');
    link.setAttribute('aria-disabled', 'true');

    const explainUnavailable = event => {
      event.preventDefault();
      showNotice(message);
    };
    link.addEventListener('click', explainUnavailable);
    link.addEventListener('keydown', event => {
      if (event.key !== 'Enter' && event.key !== ' ') return;
      explainUnavailable(event);
    });
  }

  configureExternalLink('discordLink', config.discordInvite, isDiscordInvite,
    'The Discord invite has not been configured yet.');
  configureExternalLink('finalDiscordLink', config.discordInvite, isDiscordInvite,
    'The Discord invite has not been configured yet.');
  configureExternalLink('coffeeLink', config.buyMeACoffee, isBuyMeACoffeeUrl,
    'The Buy Me a Coffee link has not been configured yet.');

  // Type code character-by-character in fixed positions. Nothing drifts or rocks.
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const canvas = document.getElementById('codeBackdrop');
  const context = canvas && canvas.getContext('2d', { alpha: false, desynchronized: true });

  if (context) {
    const codeSets = [
      ['const app = createApplication();','import { render } from "./runtime";','class Workspace extends Editor {','  constructor(options) {','    super(options);','    this.ready = true;','  }','  async initialize() {','    await this.loadProjects();','    return this.mount();','  }','}','export default Workspace;','function compile(source) {','  const ast = parse(source);','  return optimize(ast);'],
      ['fn main() -> Result<(), Error> {','  let project = Project::new();','  project.initialize()?;','  project.run()','}','struct Project {','  name: String,','  modules: Vec<Module>,','}','impl Project {','  fn build(&self) {','    self.modules.iter();','  }'],
      ['interface Developer {','  name: string;','  projects: Project[];','  build(): Promise<void>;','}','type Status = "ready" | "working";','const state: Status = "working";','export async function start() {','  await workspace.open();','  return state;','}'],
      ['#include <iostream>','class Engine {','public:','  void initialize();','  void update(float dt);','private:','  bool running = true;','};','void Engine::update(float dt) {','  if (!running) return;','  tick(dt);']
    ];
    const colors = ['#91b9ff','#b7a6f5','#91d5ae','#d7bd88','#8c9bb8','#b2c0d7'];
    const baseLayer = document.createElement('canvas');
    const baseContext = baseLayer.getContext('2d', { alpha: false });
    let width = 0;
    let height = 0;
    let pixelRatio = 1;
    let slots = [];
    let animation = 0;
    let lastDraw = 0;

    function buildBaseLayer() {
      baseLayer.width = canvas.width;
      baseLayer.height = canvas.height;
      baseContext.setTransform(pixelRatio, 0, 0, pixelRatio, 0, 0);
      baseContext.fillStyle = '#24354b';
      baseContext.fillRect(0, 0, width, height);

      const cell = 38;
      const pixelColumns = Math.ceil(width / cell);
      const pixelRows = Math.ceil(height / cell);
      for (let row = 0; row < pixelRows; row++) {
        for (let column = 0; column < pixelColumns; column++) {
          const seed = (column * 92821 + row * 68917 + column * row * 31) % 101;
          if (seed < 7) {
            baseContext.globalAlpha = 0.23 + (seed % 4) * 0.035;
            baseContext.fillStyle = seed % 2 ? '#9daeff' : '#8bd9b5';
            baseContext.fillRect(column * cell + 7 + (seed % 9), row * cell + 8 + (seed % 11), 2 + (seed % 2), 2 + (seed % 2));
          }
        }
      }
      const markers = ['{ }', '</>', '0x', '::', '[]', '=>'];
      baseContext.font = '11px "DM Mono", monospace';
      markers.forEach((marker, index) => {
        baseContext.globalAlpha = 0.34;
        baseContext.fillStyle = colors[index % colors.length];
        baseContext.fillText(marker, 42 + ((index * 173) % Math.max(1, width - 70)), 100 + ((index * 137) % Math.max(1, height - 120)));
      });
      baseContext.globalAlpha = 1;
    }

    function resizeCanvas() {
      pixelRatio = Math.min(window.devicePixelRatio || 1, 1.5);
      width = window.innerWidth;
      height = window.innerHeight;
      canvas.width = Math.round(width * pixelRatio);
      canvas.height = Math.round(height * pixelRatio);
      canvas.style.width = width + 'px';
      canvas.style.height = height + 'px';
      context.setTransform(pixelRatio, 0, 0, pixelRatio, 0, 0);

      const columnWidth = width < 520 ? Math.max(330, width - 34) : 440;
      const columnCount = Math.ceil(width / columnWidth) + 1;
      const rowCount = Math.ceil(height / 28) + 1;
      slots = [];
      for (let column = 0; column < columnCount; column++) {
        const lines = codeSets[column % codeSets.length];
        for (let row = 0; row < rowCount; row++) {
          const lineIndex = (row * 3 + column * 5) % lines.length;
          const text = lines[lineIndex];
          slots.push({
            x: 22 + column * columnWidth,
            y: 22 + row * 28,
            text,
            color: colors[(lineIndex + column) % colors.length],
            phase: (row * 337 + column * 811) % 7000,
            width: Math.min(columnWidth - 28, Math.max(80, text.length * 7))
          });
        }
      }
      buildBaseLayer();
      if (reducedMotion) drawStaticCode();
    }

    function drawStaticCode() {
      context.setTransform(1, 0, 0, 1, 0, 0);
      context.drawImage(baseLayer, 0, 0);
      context.setTransform(pixelRatio, 0, 0, pixelRatio, 0, 0);
      context.font = '10px "DM Mono", monospace';
      context.textBaseline = 'middle';
      slots.forEach(slot => {
        context.globalAlpha = 0.27;
        context.fillStyle = slot.color;
        context.fillText(slot.text, slot.x, slot.y);
      });
      context.globalAlpha = 1;
    }

    function draw(timestamp) {
      if (document.hidden) {
        animation = 0;
        return;
      }
      if (timestamp - lastDraw < 32) {
        animation = requestAnimationFrame(draw);
        return;
      }
      lastDraw = timestamp;
      context.setTransform(1, 0, 0, 1, 0, 0);
      context.drawImage(baseLayer, 0, 0);
      context.setTransform(pixelRatio, 0, 0, pixelRatio, 0, 0);
      context.font = '10px "DM Mono", monospace';
      context.textBaseline = 'middle';

      const cycleLength = 9400;
      const characterDelay = 42;
      const typeStart = 250;
      for (const slot of slots) {
        const elapsed = (timestamp + slot.phase) % cycleLength;
        const visibleCharacters = Math.max(0, Math.min(slot.text.length, Math.floor((elapsed - typeStart) / characterDelay)));
        if (!visibleCharacters) continue;

        const typedText = slot.text.slice(0, visibleCharacters);
        context.globalAlpha = 0.34;
        context.fillStyle = '#65728a';
        context.fillText('>', slot.x - 12, slot.y);
        context.globalAlpha = 0.58;
        context.fillStyle = slot.color;
        context.fillText(typedText, slot.x, slot.y, slot.width);

        if (visibleCharacters < slot.text.length) {
          const caretX = slot.x + context.measureText(typedText).width + 2;
          context.globalAlpha = 0.68;
          context.fillStyle = '#bac7ff';
          context.fillRect(caretX, slot.y - 5, 1, 10);
        }
      }
      context.globalAlpha = 1;
      animation = requestAnimationFrame(draw);
    }

    function startAnimation() {
      if (!reducedMotion && !animation) {
        lastDraw = 0;
        animation = requestAnimationFrame(draw);
      }
    }

    function stopAnimation() {
      if (animation) cancelAnimationFrame(animation);
      animation = 0;
    }

    resizeCanvas();
    startAnimation();
    window.addEventListener('resize', resizeCanvas, { passive: true });
    document.addEventListener('visibilitychange', () => {
      if (document.hidden) stopAnimation();
      else startAnimation();
    });
  }



  // Reveal sections as they enter view. Content remains available without motion.
  const revealItems = document.querySelectorAll('.reveal');
  if ('IntersectionObserver' in window && !reducedMotion) {
    const revealObserver = new IntersectionObserver(entries => {
      entries.forEach(entry => {
        if (!entry.isIntersecting) return;
        entry.target.classList.add('is-visible');
        revealObserver.unobserve(entry.target);
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -35px 0px' });
    revealItems.forEach(item => revealObserver.observe(item));
  } else {
    revealItems.forEach(item => item.classList.add('is-visible'));
  }

  // Build a crisp 13x13 pixel mascot from a tiny text pattern.
  const mascot = document.getElementById('pixelMascot');
  if (mascot) {
    const pattern = [
      '0000011111000','0001111111110','0011111111111',
      '0111100110011','0111100110011','1111111111111',
      '1110111111101','1110011111001','0111000000011',
      '0011111111110','0001111111110','0000111111100','0000011111000'
    ];
    const cells = document.createDocumentFragment();
    pattern.forEach((line, row) => {
      [...line].forEach((value, column) => {
        const cell = document.createElement('span');
        cell.className = value === '1' ? 'pixel-cell is-lit' : 'pixel-cell';
        if (value === '1' && (row + column) % 7 === 0) cell.classList.add('mint');
        cell.style.animationDelay = ((row * 13 + column) * 8) + 'ms';
        cells.appendChild(cell);
      });
    });
    mascot.appendChild(cells);
  }

  // Pointer-driven 3D parallax; disabled on touch and reduced-motion devices.
  const pixelStage = document.getElementById('pixelStage');
  if (pixelStage && !reducedMotion && window.matchMedia('(hover:hover) and (pointer:fine)').matches) {
    let pointerFrame = 0;
    pixelStage.addEventListener('pointermove', event => {
      const bounds = pixelStage.getBoundingClientRect();
      const x = (event.clientX - bounds.left) / bounds.width - 0.5;
      const y = (event.clientY - bounds.top) / bounds.height - 0.5;
      if (pointerFrame) cancelAnimationFrame(pointerFrame);
      pointerFrame = requestAnimationFrame(() => {
        pixelStage.style.setProperty('--tilt-x', (x * 7).toFixed(2) + 'deg');
        pixelStage.style.setProperty('--tilt-y', (-y * 6).toFixed(2) + 'deg');
        pixelStage.style.setProperty('--px', (x * 18).toFixed(1) + 'px');
        pixelStage.style.setProperty('--py', (y * 18).toFixed(1) + 'px');
        pixelStage.querySelectorAll('[data-depth]').forEach(layer => {
          const depth = Number(layer.dataset.depth) || 1;
          layer.style.setProperty('--parallax-x', (x * depth * -7).toFixed(1) + 'px');
          layer.style.setProperty('--parallax-y', (y * depth * -7).toFixed(1) + 'px');
          layer.style.setProperty('--parallax-z', (depth * 12) + 'px');
        });
      });
    }, { passive: true });
    pixelStage.addEventListener('pointerleave', () => {
      if (pointerFrame) cancelAnimationFrame(pointerFrame);
      pixelStage.style.setProperty('--tilt-x', '0deg');
      pixelStage.style.setProperty('--tilt-y', '0deg');
      pixelStage.style.setProperty('--px', '0px');
      pixelStage.style.setProperty('--py', '0px');
      pixelStage.querySelectorAll('[data-depth]').forEach(layer => {
        layer.style.removeProperty('--parallax-x');
        layer.style.removeProperty('--parallax-y');
        layer.style.removeProperty('--parallax-z');
      });
    }, { passive: true });
  }

  // ASCII terminal content is intentionally static; its caret provides a quiet live signal.
})();