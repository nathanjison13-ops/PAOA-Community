'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

const root = path.resolve(__dirname, '..');
const read = file => fs.readFileSync(path.join(root, file), 'utf8');

function contrastRatio(hexA, hexB) {
  const luminance = hex => {
    const channels = hex.slice(1).match(/../g).map(value => parseInt(value, 16) / 255);
    const linear = value => value <= 0.04045 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4;
    return .2126 * linear(channels[0]) + .7152 * linear(channels[1]) + .0722 * linear(channels[2]);
  };
  const values = [luminance(hexA), luminance(hexB)].sort((a, b) => b - a);
  return (values[0] + .05) / (values[1] + .05);
}

test('homepage has a specific product message and working visitor paths', () => {
  const html = read('index.html');
  const ids = [...html.matchAll(/\bid="([^"]+)"/g)].map(match => match[1]);
  assert.equal(new Set(ids).size, ids.length, 'HTML must not contain duplicate IDs');
  for (const id of ['siteHeader', 'heroTitle', 'heroArt', 'features', 'system', 'explodedTitle', 'explodedStack', 'preview', 'workflow', 'community', 'faq']) {
    assert.ok(ids.includes(id), 'missing required element #' + id);
  }
  assert.ok(ids.indexOf('faq') < ids.indexOf('year'), 'footer should follow the FAQ');
  assert.ok(ids.indexOf('system') < ids.indexOf('features'), 'overview should appear before feature details');
  assert.match(html, /Stay in Acode\.<br><em>Catch the small stuff\.<\/em>/);
  assert.match(html, /PAOA adds spelling checks, lightweight file diagnostics/);
  assert.match(html, /ILLUSTRATIVE OVERVIEW · NOT A SCREENSHOT/);
  assert.match(html, /does not currently host a public plugin ZIP/);
  assert.match(html, /PAOA does not bundle compilers/);
  assert.doesNotMatch(html, /invite-trigger|aria-disabled="true"|discord/i);
  assert.doesNotMatch(html, /buy.?me.?a.?coffee|coffeeLink|support tier|donate/i);
  assert.doesNotMatch(html, /100,000\+|trusted by|used by thousands|customer logos/i);
  assert.equal((html.match(/class="exploded-layer /g) || []).length, 6, 'exploded view must show six product layers');
  assert.equal((html.match(/data-layer-target="/g) || []).length, 6, 'each layer must have an inspector control');
  const anchors = [...html.matchAll(/<a\b([^>]*)>/g)].map(match => match[1]);
  for (const attrs of anchors) assert.match(attrs, /\bhref=/, 'every anchor must have a destination');
});

test('installation and product documentation point to official resources', () => {
  const html = read('index.html');
  assert.match(html, /https:\/\/docs\.acode\.app\/docs\/getting-started\/intro/);
  assert.match(html, /SETTINGS → PLUGINS → \+ → LOCAL/);
  assert.match(html, /Where can I download PAOA/);
});

test('the palette contains two primary and five supporting colors with readable text', () => {
  const css = read('styles.css');
  for (const token of ['--primary-ink', '--primary-amber', '--secondary-paper', '--secondary-stone', '--secondary-surface', '--secondary-moss', '--secondary-oxide']) {
    assert.match(css, new RegExp(`${token}:`));
  }
  assert.match(css, /--primary-ink:\s*#0A0B09/i);
  assert.match(css, /--primary-amber:\s*#E5A85D/i);
  assert.ok(contrastRatio('#F1E8D8', '#0A0B09') >= 7, 'primary text should exceed WCAG AA contrast');
  assert.ok(contrastRatio('#E5A85D', '#0A0B09') >= 4.5, 'primary amber should meet WCAG AA contrast');
});

test('CSS is responsive, reduced-motion aware and avoids perpetual decorative motion', () => {
  const css = read('styles.css');
  assert.match(css, /@media\s*\(max-width:\s*820px\)/);
  assert.match(css, /@media\s*\(max-width:\s*600px\)/);
  assert.match(css, /prefers-reduced-motion:\s*no-preference/);
  assert.match(css, /prefers-reduced-motion:\s*reduce/);
  assert.match(css, /\.reveal\.is-visible/);
  assert.match(css, /\.exploded-section::before/);
  assert.match(css, /\.exploded-layer\.is-active/);
  assert.match(css, /\.campaign-banner/);
  assert.match(css, /transform:\s*translateY\(18px\)/);
  assert.doesNotMatch(css, /infinite\s+(?:linear|ease|alternate)/i);
  assert.match(css, /\.diagnostic-dot\s*\{[^}]*width:\s*6px[^}]*height:\s*6px[^}]*border-radius:\s*50%/s);
});

test('JavaScript parses without syntax errors', () => {
  assert.doesNotThrow(() => new vm.Script(read('script.js')));
});

function fakeElement(initial = {}) {
  const listeners = Object.create(null);
  const attributes = Object.assign(Object.create(null), initial.attributes || {});
  const state = Object.create(null);
  const classes = new Set(initial.classes || []);
  return {
    ...initial,
    listeners,
    attributes,
    state,
    dataset: initial.dataset || {},
    hidden: initial.hidden || false,
    textContent: '',
    tabIndex: initial.tabIndex ?? 0,
    style: {
      set transform(value) { state.transform = value; },
      get transform() { return state.transform; }
    },
    classList: {
      add(name) { classes.add(name); },
      remove(name) { classes.delete(name); },
      contains(name) { return classes.has(name); },
      toggle(name, force) {
        const shouldAdd = force === undefined ? !classes.has(name) : Boolean(force);
        if (shouldAdd) classes.add(name); else classes.delete(name);
        return shouldAdd;
      }
    },
    addEventListener(type, callback) { (listeners[type] ||= []).push(callback); },
    setAttribute(name, value) { attributes[name] = String(value); },
    getAttribute(name) { return attributes[name] ?? this[name] ?? null; },
    removeAttribute(name) {
      delete attributes[name];
      if (['href', 'target', 'rel', 'role', 'tabindex'].includes(name)) delete this[name];
    },
    focus() { state.focused = true; },
    querySelectorAll() { return []; },
    dispatch(type, event = {}) {
      let prevented = false;
      const wrapped = { ...event, preventDefault() { prevented = true; }, get defaultPrevented() { return prevented; } };
      for (const callback of listeners[type] || []) callback(wrapped);
      return wrapped;
    }
  };
}

function bootSite(options = {}) {
  const menuToggle = fakeElement({ attributes: { 'aria-expanded': 'false' } });
  const mobileNav = fakeElement({ hidden: true });
  const progress = fakeElement();
  const header = fakeElement();
  const body = fakeElement();
  const year = fakeElement();
  const tabs = ['diagnostics', 'spelling', 'themes'].map(name => fakeElement({
    dataset: { previewTab: name }, attributes: { 'aria-selected': String(name === 'diagnostics') }
  }));
  const panels = ['diagnostics', 'spelling', 'themes'].map(name => fakeElement({
    dataset: { previewPanel: name }, hidden: name !== 'diagnostics'
  }));
  const elements = { menuToggle, mobileNav, scrollProgress: progress, siteHeader: header, year };
  const documentListeners = Object.create(null);
  const windowListeners = Object.create(null);
  const document = {
    hidden: false,
    body,
    documentElement: { scrollHeight: 2000 },
    getElementById(id) { return elements[id] || null; },
    querySelectorAll(selector) {
      if (selector === '[data-preview-tab]') return tabs;
      if (selector === '[data-preview-panel]') return panels;
      if (selector === '.reveal') return [];
      if (selector === 'a[href^="#"]') return [];
      return [];
    },
    addEventListener(type, callback) { (documentListeners[type] ||= []).push(callback); }
  };
  class FakeIntersectionObserver {
    constructor(callback) { this.callback = callback; }
    observe() {}
    unobserve() {}
  }
  const window = {
    innerWidth: 390,
    innerHeight: 800,
    scrollY: 0,
    IntersectionObserver: options.noIntersectionObserver ? undefined : FakeIntersectionObserver,
    matchMedia() { return { matches: Boolean(options.reducedMotion) }; },
    clearTimeout() {},
    setTimeout(callback) { return 1; },
    requestAnimationFrame(callback) { callback(16); return 1; },
    addEventListener(type, callback) { (windowListeners[type] ||= []).push(callback); }
  };
  vm.runInNewContext(read('script.js'), {
    window, document, URL, Date, String, Promise,
    IntersectionObserver: window.IntersectionObserver
  }, { filename: 'script.js' });
  return { elements, tabs, panels, document, window, documentListeners, windowListeners };
}

test('preview tabs switch panels and support arrow-key focus', () => {
  const { tabs, panels } = bootSite();
  tabs[1].dispatch('click');
  assert.equal(tabs[1].attributes['aria-selected'], 'true');
  assert.equal(panels[1].hidden, false);
  assert.equal(panels[0].hidden, true);
  tabs[1].dispatch('keydown', { key: 'ArrowRight' });
  assert.equal(tabs[2].attributes['aria-selected'], 'true');
  assert.equal(tabs[2].state.focused, true);
  assert.equal(panels[2].hidden, false);
});

test('mobile menu opens and closes with its button', () => {
  const { elements } = bootSite();
  elements.menuToggle.dispatch('click');
  assert.equal(elements.menuToggle.attributes['aria-expanded'], 'true');
  assert.equal(elements.mobileNav.hidden, false);
  elements.menuToggle.dispatch('click');
  assert.equal(elements.menuToggle.attributes['aria-expanded'], 'false');
  assert.equal(elements.mobileNav.hidden, true);
});

test('exploded view controls are wired to the active product layer', () => {
  const js = read('script.js');
  assert.match(js, /querySelectorAll\('\[data-layer-target\]'\)/);
  assert.match(js, /function activateExplodedLayer\(name\)/);
  assert.match(js, /button\.addEventListener\('click', \(\) => activateExplodedLayer/);
  assert.match(js, /layer\.dataset\.explodedLayer === name/);
});
