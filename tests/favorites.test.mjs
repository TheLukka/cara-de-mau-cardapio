import test from 'node:test';
import assert from 'node:assert/strict';
import '../catalog/favorites.js';

const key = 'cara-de-mau:catalog-favorites:v1';
const { createFavoritesStore } = globalThis.CatalogFavorites;

function setup(initial = null, broken = false) {
  const data = new Map(initial === null ? [] : [[key, initial]]);
  const storage = {
    getItem: name => broken ? (() => { throw new Error('blocked'); })() : data.get(name),
    setItem: (name, value) => { if (broken) throw new Error('blocked'); data.set(name, value); }
  };
  return { store: createFavoritesStore(storage, [1, 2, 3]), data, storage };
}

test('salva e remove favoritos locais, preservando após uma nova leitura', () => {
  const { store, data, storage } = setup();
  assert.equal(store.toggle(2), true);
  assert.deepEqual(JSON.parse(data.get(key)), [2]);
  const again = createFavoritesStore(storage, [1, 2, 3]);
  assert.equal(again.has(2), true);
  assert.equal(again.toggle(2), false);
  assert.deepEqual(JSON.parse(data.get(key)), []);
});

test('ignora dados inválidos e IDs inexistentes, sem quebrar o catálogo', () => {
  const { store, data } = setup('[1,2,999,"2",2]');
  assert.deepEqual(store.all(), [1, 2]);
  assert.equal(store.toggle(999), false);
  assert.equal(data.get(key), '[1,2,999,"2",2]');
  assert.deepEqual(setup('{').store.all(), []);
});

test('continua em memória quando armazenamento é bloqueado', () => {
  const { store } = setup(null, true);
  assert.equal(store.available, false);
  assert.equal(store.toggle(3), true);
  assert.equal(store.has(3), true);
  assert.equal(store.toggle(3), false);
});

test('não lê armazenamento inexistente e rejeita um formato antigo inválido', () => {
  const store = createFavoritesStore(null, [1]);
  assert.equal(store.available, false);
  assert.equal(store.toggle(1), true);
  const oldFormat = setup('{}').store;
  assert.deepEqual(oldFormat.all(), []);
  assert.equal(oldFormat.available, true);
});

test('falha ao gravar é detectada sem descartar o favorito', () => {
  const storage = { getItem: () => '[]', setItem: () => { throw new Error('quota'); } };
  const store = createFavoritesStore(storage, [1]);
  assert.equal(store.available, true);
  store.toggle(1);
  assert.equal(store.available, false);
  assert.equal(store.has(1), true);
});

test('não tenta gravar após falha de leitura', () => {
  let writes = 0;
  const storage = { getItem: () => { throw new Error('blocked'); }, setItem: () => { writes++; } };
  const store = createFavoritesStore(storage, [1]);
  store.toggle(1);
  assert.equal(writes, 0);
});
