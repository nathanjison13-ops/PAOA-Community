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
    removeAttribute(name) {
      delete attributes[name];
      if (['href', 'target', 'rel', 'role', 'tabindex'].includes(name)) delete this[name];
    },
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
  const ids = {
    notice: fakeElement(),
    discordLink: fakeElement({ href: '#', target: '_blank' }),
    finalDiscordLink: fakeElement({ href: '#', target: '_blank' }),
    coffeeLink: fakeElement({ href: '#', target: '_blank' }),
    codeBackdrop: null,
    asciiArt: null,
    pixelStage: null,
    pixelMascot: null,
    ...extras
  };
  const document = {
    hidden: false,
    getElementById(id) { return Object.prototype.hasOwnProperty.call(ids, id) ? ids[id] : null; },
    querySelectorAll() { return []; },
    addEventListener() {}
  };
  const window = {
    PAOA_CONFIG: config,
    matchMedia(query) {
      return {
        matches: query.includes('hover:hover') && query.includes('pointer:fine'),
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
    requestAnimationFrame: callback => callback(16),
    cancelAnimationFrame() {}
  }, { filename: 'script.js' });
  return ids;
}

test('HTML uses the pixel section and has unique IDs', () => {
  const html = read('index.html');
  const ids = [...html.matchAll(/\bid="([^"]+)"/g)].map(match => match[1]);
  assert.equal(new Set(ids).size, ids.length, 'HTML must not contain duplicate IDs');
  for (const id of ['discordLink', 'finalDiscordLink', 'coffeeLink', 'pixelStage', 'pixelMascot', 'asciiArt', 'pixelTitle', 'notice']) {
    assert.ok(ids.includes(id), 'missing required element #' + id);
  }
  assert.match(html, /pixel-section/);
  assert.doesNotMatch(html, /compare-section|compareSlider|comparisonDescription|Before\s*\/\s*After/);
  assert.match(html, /styles\.css\?v=/);
  assert.match(html, /script\.js\?v=/);
  assert.ok(fs.existsSync(path.join(root, 'config.js')));
  assert.ok(fs.existsSync(path.join(root, 'styles.css')));
});

test('pixel scene includes 3D parallax, reveal transitions, and reduced-motion support', () => {
  const css = read('styles.css');
  const js = read('script.js');
  assert.match(css, /\.pixel-stage\{transform:perspective/);
  assert.match(css, /\.pixel-stage \[data-depth\]/);
  assert.match(css, /\.reveal\.is-visible/);
  assert.match(css, /prefers-reduced-motion:reduce/);
  assert.match(js, /IntersectionObserver/);
  assert.match(js, /pixelStage\.addEventListener\('pointermove'/);
  assert.match(js, /--parallax-x/);
  assert.match(js, /pixelMascot/);
});

test('JavaScript parses without syntax errors', () => {
  assert.doesNotThrow(() => new vm.Script(read('script.js')));
});

test('unconfigured external buttons do not keep dead homepage anchors', () => {
  const elements = bootSite();
  for (const id of ['discordLink', 'finalDiscordLink', 'coffeeLink']) {
    assert.equal(elements[id].href, undefined);
    assert.equal(elements[id].attributes['aria-disabled'], 'true');
    assert.equal(elements[id].attributes.role, 'button');
    assert.equal(elements[id].dispatch('click').defaultPrevented, true);
  }
  assert.match(elements.notice.textContent, /not been configured yet/i);
});

test('unconfigured external buttons respond to Enter and Space', () => {
  const elements = bootSite();
  for (const key of ['Enter', ' ']) {
    assert.equal(elements.discordLink.dispatch('keydown', { key }).defaultPrevented, true);
  }
});

test('valid destinations become secure external links', () => {
  const elements = bootSite({
    discordInvite: 'https://discord.gg/example_code',
    buyMeACoffee: 'https://www.buymeacoffee.com/example_user'
  });
  for (const id of ['discordLink', 'finalDiscordLink']) {
    assert.equal(elements[id].href, 'https://discord.gg/example_code');
    assert.equal(elements[id].target, '_blank');
    assert.equal(elements[id].rel, 'noopener noreferrer');
    assert.equal(elements[id].attributes['aria-disabled'], undefined);
  }
  assert.equal(elements.coffeeLink.href, 'https://www.buymeacoffee.com/example_user');
});

test('unsafe and malformed destinations are rejected', () => {
  const elements = bootSite({
    discordInvite: 'javascript:alert(1)',
    buyMeACoffee: 'http://buymeacoffee.com/example'
  });
  assert.equal(elements.discordLink.href, undefined);
  assert.equal(elements.coffeeLink.href, undefined);
});

test('pointer movement updates and resets pixel-scene parallax layers', () => {
  const layer = fakeElement();
  const stage = fakeElement({
    getBoundingClientRect() { return { left: 0, top: 0, width: 100, height: 100 }; },
    querySelectorAll() { return [layer]; }
  });
  layer.dataset.depth = '2';
  const elements = bootSite({}, { pixelStage: stage });
  stage.dispatch('pointermove', { clientX: 100, clientY: 0 });
  assert.equal(layer.values['--parallax-z'], '24px');
  assert.ok(layer.values['--parallax-x']);
  stage.dispatch('pointerleave');
  assert.equal(layer.values['--parallax-z'], undefined);
});
