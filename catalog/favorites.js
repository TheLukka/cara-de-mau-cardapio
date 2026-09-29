(() => {
  'use strict';
  const KEY = 'cara-de-mau:catalog-favorites:v1';

  function createFavoritesStore(storage, validIds) {
    const allowed = new Set(validIds);
    let available = Boolean(storage);
    let favorites = new Set();
    try {
      const saved = JSON.parse(storage?.getItem(KEY) || '[]');
      if (Array.isArray(saved)) favorites = new Set(saved.filter(id => Number.isInteger(id) && allowed.has(id)));
    } catch {
      // Um armazenamento indisponível ou corrompido não deve impedir o cardápio de abrir.
      available = false;
    }
    return {
      has: id => favorites.has(id),
      all: () => [...favorites],
      get available() { return available; },
      toggle(id) {
        if (!allowed.has(id)) return false;
        if (favorites.has(id)) favorites.delete(id);
        else favorites.add(id);
        if (available) {
          try { storage.setItem(KEY, JSON.stringify([...favorites])); }
          catch { available = false; }
        }
        return favorites.has(id);
      }
    };
  }

  globalThis.CatalogFavorites = { createFavoritesStore };
})();
