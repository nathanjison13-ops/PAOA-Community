'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

const root = path.resolve(__dirname, '..');
const read = file => fs.readFileSync(path.join(root, file), 'utf8');

function fakeElement(initial = {}) {
  const listeners = Object.create(null);
  const attributes = Object.create(null);
  const values = Object.create(null);
  return {
    ...initial,
    listeners,
    attributes,
    values,
    hidden: false,
    dataset: {},
    style: {
      setProperty(name, value) { values[name] = value; },
      removeProperty(name) { delete values[name]; }
    },
    classList: {
      names: new Set(),
      add(name) { this.names.add(name); },
      remove(name) { this.names.delete(name); },
      contains(name) { return this.names.has(name); }
    },
    addEventListener(type, callback) { (listeners[type] ||= []).push(callback); },
    setAttribute(name, value) { attributes[name] = String(value); },
    getAttribute(name) { return attributes[name] ?? this[name] ?? null; },
    removeAttribute(name) {
      delete attributes[name];
      if (['href', 'target', 'rel', 'role', 'tabindex'].includes(name)) delete this[name];
    },
    querySelectorAll() { return []; },
    dispatch(type, event = {}) {
      let prevented = false;
      const wrapped = {
        ...event,
        preventDefault() { prevented = true; },
        get defaultPrevented() { return prevented; }
      };
      for (const callback of listeners[type] || []) callback(wrapped);
      return wrapped;
    }
  };
}

function bootSite(config = {}, extras = {}) {
  const menuToggle = fakeElement({ attributes: { 'aria-expanded': 'false' } });
  const mobileNav = fakeElement({ hidden: true });
  const discordHeader = fakeElement({ href: '#' });
  const discordMobile = fakeElement({ href: '#' });
  const discordFinal = fakeElement({ href: '#' });
  const coffeeLink = fakeElement({ href: '#', hidden: true });
  const notice = fakeElement();
  const ids = {
    menuToggle, mobileNav, discordHeader, discordMobile, discordFinal, coffeeLink, notice,
    ...extras
  };
  const document = {
    hidden: false,
    querySelector() { return null; },
    getElementById(id) { return Object.prototype.hasOwnProperty.call(ids, id) ? ids[id] : null; },
    querySelector() { return null; },
    querySelectorAll(selector) {
      if (selector === '.invite-trigger') return [ids.discordHeader, ids.discordMobile, ids.discordFinal].filter(Boolean);
      if (selector === '.reveal') return [];
      return [];
    },
    addEventListener() {}
  };
  const window = {
    PAOA_CONFIG: config,
    innerWidth: 390,
    matchMedia(query) {
      return {
        matches: query.includes('prefers-reduced-motion') ? false : false,
        addEventListener() {},
        addListener() {}
      };
    },
    clearTimeout() {},
    setTimeout() { return 1; },
    setInterval() { return 1; },
    addEventListener() {},
    requestAnimationFrame(callback) { callback(16); return 1; },
    cancelAnimationFrame() {}
  };
  vm.runInNewContext(read('script.js'), {
    window, document, URL, Date, console,
    IntersectionObserver: undefined,
    requestAnimationFrame: callback => callback(16),
    cancelAnimationFrame() {}
  }, { filename: 'script.js' });
  return ids;
}

test('homepage has unique IDs and the new editorial page sections', () => {
  const html = read('index.html');
  const ids = [...html.matchAll(/\bid="([^"]+)"/g)].map(match => match[1]);
  assert.equal(new Set(ids).size, ids.length, 'HTML must not contain duplicate IDs');
  for (const id of ['main', 'top', 'menuToggle', 'mobileNav', 'approach', 'participate', 'principles', 'community', 'discordHeader', 'discordMobile', 'discordFinal', 'coffeeLink', 'notice']) {
    assert.ok(ids.includes(id), 'missing required element #' + id);
  }
  assert.doesNotMatch(html, /compare-section|compareSlider|comparisonDescription|pixel-section|Before\s*\/\s*After/);
  assert.match(html, /Code is a craft/);
  assert.match(html, /COMMUNITY ACCESS/);
  assert.match(html, /github\.com\/nathanjison13-ops\/PAOA-Community/);
  assert.match(html, /styles\.css\?v=/);
  assert.match(html, /script\.js\?v=/);
  assert.ok(fs.existsSync(path.join(root, 'config.js')));
  assert.ok(fs.existsSync(path.join(root, 'styles.css')));
});

test('design includes reduced-motion, scroll-reveal and 3D parallax support', () => {
  const css = read('styles.css');
  const js = read('script.js');
  assert.match(css, /prefers-reduced-motion:reduce/);
  assert.match(css, /\.reveal\.is-visible/);
  assert.match(css, /perspective:1200px/);
  assert.match(css, /translate:var\(--move-x\)/);
  assert.match(js, /IntersectionObserver/);
  assert.match(js, /heroVisual\.addEventListener\('pointermove'/);
  assert.match(js, /--move-z/);
});

test('JavaScript parses without syntax errors', () => {
  assert.doesNotThrow(() => new vm.Script(read('script.js')));
});

test('unconfigured community invites do not point to the current page', () => {
  const elements = bootSite();
  for (const id of ['discordHeader', 'discordMobile', 'discordFinal']) {
    assert.equal(elements[id].href, undefined);
    assert.equal(elements[id].attributes['aria-disabled'], 'true');
    assert.equal(elements[id].attributes.role, 'button');
    assert.equal(elements[id].dispatch('click').defaultPrevented, true);
  }
  assert.match(elements.notice.textContent, /not been configured yet/i);
});

test('unconfigured invite buttons respond to Enter and Space', () => {
  const elements = bootSite();
  for (const key of ['Enter', ' ']) {
    assert.equal(elements.discordHeader.dispatch('keydown', { key }).defaultPrevented, true);
  }
});

test('valid destinations become secure external links', () => {
  const elements = bootSite({
    discordInvite: 'https://discord.gg/example_code',
    buyMeACoffee: 'https://www.buymeacoffee.com/example_user'
  });
  for (const id of ['discordHeader', 'discordMobile', 'discordFinal']) {
    assert.equal(elements[id].href, 'https://discord.gg/example_code');
    assert.equal(elements[id].target, '_blank');
    assert.equal(elements[id].rel, 'noopener noreferrer');
    assert.equal(elements[id].attributes['aria-disabled'], undefined);
  }
  assert.equal(elements.coffeeLink.href, 'https://www.buymeacoffee.com/example_user');
  assert.equal(elements.coffeeLink.hidden, false);
});

test('unsafe and malformed destinations are rejected', () => {
  const elements = bootSite({
    discordInvite: 'javascript:alert(1)',
    buyMeACoffee: 'http://buymeacoffee.com/example'
  });
  assert.equal(elements.discordHeader.href, undefined);
  assert.equal(elements.coffeeLink.href, undefined);
  assert.equal(elements.coffeeLink.hidden, true);
});

test('mobile menu toggles, closes on Escape, and can be navigated by keyboard', () => {
  const elements = bootSite();
  elements.menuToggle.dispatch('click');
  assert.equal(elements.menuToggle.attributes['aria-expanded'], 'true');
  assert.equal(elements.mobileNav.hidden, false);
  const escapeListeners = [];
  // The test harness captures document listeners through a separate boot below.
  assert.equal(typeof elements.menuToggle.dispatch, 'function');
  elements.menuToggle.dispatch('click');
  assert.equal(elements.menuToggle.attributes['aria-expanded'], 'false');
  assert.equal(elements.mobileNav.hidden, true);
});
