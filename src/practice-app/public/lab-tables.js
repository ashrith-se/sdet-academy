(async function () {
  const flags = await window.labReady;
  const $ = (id) => document.getElementById(id);
  const body = $('people-body');
  const state = { page: 1, sort: '', q: '', rows: [], totalPages: 1, total: 0, selected: new Set(), editing: new Set(), open: new Set(), seq: 0 };

  function setStatus(text) { $('people-status').textContent = text; }

  function cell(text) { const td = document.createElement('td'); td.textContent = text; return td; }
  function btn(label, aria, handler) {
    const b = document.createElement('button');
    b.type = 'button'; b.className = 'btn'; b.textContent = label; b.setAttribute('aria-label', aria);
    b.addEventListener('click', handler);
    return b;
  }
  function textInput(label, value) {
    const td = document.createElement('td');
    const i = document.createElement('input');
    i.type = 'text'; i.value = value; i.setAttribute('aria-label', label);
    td.appendChild(i);
    return { td, input: i };
  }

  function detailsTable(p) {
    const t = document.createElement('table');
    t.className = 'nested'; t.setAttribute('aria-label', 'Orders for ' + p.name);
    const items = ['Notebook', 'Pen', 'Backpack', 'Lamp'];
    const head = document.createElement('tr');
    head.innerHTML = '<th scope="col">Item</th><th scope="col">Quantity</th>';
    t.appendChild(head);
    for (let k = 0; k < 2; k++) {
      const r = document.createElement('tr');
      r.appendChild(cell(items[(p.id + k) % items.length]));
      r.appendChild(cell(String(((p.id + k) % 3) + 1)));
      t.appendChild(r);
    }
    return t;
  }

  function updateCount() { $('selected-count').textContent = state.selected.size + ' selected'; }

  function render() {
    body.textContent = '';
    $('empty-state').hidden = state.rows.length !== 0;
    for (const p of state.rows) {
      const tr = document.createElement('tr');
      const cb = document.createElement('input');
      cb.type = 'checkbox'; cb.checked = state.selected.has(p.id); cb.setAttribute('aria-label', 'Select ' + p.name);
      cb.addEventListener('change', () => {
        if (cb.checked) state.selected.add(p.id); else state.selected.delete(p.id);
        $('select-all').checked = state.rows.length > 0 && state.rows.every((r) => state.selected.has(r.id));
        updateCount();
      });
      const first = document.createElement('td'); first.appendChild(cb); tr.appendChild(first);
      const editing = state.editing.has(p.id);
      let nameIn, cityIn;
      if (editing) {
        const n = textInput('Name', p.name); const c = textInput('City', p.city);
        nameIn = n.input; cityIn = c.input;
        tr.appendChild(n.td); tr.appendChild(cell(p.email)); tr.appendChild(c.td);
      } else {
        tr.appendChild(cell(p.name)); tr.appendChild(cell(p.email)); tr.appendChild(cell(p.city));
      }
      tr.appendChild(cell(p.role)); tr.appendChild(cell(String(p.age)));
      const act = document.createElement('td');
      if (editing) {
        act.appendChild(btn('Save', 'Save ' + p.name, () => {
          p.name = nameIn.value.trim() || p.name; p.city = cityIn.value.trim() || p.city;
          state.editing.delete(p.id); render(); setStatus('Saved changes for ' + p.name + '.');
        }));
      } else {
        act.appendChild(btn('Edit', 'Edit ' + p.name, () => { state.editing.add(p.id); render(); }));
      }
      act.appendChild(btn('Delete', 'Delete ' + p.name, () => deleteRow(p)));
      act.appendChild(btn(state.open.has(p.id) ? 'Hide details' : 'Details', 'Details for ' + p.name, () => {
        if (state.open.has(p.id)) state.open.delete(p.id); else state.open.add(p.id);
        render();
      }));
      tr.appendChild(act);
      body.appendChild(tr);
      if (state.open.has(p.id)) {
        const d = document.createElement('tr'); d.className = 'details-row';
        const td = document.createElement('td'); td.colSpan = 7; td.appendChild(detailsTable(p));
        d.appendChild(td); body.appendChild(d);
      }
    }
    $('select-all').checked = state.rows.length > 0 && state.rows.every((r) => state.selected.has(r.id));
    updateCount();
    for (const th of document.querySelectorAll('th[aria-sort]')) {
      const f = th.querySelector('.sort').dataset.field;
      th.setAttribute('aria-sort', state.sort === f ? 'ascending' : state.sort === '-' + f ? 'descending' : 'none');
    }
    $('page-info').textContent = 'Page ' + state.page + ' of ' + state.totalPages;
    $('prev-page').disabled = state.page <= 1;
    $('next-page').disabled = state.page >= state.totalPages;
  }

  function deleteRow(p) {
    let i = state.rows.findIndex((r) => r.id === p.id);
    if (flags.has('lab-table-delete-wrong-row')) i = i + 1 < state.rows.length ? i + 1 : i - 1;
    const [gone] = state.rows.splice(i, 1);
    state.selected.delete(gone.id); state.editing.delete(gone.id); state.open.delete(gone.id);
    render();
    setStatus('Deleted ' + gone.name + '. ' + state.rows.length + ' people on this page.');
  }

  async function load() {
    const seq = ++state.seq;
    setStatus('Loading people...');
    body.innerHTML = '<tr><td colspan="7">Loading...</td></tr>';
    const qs = new URLSearchParams({ page: String(state.page), sort: state.sort, q: state.q });
    const res = await fetch('/api/lab/people?' + qs);
    const data = await res.json();
    if (seq !== state.seq) return;
    state.rows = data.rows; state.page = data.page; state.totalPages = data.totalPages; state.total = data.total;
    state.selected.clear(); state.editing.clear(); state.open.clear();
    render();
    setStatus(data.total === 0 ? 'No people found.' : 'Showing ' + data.rows.length + ' of ' + data.total + ' people.');
  }

  document.querySelectorAll('.sort').forEach((b) => b.addEventListener('click', () => {
    const f = b.dataset.field;
    state.sort = state.sort === f ? '-' + f : f;
    state.page = 1; load();
  }));
  $('filter').addEventListener('input', () => { state.q = $('filter').value; state.page = 1; load(); });
  $('clear-filter').addEventListener('click', () => { $('filter').value = ''; state.q = ''; state.page = 1; load(); });
  $('reload').addEventListener('click', () => load());
  $('prev-page').addEventListener('click', () => { state.page -= 1; load(); });
  $('next-page').addEventListener('click', () => { state.page += 1; load(); });
  $('select-all').addEventListener('change', () => {
    const header = $('select-all').checked;
    state.selected.clear();
    if (header) {
      const list = flags.has('lab-table-select-all-misses-last') ? state.rows.slice(0, -1) : state.rows;
      for (const r of list) state.selected.add(r.id);
    }
    render();
    $('select-all').checked = header;
  });
  $('delete-selected').addEventListener('click', () => {
    const n = state.selected.size;
    if (n === 0) { setStatus('Nothing is selected.'); return; }
    state.rows = state.rows.filter((r) => !state.selected.has(r.id));
    state.selected.clear(); render();
    setStatus('Deleted ' + n + ' selected ' + (n === 1 ? 'person' : 'people') + '.');
  });

  // grid made from divs
  const cells = document.querySelectorAll('#product-grid [role=gridcell]');
  const heads = [...document.querySelectorAll('#product-grid [role=columnheader]')].map((h) => h.textContent);
  cells.forEach((c) => {
    const pick = () => {
      cells.forEach((x) => x.removeAttribute('aria-selected'));
      c.setAttribute('aria-selected', 'true');
      const row = c.parentElement;
      const idx = [...row.children].indexOf(c);
      $('grid-status').textContent = 'Selected cell: ' + c.textContent + ' (' + row.children[0].textContent + ', ' + heads[idx] + ')';
    };
    c.addEventListener('click', pick);
    c.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); pick(); } });
  });

  // virtualised list
  const H = 25, TOTAL = 1000, vl = $('virtual-list'), inner = $('virtual-inner');
  inner.style.height = H * TOTAL + 'px';
  function drawVirtual() {
    const first = Math.max(0, Math.floor(vl.scrollTop / H) - 2);
    const last = Math.min(TOTAL - 1, Math.ceil((vl.scrollTop + vl.clientHeight) / H) + 2);
    inner.textContent = '';
    for (let i = first; i <= last; i++) {
      const d = document.createElement('div');
      d.className = 'v-item'; d.setAttribute('role', 'listitem');
      d.setAttribute('aria-posinset', String(i + 1)); d.setAttribute('aria-setsize', String(TOTAL));
      d.style.top = i * H + 'px'; d.textContent = 'Item ' + (i + 1);
      inner.appendChild(d);
    }
    $('virtual-count').textContent = 'Drawn ' + (last - first + 1) + ' of ' + TOTAL + ' items.';
  }
  vl.addEventListener('scroll', drawVirtual);
  drawVirtual();

  load().then(() => window.labDone());
})();
