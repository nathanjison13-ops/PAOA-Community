(() => {
  const config = window.PAOA_CONFIG || {};
  const notice = document.getElementById('notice');
  let noticeTimer;
  function showNotice(message) {
    if (!notice) return;
    notice.textContent = message;
    notice.classList.add('show');
    clearTimeout(noticeTimer);
    noticeTimer = setTimeout(() => notice.classList.remove('show'), 3200);
  }

  ['discordLink', 'finalDiscordLink'].forEach(id => {
    const link = document.getElementById(id);
    if (!link) return;
    if (config.discordInvite && /^https:\/\/(discord\.gg|discord\.com\/invite)\//i.test(config.discordInvite)) link.href = config.discordInvite;
    else link.addEventListener('click', event => {
      event.preventDefault();
      showNotice('The Discord invite will be connected when the server is ready.');
    });
  });

  const coffee = document.getElementById('coffeeLink');
  if (coffee) {
    if (config.buyMeACoffee && /^https:\/\/(www\.)?buymeacoffee\.com\//i.test(config.buyMeACoffee)) coffee.href = config.buyMeACoffee;
    else coffee.addEventListener('click', event => {
      event.preventDefault();
      showNotice('The Buy Me a Coffee link has not been added yet.');
    });
  }

  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const canvas = document.getElementById('codeBackdrop');
  const ctx = canvas && canvas.getContext('2d', { alpha: false, desynchronized: true });
  if (ctx) {
    const snippets = [
      ['const app = createApplication();','import { render } from "./runtime";','class Workspace extends Editor {','  constructor(options) {','    super(options);','    this.ready = true;','  }','  async initialize() {','    await this.loadProjects();','    return this.mount();','  }','}','export default Workspace;','function compile(source) {','  const ast = parse(source);','  return optimize(ast);','}'],
      ['fn main() -> Result<(), Error> {','  let project = Project::new();','  project.initialize()?;','  project.run()','}','struct Project {','  name: String,','  modules: Vec<Module>,','}','impl Project {','  fn build(&self) {','    self.modules.iter();','  }','}'],
      ['interface Developer {','  name: string;','  projects: Project[];','  build(): Promise<void>;','}','type Status = "ready" | "working";','const state: Status = "working";','export async function start() {','  await workspace.open();','  return state;','}'],
      ['#include <iostream>','class Engine {','public:','  void initialize();','  void update(float dt);','private:','  bool running = true;','};','void Engine::update(float dt) {','  if (!running) return;','  tick(dt);','}']
    ];
    const palette = ['#93baff','#b9a4ff','#91d9b0','#e1c68c','#8b9ab5','#b7c8e5'];
    let width = 0, height = 0, dpr = 1, offset = 0, last = 0, raf = 0;
    function resize() {
      dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      width = window.innerWidth; height = window.innerHeight;
      canvas.width = Math.round(width * dpr); canvas.height = Math.round(height * dpr);
      canvas.style.width = width + 'px'; canvas.style.height = height + 'px';
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.fillStyle = '#07090e'; ctx.fillRect(0, 0, width, height);
    }
    function draw(now) {
      if (document.hidden) { raf = 0; return; }
      const dt = last ? Math.min((now - last) / 1000, .05) : 0;
      last = now;
      offset = (offset + dt * 8.5) % 27;
      ctx.fillStyle = '#07090e';
      ctx.fillRect(0, 0, width, height);
      const lineH = 27, left = -((width % 410) / 2), columns = Math.ceil(width / 410) + 1;
      ctx.font = '12px "DM Mono", monospace';
      ctx.textBaseline = 'middle';
      for (let col = 0; col < columns; col++) {
        const x = left + col * 410;
        const snippet = snippets[col % snippets.length];
        const rows = Math.ceil(height / lineH) + 2;
        for (let row = -1; row < rows; row++) {
          const y = row * lineH + offset;
          const absoluteRow = ((row + Math.floor(now / 2700) + col * 5) % snippet.length + snippet.length) % snippet.length;
          const text = snippet[absoluteRow];
          const distance = Math.abs((y - height * .5) / (height * .62));
          const alpha = Math.max(.09, .36 - distance * .21) * (col % 2 ? .78 : 1);
          ctx.globalAlpha = alpha;
          ctx.fillStyle = '#53617a';
          ctx.fillText(String(absoluteRow + 1).padStart(2, '0'), x, y);
          ctx.fillStyle = palette[(absoluteRow + col) % palette.length];
          ctx.fillText(text, x + 31, y);
        }
      }
      ctx.globalAlpha = 1;
      raf = requestAnimationFrame(draw);
    }
    function startCanvas() { if (!reduced && !raf) { last = 0; raf = requestAnimationFrame(draw); } }
    function stopCanvas() { if (raf) cancelAnimationFrame(raf); raf = 0; }
    resize();
    if (!reduced) startCanvas();
    else {
      ctx.fillStyle = '#07090e'; ctx.fillRect(0, 0, width, height);
      ctx.font = '12px "DM Mono", monospace'; ctx.globalAlpha = .22;
      for (let col = 0; col < Math.ceil(width / 410) + 1; col++) snippets[col % snippets.length].forEach((line, row) => {
        ctx.fillStyle = palette[row % palette.length]; ctx.fillText(line, col * 410 + 30, row * 27 + 35);
      });
      ctx.globalAlpha = 1;
    }
    window.addEventListener('resize', () => { resize(); if (reduced) startCanvas(); });
    document.addEventListener('visibilitychange', () => { if (document.hidden) stopCanvas(); else startCanvas(); });
  }

  const heroTyping = document.getElementById('heroTyping');
  if (heroTyping && !reduced) {
    const words = ['buildTogether()', 'shareKnowledge()', 'shipSomethingNew()'];
    let word = 0, pos = 0, deleting = false;
    function type() {
      const current = words[word];
      heroTyping.textContent = current.slice(0, pos);
      if (!deleting && pos < current.length) { pos++; setTimeout(type, 68); }
      else if (!deleting) { deleting = true; setTimeout(type, 1100); }
      else if (pos > 0) { pos--; setTimeout(type, 30); }
      else { deleting = false; word = (word + 1) % words.length; setTimeout(type, 320); }
    }
    setTimeout(type, 500);
  }

  const change = document.getElementById('change');
  const progress = document.getElementById('changeProgress');
  if (change && 'IntersectionObserver' in window) {
    const observer = new IntersectionObserver(entries => entries.forEach(entry => {
      if (entry.isIntersecting) change.classList.add('in-view');
    }), { threshold: .24 });
    observer.observe(change);
  } else if (change) change.classList.add('in-view');
  if (progress && reduced) progress.style.width = '100%';

  const ascii = document.getElementById('asciiArt');
  if (ascii && !reduced) {
    const frames = [
`       .------------------------.
       |       PAOA ONLINE       |
       |     CODE / CREATE       |
       |      SHARE / BUILD      |
       '------------.-----------'
                    |
                ___/ \\___
               |  _   _  |
               | | | | | |
               | |_____| |
               |_________|
                   /___\\`,
`       .------------------------.
       |      PAOA ONLINE  *     |
       |     CODE / CREATE       |
       |      SHARE / BUILD      |
       '------------.-----------'
                    |
                ___/ \\___
               |  o   o  |
               | | | | | |
               | |_____| |
               |_________|
                   /___\\`,
`       .------------------------.
       |       PAOA ONLINE       |
       |    CODE / CREATE   +    |
       |      SHARE / BUILD      |
       '------------.-----------'
                    |
                ___/ \\___
               |  ^   ^  |
               | | | | | |
               | |_____| |
               |_________|
                   /___\\`,
`       .------------------------.
       |       PAOA ONLINE   +   |
       |     CODE / CREATE       |
       |      SHARE / BUILD  *   |
       '------------.-----------'
                    |
                ___/ \\___
               |  o   o  |
               | | | | | |
               | |_____| |
               |_________|
                   /___\\`
    ];
    let frame = 0, lastFrame = 0;
    function animate(now) {
      if (now - lastFrame > 380) {
        ascii.style.opacity = '.45';
        ascii.style.transform = 'translateY(2px)';
        requestAnimationFrame(() => {
          ascii.textContent = frames[frame++ % frames.length];
          ascii.style.opacity = '1';
          ascii.style.transform = 'translateY(0)';
        });
        lastFrame = now;
      }
      requestAnimationFrame(animate);
    }
    requestAnimationFrame(animate);
  }
})();