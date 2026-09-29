(() => {
  'use strict';
  const categories = {carne:'Com carne',veg:'Sem carne',doce:'Doce'};
  const meatNames = {frango:'Frango e aves',bovino:'Carne bovina',suino:'Suína e embutidos',peixe:'Peixe e frutos do mar',ovino:'Cordeiro'};
  const state = {category:'all',meat:'',query:''};
  let storage;
  try { storage = localStorage; } catch { storage = null; }
  const favorites = CatalogFavorites.createFavoritesStore(storage, MENU.map(pizza => pizza.id));
  const grid = document.getElementById('pizza-grid');
  const search = document.getElementById('search');
  const meat = document.getElementById('meat');
  const normalize = value => String(value).normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLocaleLowerCase('pt-BR').trim();
  const searchText = new Map(MENU.map(p => [p.id, normalize([p.name,p.translation,p.ingredients].join(' '))]));
  const cards = new Map();
  const favoriteButtons = new Map();
  const escapeHTML = value => String(value).replace(/[&<>"']/g, char => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[char]));

  for (const pizza of MENU) {
    const card = document.createElement('article');
    card.className = `pizza-card ${pizza.category}`;
    card.innerHTML = `<div class="card-top"><span class="card-type">${categories[pizza.category]}</span><span class="card-number">Nº ${String(pizza.id).padStart(3,'0')}</span></div><div class="card-body"><h3>${escapeHTML(pizza.name)}</h3><p class="card-subtitle">${escapeHTML(pizza.translation)}</p><p class="card-ingredients">${escapeHTML(pizza.ingredients)}</p></div><div class="card-end"><span class="card-signature" aria-hidden="true">✦ CARÁTER PIRATA</span><button class="favorite-button" type="button" aria-pressed="false"><span class="favorite-symbol" aria-hidden="true">☆</span><span class="favorite-label">Guardar</span></button></div>`;
    const button = card.querySelector('.favorite-button');
    button.addEventListener('click',() => {
      const saved = favorites.toggle(pizza.id);
      const wasShowingFavorites = state.category === 'favorites';
      render();
      document.getElementById('favorite-announcement').textContent = `${pizza.name} ${saved ? 'salvo nos favoritos' : 'removido dos favoritos'}.`;
      if (button.animate && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
        button.querySelector('.favorite-symbol').animate(
          [{transform:'scale(.9)',opacity:.7},{transform:'scale(1)',opacity:1}],
          {duration:saved ? 190 : 120,easing:'cubic-bezier(.2,.7,.2,1)'}
        );
      }
      if (wasShowingFavorites && !saved) {
        (grid.querySelector('.pizza-card:not([hidden]) .favorite-button') || document.querySelector('[data-category="favorites"]')).focus();
      }
    });
    favoriteButtons.set(pizza.id,button);
    cards.set(pizza.id,card);
    grid.appendChild(card);
  }

  function matches(pizza,terms) {
    return (state.category === 'all' || (state.category === 'favorites' ? favorites.has(pizza.id) : pizza.category === state.category))
      && (!state.meat || pizza.meats.includes(state.meat))
      && terms.every(term => searchText.get(pizza.id).includes(term));
  }
  function render() {
    const terms = normalize(state.query).split(/\s+/).filter(Boolean);
    let count = 0;
    for (const pizza of MENU) {
      const visible = matches(pizza,terms);
      cards.get(pizza.id).hidden = !visible;
      if (visible) count++;
      const button = favoriteButtons.get(pizza.id);
      const saved = favorites.has(pizza.id);
      button.setAttribute('aria-pressed',String(saved));
      button.setAttribute('aria-label',`${saved ? 'Remover' : 'Adicionar'} ${pizza.name} ${saved ? 'dos' : 'aos'} favoritos`);
      button.querySelector('.favorite-symbol').textContent = saved ? '★' : '☆';
      button.querySelector('.favorite-label').textContent = saved ? 'Salvo' : 'Guardar';
    }
    document.getElementById('favorite-count').textContent = String(favorites.all().length);
    if (!favorites.available) document.getElementById('favorites-help').textContent = 'Favoritos disponíveis só enquanto esta página estiver aberta. Eles não são pedidos.';
    document.querySelectorAll('[data-category]').forEach(button => {
      const active = button.dataset.category === state.category;
      button.classList.toggle('active',active);
      button.setAttribute('aria-pressed',String(active));
    });
    meat.value = state.meat;
    document.getElementById('results-count').textContent = `${count} ${count === 1 ? 'sabor encontrado' : 'sabores encontrados'}`;
    document.getElementById('reset-filters').hidden = state.category === 'all' && !state.meat && !state.query.trim();
    document.getElementById('empty-state').hidden = count !== 0;
    document.querySelector('#empty-state h3').textContent = state.category === 'favorites' && !favorites.all().length ? 'Nenhum sabor guardado ainda' : 'Nenhum tesouro à vista';
    document.querySelector('#empty-state p').textContent = state.category === 'favorites' && !favorites.all().length ? 'Toque em Guardar nos sabores que quiser rever depois.' : 'Experimente outro nome ou ingrediente para continuar a viagem.';
    document.getElementById('category-note').hidden = state.category !== 'veg';
    document.querySelector('.meat-box').hidden = state.category !== 'carne';
    if (state.meat) document.getElementById('results-count').setAttribute('aria-label',`${count} sabores encontrados: ${meatNames[state.meat]}`);
    else document.getElementById('results-count').removeAttribute('aria-label');
  }
  function reset() {
    state.category = 'all';
    state.meat = '';
    state.query = '';
    search.value = '';
    render();
  }
  document.querySelectorAll('[data-category]').forEach(button => {
    button.addEventListener('click',() => {
      state.category = button.dataset.category;
      if (state.category !== 'carne') state.meat = '';
      render();
    });
  });
  search.addEventListener('input',() => { state.query = search.value; render(); });
  meat.addEventListener('change',() => { state.meat = meat.value; render(); });
  document.getElementById('reset-filters').addEventListener('click',reset);
  document.getElementById('empty-reset').addEventListener('click',() => { reset(); search.focus(); });
  render();
  // Cull paint, not layout or semantics. Keeping each card's real dimensions
  // avoids estimated-height jumps, and opacity preserves the accessibility
  // tree. Focus always reveals a card even before the observer runs.
  if ('IntersectionObserver' in window) {
    const nearbyCards = new IntersectionObserver(entries => {
      for (const entry of entries) entry.target.toggleAttribute('data-offscreen', !entry.isIntersecting);
    }, { rootMargin: '800px 0px' });
    for (const card of cards.values()) nearbyCards.observe(card);
  }
})();
