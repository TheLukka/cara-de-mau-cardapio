(() => {
  'use strict';
  const paths = {
    anchor:'<path d="M12 7v14M7 12h10M3 16a9 5 0 0 0 18 0M3 16l-1 3m1-3 3 1m15-1 1 3m-1-3-3 1"/><circle cx="12" cy="4" r="3"/>',
    bookmark:'<path d="M6 4a1 1 0 0 1 1-1h10a1 1 0 0 1 1 1v17l-6-4-6 4Z"/>',
    search:'<circle cx="10.5" cy="10.5" r="6.5"/><path d="m16 16 5 5"/>',
    x:'<path d="m6 6 12 12M6 18 18 6"/>',
    plus:'<path d="M12 5v14M5 12h14"/>',
    check:'<path d="m5 12 4 4L19 6"/>',
    compass:'<circle cx="12" cy="12" r="9"/><path d="m16 8-3 5-5 3 3-5Z"/>',
    flame:'<path d="M12 3c1 6 6 5 6 11a6 6 0 0 1-12 0c0-2 1-4 3-5 0 3 1 3 1 3s3-3 2-9Z"/>',
    leaf:'<path d="M20 4c-7-2-15 1-15 8a7 7 0 0 0 7 7c7 0 10-8 8-15ZM4 21 15 10"/>',
    cookie:'<path d="M21 12a9 9 0 1 1-9-9 5 5 0 0 0 5 5 4 4 0 0 0 4 4Z"/><path d="M8 8h.01M7 14h.01M12 17h.01M16 13h.01" stroke-width="3"/>',
    sliders:'<path d="M4 6h4m4 0h8M4 12h9m4 0h3M4 18h2m4 0h10"/><circle cx="10" cy="6" r="2"/><circle cx="15" cy="12" r="2"/><circle cx="8" cy="18" r="2"/>',
    chevron:'<path d="m6 9 6 6 6-6"/>',
    arrow:'<path d="M5 12h14m-5-5 5 5-5 5"/>',
    info:'<circle cx="12" cy="12" r="9"/><path d="M12 11v6M12 7h.01"/>',
    external:'<path d="M14 3h7v7m0-7L10 14M10 3H5a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-5"/>',
  };
  const icon = name => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${paths[name] || paths.bookmark}</svg>`;
  document.querySelectorAll('[data-icon]').forEach(el => { el.innerHTML = icon(el.dataset.icon); });

  const labels = {carne:'Com carne',veg:'Sem carne',doce:'Doce'};
  const categoryIcons = {carne:'flame',veg:'leaf',doce:'cookie'};
  const titles = {all:'Explore o cardápio',carne:'Pizzas com carne',veg:'Salgadas sem carne',doce:'O lado doce da aventura'};
  const meatNames = {frango:'Frango e aves',bovino:'Carne bovina',suino:'Suína e embutidos',peixe:'Peixe e frutos do mar',ovino:'Cordeiro'};
  const storageKey = 'cara-de-mau:quero-provar:v1';
  const validIds = new Set(MENU.map(p => p.id));
  let picked = new Set();
  let storageAvailable = true;
  try {
    const raw = localStorage.getItem(storageKey);
    if (raw) {
      const ids = JSON.parse(raw);
      if (Array.isArray(ids)) picked = new Set(ids.filter(id => Number.isInteger(id) && validIds.has(id)));
    }
  } catch { storageAvailable = false; }

  const state = {category:'all',meat:'',query:''};
  const grid = document.getElementById('pizza-grid');
  const search = document.getElementById('search');
  const meat = document.getElementById('meat');
  const dialog = document.getElementById('list-dialog');
  const listContent = document.getElementById('list-content');
  const toast = document.getElementById('toast');
  const cards = new Map();
  let toastTimer;
  const normalize = s => s.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLocaleLowerCase('pt-BR').trim();
  const esc = value => String(value).replace(/[&<>"']/g, ch => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[ch]));
  const searchText = new Map(MENU.map(p => [p.id,normalize([p.name,p.translation,p.ingredients].join(' '))]));

  function createCard(p) {
    const article = document.createElement('article');
    article.className = `pizza-card ${p.category}`;
    article.dataset.id = p.id;
    article.innerHTML = `<div class="card-content"><div class="card-meta"><span class="card-category">${icon(categoryIcons[p.category])}${labels[p.category]}</span><span class="card-number">${String(p.id).padStart(3,'0')}</span></div><h3>${esc(p.name)}</h3><p class="card-translation">${esc(p.translation)}</p><p class="card-ingredients">${esc(p.ingredients)}</p></div><button type="button" class="pick-button" data-pick="${p.id}" aria-pressed="false"><span>Quero provar</span><span>${icon('plus')}</span></button>`;
    cards.set(p.id,article);
    return article;
  }
  MENU.forEach(p => grid.appendChild(createCard(p)));

  function matches(p) {
    const terms = normalize(state.query).split(/\s+/).filter(Boolean);
    return (state.category === 'all' || p.category === state.category) && (!state.meat || p.meats.includes(state.meat)) && terms.every(term => searchText.get(p.id).includes(term));
  }
  function renderFilters() {
    let count = 0;
    document.getElementById('cardapio').dataset.filterCategory = state.category;
    MENU.forEach(p => { const visible = matches(p); cards.get(p.id).hidden = !visible; if (visible) count++; });
    document.querySelectorAll('[data-category]').forEach(el => {
      const active = state.category === el.dataset.category;
      el.classList.toggle('active',active); el.setAttribute('aria-pressed',String(active));
    });
    search.value = state.query;
    meat.value = state.meat;
    meat.disabled = ['veg','doce'].includes(state.category);
    const activeFilter = state.category !== 'all' || !!state.meat || !!state.query.trim();
    document.getElementById('menu-title').textContent = state.meat ? meatNames[state.meat] : titles[state.category];
    document.getElementById('results-count').textContent = `${count} ${count === 1 ? 'sabor' : 'sabores'}${activeFilter ? ' de 120' : ''}`;
    document.getElementById('empty-state').hidden = count > 0;
    document.getElementById('reset-filters').hidden = !activeFilter;
    document.querySelector('.selection-hint').hidden = activeFilter;
    document.getElementById('clear-search').hidden = !state.query;
    const note = document.getElementById('category-note');
    note.hidden = state.category !== 'veg';
    note.textContent = 'Estas pizzas levam queijo. São opções sem carne, mas não são veganas.';
    return count;
  }
  function renderPickedCard(id) {
    const p = MENU.find(p => p.id === id);
    const card = cards.get(id);
    const button = card.querySelector('[data-pick]');
    const on = picked.has(id);
    card.classList.toggle('picked',on);
    button.setAttribute('aria-pressed',String(on));
    button.setAttribute('aria-label',`${on ? 'Remover' : 'Adicionar'} ${p.name} ${on ? 'da' : 'à'} lista Quero provar`);
    button.firstElementChild.textContent = on ? 'Na minha lista' : 'Quero provar';
    button.lastElementChild.innerHTML = icon(on ? 'check' : 'bookmark');
  }
  function updateCounts() {
    document.querySelectorAll('[data-list-count]').forEach(el => { el.textContent = picked.size; });
    document.querySelector('.floating-list').hidden = picked.size === 0;
    document.body.classList.toggle('has-picks',picked.size > 0);
    document.querySelectorAll('[data-open-list]').forEach(el => { el.setAttribute('aria-label',`Abrir lista Quero provar, ${picked.size} ${picked.size === 1 ? 'sabor' : 'sabores'}`); });
  }
  function updateStorageNote() {
    document.getElementById('storage-note').innerHTML = `${icon('bookmark')}<span>${storageAvailable ? 'Salva neste navegador, neste aparelho.' : 'O navegador não permitiu salvar. A lista dura até fechar ou atualizar esta página.'}</span>`;
  }
  function savePicked() {
    try { localStorage.setItem(storageKey,JSON.stringify([...picked])); storageAvailable = true; }
    catch { storageAvailable = false; }
    updateStorageNote();
  }
  function renderList() {
    if (!picked.size) {
      listContent.innerHTML = `<div class="list-empty"><span>${icon('bookmark')}</span><h3>Seu tesouro começa aqui</h3><p>Toque em “Quero provar” nos sabores do cardápio.<br>Eles ficam guardados nesta lista.</p></div>`;
      return;
    }
    listContent.innerHTML = MENU.filter(p => picked.has(p.id)).map(p => `<article class="list-item" data-list-id="${p.id}"><div><h3>${esc(p.name)}</h3><p>${esc(p.translation)}</p><small>${labels[p.category]}</small></div><button type="button" class="icon-button" data-remove="${p.id}" aria-label="Remover ${esc(p.name)} da lista">${icon('x')}</button></article>`).join('');
  }
  function notify(message) {
    clearTimeout(toastTimer);
    toast.textContent = message;
    toast.classList.add('show');
    toastTimer = setTimeout(() => { toast.classList.remove('show'); },2200);
  }
  function setPicked(ids,selected,{announce = true} = {}) {
    ids.forEach(id => { if (selected) picked.add(id); else picked.delete(id); renderPickedCard(id); });
    savePicked(); updateCounts(); renderList();
    if (announce) {
      const name = ids.length === 1 ? MENU.find(p => p.id === ids[0]).name : `${ids.length} sabores`;
      notify(`${name}: ${selected ? 'adicionado' + (ids.length > 1 ? 's' : '') + ' à sua lista' : 'removido' + (ids.length > 1 ? 's' : '') + ' da lista'}.`);
    }
    return {selectedCount:picked.size,ids:[...picked],savedOnDevice:storageAvailable};
  }
  function resetFilters() { state.category = 'all'; state.meat = ''; state.query = ''; renderFilters(); }
  let returnFocus;
  function openList() { returnFocus = document.activeElement; renderList(); updateStorageNote(); dialog.showModal(); document.body.classList.add('dialog-open'); }
  function closeList() { dialog.close(); }
  dialog.addEventListener('close',() => { document.body.classList.remove('dialog-open'); (returnFocus && !returnFocus.hidden ? returnFocus : document.querySelector('[data-open-list]')).focus(); });
  dialog.addEventListener('click',event => {
    if (event.target !== dialog) return;
    const r = dialog.getBoundingClientRect();
    if (event.clientX < r.left || event.clientX > r.right || event.clientY < r.top || event.clientY > r.bottom) closeList();
  });
  document.querySelectorAll('[data-open-list]').forEach(el => el.addEventListener('click',openList));
  document.querySelectorAll('.close-dialog').forEach(el => el.addEventListener('click',closeList));
  document.querySelectorAll('[data-category]').forEach(el => el.addEventListener('click',() => {
    state.category = el.dataset.category;
    if (state.category !== 'carne') state.meat = '';
    renderFilters();
  }));
  search.addEventListener('input',() => { state.query = search.value; renderFilters(); });
  document.getElementById('clear-search').addEventListener('click',() => { state.query = ''; renderFilters(); search.focus(); });
  meat.addEventListener('change',() => { state.meat = meat.value; if (state.meat) state.category = 'carne'; renderFilters(); });
  document.getElementById('reset-filters').addEventListener('click',resetFilters);
  document.getElementById('empty-reset').addEventListener('click',() => { resetFilters(); search.focus(); });
  grid.addEventListener('click',event => {
    const button = event.target.closest('[data-pick]');
    if (!button) return;
    const id = Number(button.dataset.pick);
    setPicked([id],!picked.has(id));
  });
  listContent.addEventListener('click',event => {
    const button = event.target.closest('[data-remove]');
    if (!button) return;
    const buttons = [...listContent.querySelectorAll('[data-remove]')];
    const index = buttons.indexOf(button);
    setPicked([Number(button.dataset.remove)],false,{announce:false});
    const remaining = listContent.querySelectorAll('[data-remove]');
    (remaining[Math.min(index,remaining.length-1)] || dialog.querySelector('.close-dialog')).focus();
  });
  window.addEventListener('storage',event => {
    if (event.key !== storageKey && event.key !== null) return;
    try {
      const raw = event.newValue ? JSON.parse(event.newValue) : [];
      if (!Array.isArray(raw)) return;
      picked = new Set(raw.filter(id => Number.isInteger(id) && validIds.has(id)));
      MENU.forEach(p => renderPickedCard(p.id)); updateCounts(); renderList();
    } catch { /* Preserve current choices if another tab writes invalid data. */ }
  });
  MENU.forEach(p => renderPickedCard(p.id));
  updateCounts(); updateStorageNote(); renderFilters();

  const context = document.modelContext;
  if (context?.registerTool) {
    const lifecycle = new AbortController();
    const toolDefinitions = [
      {
        name:'filter_pizza_menu',title:'Buscar sabores',description:'Aplica a busca e os filtros no cardápio visível e retorna os sabores encontrados. Não altera a lista Quero provar.',
        inputSchema:{type:'object',properties:{query:{type:'string',maxLength:200},category:{type:'string',enum:['all','carne','veg','doce']},meat:{type:'string',enum:['','frango','bovino','suino','peixe','ovino']}},additionalProperties:false},
        annotations:{readOnlyHint:false,untrustedContentHint:false},
        execute(input) {
          if (!input || typeof input !== 'object' || Array.isArray(input)) throw new Error('Informe um objeto de filtros.');
          if (Object.keys(input).some(k => !['query','category','meat'].includes(k))) throw new Error('Filtro desconhecido.');
          if (input.query !== undefined && (typeof input.query !== 'string' || input.query.length > 200)) throw new Error('Busca inválida.');
          if (input.category !== undefined && !['all','carne','veg','doce'].includes(input.category)) throw new Error('Categoria inválida.');
          if (input.meat !== undefined && !['','frango','bovino','suino','peixe','ovino'].includes(input.meat)) throw new Error('Tipo de carne inválido.');
          if (input.meat && ['veg','doce'].includes(input.category)) throw new Error('Tipo de carne incompatível com a categoria.');
          state.query = input.query ?? ''; state.category = input.category ?? 'all'; state.meat = input.meat ?? '';
          if (state.meat) state.category = 'carne';
          const count = renderFilters();
          return {count,flavors:MENU.filter(matches).map(p => ({id:p.id,name:p.name,flavor:p.translation,ingredients:p.ingredients}))};
        },
      },
      {
        name:'set_want_to_try',title:'Atualizar Quero provar',description:'Adiciona ou remove sabores da lista pessoal Quero provar, salva neste navegador. Não envia pedidos ao restaurante.',
        inputSchema:{type:'object',properties:{ids:{type:'array',items:{type:'integer'},minItems:1,maxItems:120},selected:{type:'boolean'}},required:['ids','selected'],additionalProperties:false},
        annotations:{readOnlyHint:false,untrustedContentHint:false},
        execute(input) {
          if (!input || typeof input !== 'object' || Array.isArray(input) || Object.keys(input).some(k => !['ids','selected'].includes(k)) || !Array.isArray(input.ids) || input.ids.length < 1 || input.ids.length > 120 || typeof input.selected !== 'boolean' || input.ids.some(id => !Number.isInteger(id) || !validIds.has(id))) throw new Error('Informe IDs válidos e se devem ser selecionados.');
          return setPicked([...new Set(input.ids)],input.selected);
        },
      },
      {
        name:'read_want_to_try',title:'Consultar Quero provar',description:'Lê os sabores guardados na lista pessoal deste navegador.',
        inputSchema:{type:'object',properties:{},additionalProperties:false},annotations:{readOnlyHint:true,untrustedContentHint:false},
        execute(input) {
          if (!input || typeof input !== 'object' || Array.isArray(input) || Object.keys(input).length) throw new Error('A consulta não recebe parâmetros.');
          return {count:picked.size,flavors:MENU.filter(p => picked.has(p.id)).map(p => ({id:p.id,name:p.name,flavor:p.translation})),savedOnDevice:storageAvailable};
        },
      },
    ];
    for (const tool of toolDefinitions) {
      try { Promise.resolve(context.registerTool(tool,{signal:lifecycle.signal})).catch(() => {}); } catch { /* Optional support must not affect menu use. */ }
    }
    window.addEventListener('pagehide',event => { if (!event.persisted) lifecycle.abort(); },{once:true});
  }
})();
