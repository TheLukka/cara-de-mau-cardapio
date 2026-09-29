import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import vm from 'node:vm';

const source = await readFile(new URL('../catalog/theme.js', import.meta.url), 'utf8');
const key = 'cara-de-mau-theme';
const favoritesKey = 'cara-de-mau:catalog-favorites:v1';

function setup(initial = null, broken = false, missing = false) {
  const data = new Map([[favoritesKey, '[1,2]']]);
  if (initial !== null) data.set(key, initial);
  const root = { dataset: {} };
  const icon = { textContent: '☀' };
  const attributes = new Map([['aria-pressed', 'true']]);
  const events = new Map();
  const toggle = {
    querySelector: () => icon,
    setAttribute: (name, value) => attributes.set(name, value),
    addEventListener: (name, callback) => events.set(name, callback)
  };
  let ready;
  const document = {
    documentElement: root,
    getElementById: () => toggle,
    addEventListener: (_name, callback) => { ready = callback; }
  };
  const localStorage = missing ? undefined : {
    getItem: name => { if (broken) throw new Error('blocked'); return data.get(name) ?? null; },
    setItem: (name, value) => { if (broken) throw new Error('blocked'); data.set(name, value); }
  };
  vm.runInNewContext(source, { document, localStorage });
  return { root, icon, attributes, data, ready: () => ready(), click: () => events.get('click')() };
}

test('primeira visita e preferência inválida começam no escuro antes de o DOM carregar', () => {
  for (const initial of [null, '', 'invalid', 'LIGHT', '{}']) {
    const page = setup(initial);
    assert.equal(page.root.dataset.theme, 'dark');
    page.ready();
    assert.equal(page.attributes.get('aria-pressed'), 'true');
    assert.equal(page.icon.textContent, '☀');
  }
});

test('a escolha clara ou escura salva é respeitada antes da primeira pintura', () => {
  for (const theme of ['light', 'dark']) {
    const page = setup(theme);
    assert.equal(page.root.dataset.theme, theme);
    page.ready();
    assert.equal(page.attributes.get('aria-pressed'), String(theme === 'dark'));
  }
});

test('alternar salva os dois temas para a próxima visita sem modificar favoritos', () => {
  const page = setup();
  page.ready();
  page.click();
  assert.equal(page.root.dataset.theme, 'light');
  assert.equal(page.data.get(key), 'light');
  assert.equal(setup(page.data.get(key)).root.dataset.theme, 'light');
  page.click();
  assert.equal(page.root.dataset.theme, 'dark');
  assert.equal(page.data.get(key), 'dark');
  assert.equal(setup(page.data.get(key)).root.dataset.theme, 'dark');
  assert.equal(page.data.get(favoritesKey), '[1,2]');
});

test('armazenamento bloqueado mantém o escuro padrão e permite alternar temporariamente', () => {
  const page = setup('light', true);
  assert.equal(page.root.dataset.theme, 'dark');
  page.ready();
  assert.doesNotThrow(page.click);
  assert.equal(page.root.dataset.theme, 'light');
  assert.doesNotThrow(page.click);
  assert.equal(page.root.dataset.theme, 'dark');
});

test('armazenamento inexistente não impede a abertura nem o controle do tema', () => {
  const page = setup(null, false, true);
  assert.equal(page.root.dataset.theme, 'dark');
  page.ready();
  assert.doesNotThrow(page.click);
  assert.equal(page.root.dataset.theme, 'light');
});
