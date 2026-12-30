'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

const root = path.resolve(__dirname, '..');
const read = file => fs.readFileSync(path.join(root, file), 'utf8');

test('homepage has unique IDs and all redesign sections', () => {
  const html = read('index.html');
  const ids = [...html.matchAll(/\bid="([^"]+)"/g)].map(match => match[1]);
  assert.equal(new Set(ids).size, ids.length, 'HTML must not contain duplicate IDs');
  for (const id of ['skeletonScreen', 'scrollProgress', 'siteHeader', 'heroTitle', 'heroArt', 'features', 'why', 'participate', 'values', 'feedback', 'faq', 'about', 'discordHeader', 'discordMobile', 'notice']) {
    assert.ok(ids.includes(id), 'missing required element #' + id);
  }
  assert.ok(ids.indexOf('about') > ids.indexOf('faq'), 'About Us must follow the FAQ at the bottom');
  assert.ok(!ids.includes('connect') && !ids.includes('discordFinal'), 'there must be no separate Discord section');
  assert.match(html, /data-theme="peach"/);
  assert.match(html, /data-theme="blue"/);
  assert.match(html, /class="skeleton-screen"/);
  assert.doesNotMatch(html, /compareSlider|pixel-section|hero-wordmark/);
  assert.ok(html.includes('class="hero-art ascii-terminal"'), 'hero must use the ASCII terminal illustration');
  assert.ok(html.includes('class="terminal-ascii-hero"'), 'hero must contain the ASCII workspace artwork');
  assert.ok(html.includes('class="terminal-window"'), 'hero must frame the artwork as a terminal window');
  assert.ok(html.includes('class="pixel-computer"'), 'hero must include a pixel-art computer');
  assert.ok(html.includes('class="terminal-pixel-panel"'), 'pixel art must sit inside the terminal composition');
  assert.ok(html.includes('class="frontier-art"'), 'hero must include premium signal schematic');
  assert.ok(html.includes('class="frontier-schematic"'), 'frontier artwork must use inline schematic');
  assert.ok(html.includes('class="nav-glyph"'), 'navigation must use the compact VS Code-style left rail');
  assert.doesNotMatch(html, /class="plugin-window|class="plugin-tools|class="plugin-art|class="art-orbit|class="art-letter|class="art-shape/, 'remove the previous editor mockup and orbit artwork');
});

test('the site uses a black and amber ASCII terminal palette', () => {
  const css = read('styles.css');
  assert.match(css, /--terminal-bg:#0A0907/i);
  assert.match(css, /--terminal-amber:#BD8950/i);
  assert.match(css, /--terminal-bright:#E9BD78/i);
  assert.match(css, /background-size:24px 24px/);
  assert.match(css, /repeating-linear-gradient\(to bottom/i);
  assert.match(css, /\.site-header\s*\{[^}]*position:fixed!important/);
  assert.match(css, /main\s*\{[^}]*padding-left:86px/);
  assert.match(css, /\.hero\s*\{[^}]*padding-left:0/);
  assert.match(css, /\.terminal-window\s*\{[^}]*inset 0 1px 0/);
  assert.match(css, /\.feature-card,.value-card\s*\{[^}]*linear-gradient/);
  assert.match(css, /\.ticker-band\s*\{/);
});

test('all icons use one accessible inline SVG system', () => {
  const html = read('index.html');
  const icons = [...html.matchAll(/<svg\b([^>]*)>/g)];
  assert.ok(icons.length >= 15, 'expected a complete icon set');
  for (const [, attributes] of icons) {
    assert.match(attributes, /viewBox="0 0 24 24"/);
    assert.match(attributes, /aria-hidden="true"/);
    assert.match(attributes, /focusable="false"/);
  }
  assert.doesNotMatch(html, /[↗↓↘✳✦]/u, 'avoid inconsistent text-glyph icons');
  const css = read('styles.css');
  assert.match(css, /stroke-width:2/);
  assert.match(css, /stroke-linecap:round/);
  assert.match(css, /stroke-linejoin:round/);
});

test('CSS includes responsive behavior and motion preferences', () => {
  const css = read('styles.css');
  const html = read('index.html');
  assert.match(css, /prefers-reduced-motion:reduce/);
  assert.match(css, /@media\(max-width:600px\)/);
  assert.match(css, /skeleton-shimmer/);
  assert.match(css, /background-color var\(--color-speed\)/);
  assert.match(css, /@keyframes hero-enter/);
  assert.match(css, /@keyframes ticker-scroll/);
  assert.match(css, /\.plugin-diagnostic-dot\s*\{[^}]*width:6px[^}]*height:6px[^}]*border-radius:50%/);
  assert.match(css, /\.plugin-diagnostic-dot\.error\{background:rgb\(239,83,83\)\}/);
  assert.match(css, /\.plugin-diagnostic-dot\.warning\{background:rgb\(237,181,66\)\}/);
  assert.match(css, /\.plugin-diagnostic-dot\.clean\{background:rgb\(91,190,126\)\}/);
  assert.match(css, /\.terminal-window\s*\{/);
  assert.match(css, /\.terminal-ascii-hero\s*\{/);
  assert.match(css, /\.pixel-computer\s*\{/);
  assert.match(css, /\.pixel-shell\s*\{/);
  assert.match(css, /image-rendering:pixelated/);
  assert.match(css, /@keyframes pixel-computer-float/);
  assert.match(css, /@keyframes pixel-screen-scan/);
  assert.match(css, /@keyframes pixel-glass-glide/);
  assert.match(css, /@keyframes signal-flow/);
  assert.match(css, /@keyframes signal-node-live/);
  assert.match(css, /@keyframes signal-core-beat/);
  assert.match(css, /\.frontier-art/);
  assert.match(css, /body\.page-hidden \.pixel-computer/);
  assert.match(css, /@media\(prefers-reduced-motion:reduce\)[\s\S]*?\.pixel-computer/);
  assert.match(css, /\.feature-card::before/);
  assert.match(css, /\.nav-glyph\s*\{/);
  assert.match(css, /\.feature-icon::after\s*\{/);
  assert.match(css, /content:"\[< >\]"/);
  assert.match(css, /\.item-arrow::after\{content:"->"/);
  assert.match(css, /\.connect-ring,.connect-star\{display:none!important/);
  assert.match(html, /class="terminal-command"/);
});

test('support and accent colors meet readable contrast targets', () => {
  const linear = hex => {
    const parts = hex.slice(1).match(/../g).map(value => parseInt(value, 16) / 255);
    const channel = value => value <= 0.04045 ? value / 12.92 : Math.pow((value + 0.055) / 1.055, 2.4);
    return 0.2126 * channel(parts[0]) + 0.7152 * channel(parts[1]) + 0.0722 * channel(parts[2]);
  };
  const contrast = (a, b) => {
    const values = [linear(a), linear(b)].sort((x, y) => y - x);
    return (values[0] + 0.05) / (values[1] + 0.05);
  };
  assert.ok(contrast('#E2D0B1', '#0A0907') >= 4.5, 'terminal text should meet WCAG AA');
  assert.ok(contrast('#E9BD78', '#0A0907') >= 4.5, 'bright amber highlights should meet WCAG AA');
});

test('JavaScript parses without syntax errors', () => {
  assert.doesNotThrow(() => new vm.Script(read('script.js')));
});

function fakeElement(initial = {}) {
  const listeners = Object.create(null);
  const attributes = Object.assign(Object.create(null), initial.attributes || {});
  const values = Object.create(null);
  return {
    ...initial,
    listeners,
    attributes,
    values,
    hidden: initial.hidden || false,
    dataset: initial.dataset || {},
    textContent: '',
    style: {
      setProperty(name, value) { values[name] = String(value); },
      removeProperty(name) { delete values[name]; },
      set transform(value) { values.transform = value; },
      get transform() { return values.transform; }
    },
    classList: {
      names: new Set(),
      add(name) { this.names.add(name); },
      remove(name) { this.names.delete(name); },
      contains(name) { return this.names.has(name); },
      toggle(name, enabled) { if (enabled) this.names.add(name); else this.names.delete(name); }
    },
    addEventListener(type, callback) { (listeners[type] ||= []).push(callback); },
    setAttribute(name, value) { attributes[name] = String(value); },
    getAttribute(name) { return attributes[name] ?? this[name] ?? null; },
    removeAttribute(name) {
      delete attributes[name];
      if (['href', 'target', 'rel', 'role', 'tabindex'].includes(name)) delete this[name];
    },
    querySelectorAll() { return []; },
    getBoundingClientRect() { return {left:0,top:0,width:100,height:100}; },
    dispatch(type, event = {}) {
      let prevented = false;
      const wrapped = {...event,preventDefault(){prevented=true;},get defaultPrevented(){return prevented;}};
      for (const callback of listeners[type] || []) callback(wrapped);
      return wrapped;
    }
  };
}

function bootSite(config = {}) {
  const menuToggle = fakeElement({attributes:{'aria-expanded':'false'}});
  const mobileNav = fakeElement({hidden:true});
  const discordHeader = fakeElement({href:'#'});
  const discordMobile = fakeElement({href:'#'});
  const coffeeLink = fakeElement({href:'#',hidden:true});
  const notice = fakeElement();
  const skeleton = fakeElement();
  const progress = fakeElement();
  const header = fakeElement();
  const heroArt = fakeElement();
  const elements = {menuToggle,mobileNav,discordHeader,discordMobile,coffeeLink,notice,skeletonScreen:skeleton,scrollProgress:progress,siteHeader:header,heroArt};
  const inviteLinks = [discordHeader,discordMobile];
  const documentListeners = Object.create(null);
  const document = {
    hidden:false,
    body:{dataset:{theme:'peach'},classList:{toggle(){}},},
    documentElement:{scrollHeight:1000},
    fonts:{ready:Promise.resolve()},
    getElementById(id){return elements[id] || null;},
    querySelector(selector){return selector==='meta[name="theme-color"]'?fakeElement():null;},
    querySelectorAll(selector){
      if(selector==='.invite-trigger') return inviteLinks;
      if(selector==='[data-theme]') return [];
      if(selector==='.reveal') return [];
      return [];
    },
    addEventListener(type,callback){(documentListeners[type] ||= []).push(callback);}
  };
  const windowListeners = Object.create(null);
  const timeouts = [];
  class FakeIntersectionObserver {
    constructor(callback) { this.callback = callback; }
    observe() {}
    unobserve() {}
    disconnect() {}
  }
  const window = {
    PAOA_CONFIG:config,
    innerWidth:390,
    innerHeight:800,
    scrollY:0,
    IntersectionObserver:FakeIntersectionObserver,
    matchMedia(query){return {matches:query.includes('prefers-reduced-motion')?false:false,addEventListener(){},addListener(){}};},
    clearTimeout(){},
    setTimeout(callback){timeouts.push(callback);return timeouts.length;},
    addEventListener(type,callback){(windowListeners[type] ||= []).push(callback);},
    requestAnimationFrame(callback){callback(16);return 1;},
    cancelAnimationFrame(){}
  };
  vm.runInNewContext(read('script.js'),{
    window,document,URL,Promise,IntersectionObserver:window.IntersectionObserver,
    requestAnimationFrame:callback=>callback(16),
    cancelAnimationFrame(){}
  },{filename:'script.js'});
  return {elements,document,window,windowListeners,documentListeners,timeouts};
}

test('unconfigured invite links are disabled and never navigate to the same page', () => {
  const {elements} = bootSite();
  for (const id of ['discordHeader','discordMobile']) {
    assert.equal(elements[id].href,undefined);
    assert.equal(elements[id].attributes['aria-disabled'],'true');
    assert.equal(elements[id].attributes.role,'button');
    assert.equal(elements[id].dispatch('click').defaultPrevented,true);
  }
  assert.match(elements.notice.textContent,/not been configured yet/i);
});

test('unconfigured invite responds to Enter and Space', () => {
  const {elements} = bootSite();
  for (const key of ['Enter',' ']) {
    assert.equal(elements.discordHeader.dispatch('keydown',{key}).defaultPrevented,true);
  }
});

test('valid destinations are secure external links', () => {
  const {elements} = bootSite({
    discordInvite:'https://discord.gg/example_code',
    buyMeACoffee:'https://www.buymeacoffee.com/example_user'
  });
  for (const id of ['discordHeader','discordMobile']) {
    assert.equal(elements[id].href,'https://discord.gg/example_code');
    assert.equal(elements[id].target,'_blank');
    assert.equal(elements[id].rel,'noopener noreferrer');
    assert.equal(elements[id].attributes['aria-disabled'],undefined);
  }
  assert.equal(elements.coffeeLink.href,'https://www.buymeacoffee.com/example_user');
  assert.equal(elements.coffeeLink.hidden,false);
});

test('unsafe destinations are rejected and optional support stays hidden', () => {
  const {elements} = bootSite({
    discordInvite:'javascript:alert(1)',
    buyMeACoffee:'http://buymeacoffee.com/example'
  });
  assert.equal(elements.discordHeader.href,undefined);
  assert.equal(elements.coffeeLink.href,undefined);
  assert.equal(elements.coffeeLink.hidden,true);
});

test('mobile menu opens and closes with its button', () => {
  const {elements} = bootSite();
  elements.menuToggle.dispatch('click');
  assert.equal(elements.menuToggle.attributes['aria-expanded'],'true');
  assert.equal(elements.mobileNav.hidden,false);
  elements.menuToggle.dispatch('click');
  assert.equal(elements.menuToggle.attributes['aria-expanded'],'false');
  assert.equal(elements.mobileNav.hidden,true);
});
