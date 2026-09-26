import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import vm from 'node:vm';

const source = await readFile('catalog/favorites.js', 'utf8');
const key = 'cara-de-mau:catalog-favorites:v1';

function setup(initial = null, broken = false) {
  const data = new Map(initial === null ? [] : [[key, initial]]);
  const storage = {
    getItem: name => broken ? (() => { throw new Error('blocked'); })() : data.get(name),
    setItem: (name, value) => { if (broken) throw new Error('blocked'); data.set(name, value); }
  };
  const context = vm.createContext({});
  vm.runInContext(source, context);
  return { store: context.CatalogFavorites.createFavoritesStore(storage, [1, 2, 3]), data, context, storage };
}

test('salva e remove favoritos locais, preservando após uma nova leitura', () => {
  const { store, data, context, storage } = setup();
  assert.equal(store.toggle(2), true);
  assert.deepEqual(JSON.parse(data.get(key)), [2]);
  const again = context.CatalogFavorites.createFavoritesStore(storage, [1, 2, 3]);
  assert.equal(again.has(2), true);
  assert.equal(again.toggle(2), false);
  assert.deepEqual(JSON.parse(data.get(key)), []);
});

test('ignora dados inválidos e IDs inexistentes, sem quebrar o catálogo', () => {
  const { store, data } = setup('[1,2,999,"2",2]');
  assert.deepEqual([...store.all()], [1, 2]);
  assert.equal(store.toggle(999), false);
  assert.equal(data.get(key), '[1,2,999,"2",2]');
  assert.deepEqual([...setup('{').store.all()], []);
});

test('continua em memória quando armazenamento é bloqueado', () => {
  const { store } = setup(null, true);
  assert.equal(store.available, false);
  assert.equal(store.toggle(3), true);
  assert.equal(store.has(3), true);
  assert.equal(store.toggle(3), false);
});
