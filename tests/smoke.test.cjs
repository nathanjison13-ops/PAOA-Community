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
    style: { setProperty(name, value) { values[name] = value; } },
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

function bootSite(config = {}) {
  const ids = {
    notice: fakeElement(),
    discordLink: fakeElement({ href: '#', target: '_blank' }),
    finalDiscordLink: fakeElement({ href: '#', target: '_blank' }),
    coffeeLink: fakeElement({ href: '#', target: '_blank' }),
    comparison: fakeElement(),
    compareSlider: fakeElement({ value: '50' }),
    codeBackdrop: null,
    asciiArt: fakeElement()
  };
  const document = {
    hidden: false,
    getElementById(id) { return Object.prototype.hasOwnProperty.call(ids, id) ? ids[id] : null; },
    addEventListener() {}
  };
  const window = {
    PAOA_CONFIG: config,
    matchMedia(query) {
      return {
        matches: query.includes('prefers-color-scheme: light'),
        addEventListener() {},
        addListener() {}
      };
    },
    clearTimeout() {},
    setTimeout() { return 1; },
    setInterval() { return 1; },
    addEventListener() {}
  };
  vm.runInNewContext(read('script.js'), { window, document, URL, Date, console }, { filename: 'script.js' });
  return ids;
}

test('HTML assets exist and IDs are unique', () => {
  const html = read('index.html');
  const ids = [...html.matchAll(/\bid="([^"]+)"/g)].map(match => match[1]);
  assert.equal(new Set(ids).size, ids.length, 'HTML must not contain duplicate IDs');
  for (const id of ['discordLink', 'finalDiscordLink', 'coffeeLink', 'comparison', 'compareSlider', 'comparisonDescription', 'notice']) {
    assert.ok(ids.includes(id), 'missing required element #' + id);
  }
  assert.match(html, /styles\.css\?v=/);
  assert.match(html, /script\.js\?v=/);
  assert.match(html, /aria-describedby="comparisonDescription"/);
  assert.match(read('styles.css'), /\.comparison:focus-within/, 'keyboard focus must be visible on the comparison panel');
  assert.match(read('styles.css'), /font-size:10px/, 'coffee link sizing must remain compact');
  assert.ok(fs.existsSync(path.join(root, 'config.js')));
  assert.ok(fs.existsSync(path.join(root, 'styles.css')));
});

test('JavaScript parses without syntax errors', () => {
  assert.doesNotThrow(() => new vm.Script(read('script.js')));
});

test('comparison slider updates its visible split and accessible value', () => {
  const elements = bootSite();
  elements.compareSlider.value = '73';
  elements.compareSlider.dispatch('input');
  assert.equal(elements.comparison.values['--split'], '73%');
  assert.equal(elements.compareSlider.attributes['aria-valuetext'], 'Before 73 percent, after 27 percent');
  assert.equal(elements.comparison.dataset.theme, 'light');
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
