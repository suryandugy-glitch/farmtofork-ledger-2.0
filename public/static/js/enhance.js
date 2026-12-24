/* UI-only features layered over the compiled React app: quick search, save,
   compare, sort, compact view, scroll helpers. No backend changes. */
(() => {
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const el = (tag, props = {}, ...kids) => {
    const n = Object.assign(document.createElement(tag), props);
    n.append(...kids);
    return n;
  };
  const store = {
    get(k, d) { try { return JSON.parse(localStorage.getItem('ftf_x_' + k)) ?? d; } catch { return d; } },
    set(k, v) { try { localStorage.setItem('ftf_x_' + k, JSON.stringify(v)); } catch { /* storage blocked */ } },
  };

  let products = new Map();
  let saved = new Set(store.get('saved', []));
  const picked = new Set();
  let savedOnly = false;
  let sort = 'default';
  let loading = false;
  const missing = new Set();

  const share = p => p.retailPrice > 0 ? Math.round(p.farmerPrice / p.retailPrice * 100) : 0;
  const money = n => '₹' + Number(n || 0).toLocaleString('en-IN');
  const idOf = card => $('.card-batch-overlay code', card)?.textContent.trim();

  async function load() {
    if (loading) return;
    loading = true;
    try {
      const r = await fetch('/api/products', { cache: 'no-store' });
      const rows = await r.json();
      if (r.ok && Array.isArray(rows)) products = new Map(rows.map(p => [p.batchId, p]));
    } catch { /* the app shows its own connection errors */ }
    loading = false;
    refresh();
  }

  const toast = el('div', { className: 'x-toast' });
  toast.setAttribute('role', 'status');
  let toastTimer;
  const say = text => {
    toast.textContent = text;
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => { toast.textContent = ''; }, 2500);
  };

  /* ---------- Dock ---------- */
  const button = (label, onclick, title) => el('button', { type: 'button', className: 'x-btn', textContent: label, onclick, title: title || label });
  const searchBtn = button('🔎 Search', () => openPalette(), 'Quick search (Ctrl+K or /)');
  const savedBtn = button('★ Saved', () => { if (!savedOnly && !saved.size) return say('Nothing saved yet. Use “☆ Save” on a batch.'); savedOnly = !savedOnly; refresh(); }, 'Show saved batches only');
  const compareBtn = button('⚖ Compare', () => openCompare(), 'Compare selected batches');
  const viewBtn = button('▦ Compact', () => { document.body.classList.toggle('x-compact'); store.set('compact', document.body.classList.contains('x-compact')); refresh(); }, 'Toggle compact card view');
  const topBtn = button('↑', () => scrollTo({ top: 0, behavior: 'smooth' }), 'Back to top');
  const sortSel = el('select', { onchange() { sort = this.value; refresh(); } });
  sortSel.setAttribute('aria-label', 'Sort batches');
  [['default', 'Sort: Default'], ['share', 'Farmer share: high first'], ['low', 'Retail price: low first'], ['high', 'Retail price: high first'], ['name', 'Name: A to Z']]
    .forEach(([value, text]) => sortSel.append(el('option', { value, textContent: text })));
  const dock = el('nav', { className: 'x-dock' }, searchBtn, sortSel, savedBtn, compareBtn, viewBtn, topBtn);
  dock.setAttribute('aria-label', 'Quick actions');
  const progress = el('div', { className: 'x-progress' });
  document.body.append(progress, dock, toast);
  const exportPanel = $('.ftf-tools');
  if (exportPanel) dock.append(exportPanel);
  if (store.get('compact', false)) document.body.classList.add('x-compact');

  const onScroll = () => {
    const max = document.documentElement.scrollHeight - innerHeight;
    progress.style.transform = `scaleX(${max > 0 ? scrollY / max : 0})`;
    topBtn.hidden = scrollY < 500;
  };
  addEventListener('scroll', onScroll, { passive: true });

  /* ---------- Cards ---------- */
  function decorate(card) {
    if ($('.x-card-tools', card)) return;
    const host = $('.card-content-wrap', card);
    if (!host) return;
    const fav = button('', () => {
      const id = idOf(card);
      saved.has(id) ? saved.delete(id) : saved.add(id);
      store.set('saved', [...saved]);
      if (!saved.size) savedOnly = false;
      refresh();
    });
    fav.dataset.x = 'fav';
    const cmp = button('', () => {
      const id = idOf(card);
      if (picked.has(id)) picked.delete(id);
      else if (picked.size >= 3) return say('You can compare up to 3 batches.');
      else picked.add(id);
      refresh();
    });
    cmp.dataset.x = 'cmp';
    host.prepend(el('div', { className: 'x-card-tools' }, fav, cmp));
    const code = $('.card-batch-overlay', card);
    if (code) {
      code.title = 'Click to copy batch ID';
      code.addEventListener('click', async () => {
        try { await navigator.clipboard.writeText(idOf(card)); say('Batch ID copied'); }
        catch { say('Could not copy the batch ID'); }
      });
    }
  }

  // Writes only on change, so the MutationObserver below does not loop.
  const put = (node, key, value) => { if (node[key] !== value) node[key] = value; };
  const attr = (node, name, on) => { if (node.hasAttribute(name) !== on) node.toggleAttribute(name, on); };

  function refresh() {
    const cards = $$('.fluid-product-card');
    const onCatalogue = cards.length > 0;
    let unknown = false;
    for (const card of cards) {
      decorate(card);
      const id = idOf(card);
      const p = products.get(id);
      if (!p && id && !missing.has(id)) { missing.add(id); unknown = true; }
      const fav = $('[data-x=fav]', card);
      const cmp = $('[data-x=cmp]', card);
      if (fav) { put(fav, 'textContent', saved.has(id) ? '★ Saved' : '☆ Save'); fav.setAttribute('aria-pressed', saved.has(id)); }
      if (cmp) { put(cmp, 'textContent', picked.has(id) ? '✓ Comparing' : '+ Compare'); cmp.setAttribute('aria-pressed', picked.has(id)); }
      attr(card, 'data-x-hidden', savedOnly && !saved.has(id));
      let order = '';
      if (p && sort === 'share') order = String(100 - share(p));
      if (p && sort === 'low') order = String(Math.round(p.retailPrice));
      if (p && sort === 'high') order = String(-Math.round(p.retailPrice));
      if (p && sort === 'name') order = String([...products.values()].map(x => x.name).sort((a, b) => a.localeCompare(b)).indexOf(p.name));
      if (card.style.order !== order) card.style.order = order;
    }
    [sortSel, savedBtn, compareBtn, viewBtn].forEach(n => put(n, 'hidden', !onCatalogue));
    put(savedBtn, 'textContent', `★ Saved (${saved.size})`);
    put(compareBtn, 'textContent', `⚖ Compare (${picked.size})`);
    savedBtn.setAttribute('aria-pressed', savedOnly);
    viewBtn.setAttribute('aria-pressed', document.body.classList.contains('x-compact'));
    if (unknown) load();
    onScroll();
  }

  /* ---------- Dialogs ---------- */
  function dialog(title, ...body) {
    $('.x-dialog')?.remove();
    const d = el('dialog', { className: 'x-dialog' });
    d.setAttribute('aria-label', title);
    d.append(el('div', { className: 'x-head' }, el('h2', { textContent: title }), button('✕', () => d.close(), 'Close')), ...body);
    d.addEventListener('close', () => d.remove());
    d.addEventListener('click', e => { if (e.target === d) d.close(); });
    document.body.append(d);
    d.showModal();
    return d;
  }

  async function openCompare() {
    if (picked.size < 2) return say('Pick at least 2 batches with “+ Compare”.');
    await load();
    const list = [...picked].map(id => products.get(id)).filter(Boolean);
    const table = el('table', { className: 'x-table' });
    table.append(el('tr', {}, el('th'), ...list.map(p => el('th', { textContent: p.name }))));
    const row = (label, text, best) => {
      const values = best ? list.map(best) : [];
      const top = Math.max(...values);
      table.append(el('tr', {}, el('th', { textContent: label }), ...list.map((p, i) => {
        const td = el('td', { textContent: text(p) });
        if (best && values[i] === top) td.dataset.best = '';
        return td;
      })));
    };
    row('Farm', p => `${p.farm}, ${p.location}`);
    if (list.some(p => p.unit && p.unit !== 'unit')) row('Price per', p => p.unit || 'unit');
    row('Farmer gets', p => money(p.farmerPrice));
    row('Retail price', p => money(p.retailPrice));
    row('Farmer share', p => share(p) + '%', share);
    row('Status', p => String(p.status).replace(/-/g, ' '));
    row('Certifications', p => (p.certifications || []).join(', ') || 'None');
    [...table.rows].find(r => r.cells[0].textContent === 'Farmer share').querySelectorAll('td').forEach((td, i) => {
      const bar = el('div', { className: 'x-bar' }, el('i'));
      bar.firstChild.style.width = Math.min(100, share(list[i])) + '%';
      td.append(bar);
    });
    dialog('Compare batches', el('div', { className: 'x-table-wrap' }, table),
      el('p', { textContent: 'Synthetic demo data. Units differ, so compare farmer share rather than raw prices.' }),
      button('Clear selection', () => { picked.clear(); $('.x-dialog').close(); refresh(); }));
  }

  function jumpTo(id) {
    savedOnly = false;
    const all = $$('.fluid-filter-pill').find(b => b.textContent.includes('All Batches'));
    all?.click();
    setTimeout(() => {
      refresh();
      const card = $$('.fluid-product-card').find(c => idOf(c) === id);
      if (!card) return say('Clear the search and filters to see this batch.');
      card.scrollIntoView({ behavior: 'smooth', block: 'center' });
      card.setAttribute('data-x-flash', '');
      setTimeout(() => card.removeAttribute('data-x-flash'), 2200);
    }, 100);
  }

  async function openPalette() {
    await load();
    const actions = [
      ['.btn-theme-toggle', 'Switch light / dark theme'],
      ['.btn-header-qr', 'Open QR gallery'],
      ['.btn-header-feature', 'Open AI price simulator'],
      ['.ftf-tools button', 'Export ledger as CSV'],
    ].filter(([s]) => $(s)).map(([s, label]) => ({ label, hint: 'Action', run: () => $(s).click() }));
    const batches = $$('.fluid-product-card').length
      ? [...products.values()].map(p => ({ label: p.name, hint: `${p.farm} · ${p.batchId}`, words: `${p.location} ${p.category}`, run: () => jumpTo(p.batchId) }))
      : [];
    const input = el('input', { className: 'x-input', placeholder: 'Type a product, farm, place, batch ID or action', autocomplete: 'off' });
    const list = el('ul', { className: 'x-list' });
    const d = dialog('Quick search', input, list);
    let matches = [], active = 0;
    const run = item => { d.close(); item.run(); };
    const draw = () => {
      const q = input.value.trim().toLowerCase();
      matches = [...batches, ...actions].filter(i => `${i.label} ${i.hint} ${i.words || ''}`.toLowerCase().includes(q));
      active = Math.max(0, Math.min(active, matches.length - 1));
      list.replaceChildren(...matches.map((item, i) => {
        const b = el('button', { type: 'button', className: 'x-item', onclick: () => run(item) }, el('span', { textContent: item.label }), el('small', { textContent: item.hint }));
        b.setAttribute('aria-selected', i === active);
        return el('li', {}, b);
      }));
      if (!matches.length) list.append(el('li', { textContent: 'No matches. Try a product or farm name.' }));
      list.children[active]?.scrollIntoView({ block: 'nearest' });
    };
    input.addEventListener('input', () => { active = 0; draw(); });
    input.addEventListener('keydown', e => {
      if (e.key === 'ArrowDown') active++;
      else if (e.key === 'ArrowUp') active--;
      else if (e.key === 'Enter' && matches[active]) { e.preventDefault(); return run(matches[active]); }
      else return;
      e.preventDefault();
      draw();
    });
    draw();
    input.focus();
  }

  addEventListener('keydown', e => {
    const typing = /^(INPUT|TEXTAREA|SELECT)$/.test(document.activeElement?.tagName) || document.activeElement?.isContentEditable;
    if (((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') || (e.key === '/' && !typing)) {
      e.preventDefault();
      openPalette();
    }
  });

  let queued = false;
  new MutationObserver(() => {
    if (queued) return;
    queued = true;
    requestAnimationFrame(() => { queued = false; refresh(); });
  }).observe($('#root'), { childList: true, subtree: true });
  load();
})();
