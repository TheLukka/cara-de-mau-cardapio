(() => {
  'use strict';
  const categories = {carne:'Com carne',veg:'Sem carne',doce:'Doce'};
  const meatNames = {frango:'Frango e aves',bovino:'Carne bovina',suino:'Suína e embutidos',peixe:'Peixe e frutos do mar',ovino:'Cordeiro'};
  const state = {category:'all',meat:'',query:''};
  const grid = document.getElementById('pizza-grid');
  const search = document.getElementById('search');
  const meat = document.getElementById('meat');
  const normalize = value => String(value).normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLocaleLowerCase('pt-BR').trim();
  const searchText = new Map(MENU.map(p => [p.id, normalize([p.name,p.translation,p.ingredients].join(' '))]));
  const cards = new Map();
  const escape = value => String(value).replace(/[&<>"']/g, char => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[char]));

  for (const pizza of MENU) {
    const card = document.createElement('article');
    card.className = `pizza-card ${pizza.category}`;
    card.innerHTML = `<div class="card-top"><span class="card-type">${categories[pizza.category]}</span><span class="card-number">Nº ${String(pizza.id).padStart(3,'0')}</span></div><div class="card-body"><h3>${escape(pizza.name)}</h3><p class="card-subtitle">${escape(pizza.translation)}</p><p class="card-ingredients">${escape(pizza.ingredients)}</p></div><div class="card-end" aria-hidden="true"><span>✦</span><span>CARÁTER PIRATA · SABOR DE VERDADE</span></div>`;
    cards.set(pizza.id,card);
    grid.appendChild(card);
  }

  function matches(pizza,terms) {
    return (state.category === 'all' || pizza.category === state.category)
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
    }
    document.querySelectorAll('[data-category]').forEach(button => {
      const active = button.dataset.category === state.category;
      button.classList.toggle('active',active);
      button.setAttribute('aria-pressed',String(active));
    });
    meat.value = state.meat;
    document.getElementById('results-count').textContent = `${count} ${count === 1 ? 'sabor encontrado' : 'sabores encontrados'}`;
    document.getElementById('reset-filters').hidden = state.category === 'all' && !state.meat && !state.query.trim();
    document.getElementById('empty-state').hidden = count !== 0;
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
  document.querySelectorAll('[data-category]').forEach(button => button.addEventListener('click',() => {
    state.category = button.dataset.category;
    if (state.category !== 'carne') state.meat = '';
    render();
  }));
  search.addEventListener('input',() => { state.query = search.value; render(); });
  meat.addEventListener('change',() => { state.meat = meat.value; render(); });
  document.getElementById('reset-filters').addEventListener('click',reset);
  document.getElementById('empty-reset').addEventListener('click',() => { reset(); search.focus(); });
  render();
})();
