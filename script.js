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

  ['discordLink', 'finalDiscordLink'].forEach(id => {
    const link = document.getElementById(id);
    if (!link) return;
    if (config.discordInvite && /^https:\/\/(discord\.gg|discord\.com\/invite)\//i.test(config.discordInvite)) {
      link.href = config.discordInvite;
    } else {
      link.addEventListener('click', event => {
        event.preventDefault();
        showNotice('The Discord invite will be connected when the server is ready.');
      });
    }
  });

  const coffee = document.getElementById('coffeeLink');
  if (coffee) {
    if (config.buyMeACoffee && /^https:\/\/(www\.)?buymeacoffee\.com\//i.test(config.buyMeACoffee)) {
      coffee.href = config.buyMeACoffee;
    } else {
      coffee.addEventListener('click', event => {
        event.preventDefault();
        showNotice('The Buy Me a Coffee link has not been added yet.');
      });
    }
  }

  // The code columns stay on fixed x-coordinates and scroll in one direction only.
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const canvas = document.getElementById('codeBackdrop');
  const context = canvas && canvas.getContext('2d', { alpha: false, desynchronized: true });

  if (context) {
    const codeSets = [
      ['const app = createApplication();','import { render } from "./runtime";','class Workspace extends Editor {','  constructor(options) {','    super(options);','    this.ready = true;','  }','  async initialize() {','    await this.loadProjects();','    return this.mount();','  }','}','export default Workspace;','function compile(source) {','  const ast = parse(source);','  return optimize(ast);','}'],
      ['fn main() -> Result<(), Error> {','  let project = Project::new();','  project.initialize()?;','  project.run()','}','struct Project {','  name: String,','  modules: Vec<Module>,','}','impl Project {','  fn build(&self) {','    self.modules.iter();','  }','}'],
      ['interface Developer {','  name: string;','  projects: Project[];','  build(): Promise<void>;','}','type Status = "ready" | "working";','const state: Status = "working";','export async function start() {','  await workspace.open();','  return state;','}'],
      ['#include <iostream>','class Engine {','public:','  void initialize();','  void update(float dt);','private:','  bool running = true;','};','void Engine::update(float dt) {','  if (!running) return;','  tick(dt);','}']
    ];
    const colors = ['#91b9ff','#b7a6f5','#91d5ae','#d7bd88','#8c9bb8','#b2c0d7'];
    let width = 0;
    let height = 0;
    let pixelRatio = 1;
    let frame = 0;
    let animation = 0;
    let lastDraw = 0;

    function resizeCanvas() {
      pixelRatio = Math.min(window.devicePixelRatio || 1, 1.5);
      width = window.innerWidth;
      height = window.innerHeight;
      canvas.width = Math.round(width * pixelRatio);
      canvas.height = Math.round(height * pixelRatio);
      canvas.style.width = width + 'px';
      canvas.style.height = height + 'px';
      context.setTransform(pixelRatio, 0, 0, pixelRatio, 0, 0);
      paintStatic();
    }

    function paintPixels() {
      const cell = 38;
      const columns = Math.ceil(width / cell);
      const rows = Math.ceil(height / cell);
      for (let row = 0; row < rows; row++) {
        for (let column = 0; column < columns; column++) {
          const seed = (column * 92821 + row * 68917 + column * row * 31) % 101;
          if (seed < 7) {
            const x = column * cell + 7 + (seed % 9);
            const y = row * cell + 8 + (seed % 11);
            context.globalAlpha = 0.10 + (seed % 4) * 0.025;
            context.fillStyle = seed % 2 ? '#9daeff' : '#8bd9b5';
            context.fillRect(x, y, 2 + (seed % 2), 2 + (seed % 2));
          }
        }
      }
      context.globalAlpha = 1;
    }

    function paintStatic() {
      context.fillStyle = '#07090e';
      context.fillRect(0, 0, width, height);
      paintPixels();
      const markers = ['{ }', '</>', '0x', '::', '[]', '=>'];
      context.font = '11px "DM Mono", monospace';
      for (let index = 0; index < markers.length; index++) {
        const x = 42 + ((index * 173) % Math.max(1, width - 70));
        const y = 100 + ((index * 137) % Math.max(1, height - 120));
        context.globalAlpha = 0.13;
        context.fillStyle = colors[index % colors.length];
        context.fillText(markers[index], x, y);
      }
      context.globalAlpha = 1;
    }

    function draw(timestamp) {
      if (document.hidden) {
        animation = 0;
        return;
      }
      if (timestamp - lastDraw < 24) {
        animation = requestAnimationFrame(draw);
        return;
      }
      lastDraw = timestamp;

      context.fillStyle = '#07090e';
      context.fillRect(0, 0, width, height);
      paintPixels();

      const lineHeight = 29;
      const columnWidth = 450;
      const columns = Math.ceil(width / columnWidth) + 1;
      const scrollDistance = timestamp * 0.0062;
      context.font = '11px "DM Mono", monospace';
      context.textBaseline = 'middle';

      for (let column = 0; column < columns; column++) {
        const x = 26 + column * columnWidth;
        const lines = codeSets[column % codeSets.length];
        const firstWorldRow = Math.floor(scrollDistance / lineHeight);
        const visibleRows = Math.ceil(height / lineHeight) + 2;

        for (let visibleRow = -1; visibleRow < visibleRows; visibleRow++) {
          const worldRow = firstWorldRow + visibleRow;
          const y = worldRow * lineHeight - scrollDistance;
          const lineIndex = ((worldRow + column * 5) % lines.length + lines.length) % lines.length;
          const distance = Math.abs((y - height * 0.5) / Math.max(1, height * 0.7));
          const alpha = Math.max(0.055, 0.23 - distance * 0.13) * (column % 2 ? 0.72 : 1);

          context.globalAlpha = alpha;
          context.fillStyle = '#63718a';
          context.fillText(String(lineIndex + 1).padStart(2, '0'), x, y);
          context.globalAlpha = alpha * 1.1;
          context.fillStyle = colors[(lineIndex + column) % colors.length];
          context.fillText(lines[lineIndex], x + 29, y);
        }
      }

      context.globalAlpha = 1;
      animation = requestAnimationFrame(draw);
      frame++;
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

  // Accessible, keyboard-operable before/after reveal slider.
  const comparison = document.getElementById('comparison');
  const slider = document.getElementById('compareSlider');

  if (comparison && slider) {
    function updateComparison() {
      const value = Math.max(0, Math.min(100, Number(slider.value) || 0));
      comparison.style.setProperty('--split', value + '%');
      slider.setAttribute('aria-valuetext', 'Before ' + value + ' percent, after ' + (100 - value) + ' percent');
    }
    slider.addEventListener('input', updateComparison);
    slider.addEventListener('change', updateComparison);
    updateComparison();
  }

  // Keep the terminal character motion lightweight and stationary in layout.
  const ascii = document.getElementById('asciiArt');
  if (ascii && !reducedMotion) {
    const frames = [
      [
        '       .---------------------------.',
        '       |        PAOA ONLINE         |',
        '       |       CODE / CREATE        |',
        '       |       SHARE / BUILD        |',
        "       '-------------+-------------'",
        '                     |',
        '                _____|_____',
        '               |  _     _  |',
        '               | | |   | | |',
        '               | |_______| |',
        '               |___________|',
        '                   /_____\\'
      ].join('\n'),
      [
        '       .---------------------------.',
        '       |      * PAOA ONLINE        |',
        '       |       CODE / CREATE        |',
        '       |       SHARE / BUILD        |',
        "       '-------------+-------------'",
        '                     |',
        '                _____|_____',
        '               |  o     o  |',
        '               | | |   | | |',
        '               | |_______| |',
        '               |___________|',
        '                   /_____\\'
      ].join('\n'),
      [
        '       .---------------------------.',
        '       |        PAOA ONLINE         |',
        '       |      + CODE / CREATE       |',
        '       |       SHARE / BUILD        |',
        "       '-------------+-------------'",
        '                     |',
        '                _____|_____',
        '               |  ^     ^  |',
        '               | | |   | | |',
        '               | |_______| |',
        '               |___________|',
        '                   /_____\\'
      ].join('\n')
    ];
    let frameIndex = 0;
    window.setInterval(() => {
      if (document.hidden) return;
      ascii.style.opacity = '0.5';
      window.setTimeout(() => {
        frameIndex = (frameIndex + 1) % frames.length;
        ascii.textContent = frames[frameIndex];
        ascii.style.opacity = '1';
      }, 100);
    }, 850);
  }
})();