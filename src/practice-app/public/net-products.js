(async () => {
  const flags = await window.netFlags;
  const $ = (id) => document.getElementById(id);
  const flaky = new URLSearchParams(location.search).get('source') === 'flaky';
  let q = '';
  let current = 1;
  let seq = 0;
  let slowTimer;
  let last = () => load(1);

  function reset() {
    for (const id of ['status', 'error-area', 'empty-state', 'product-list', 'pager']) $(id).hidden = true;
  }
  function done() {
    clearTimeout(slowTimer);
    $('status').hidden = true;
  }
  function fail(message) {
    done();
    $('error-banner').textContent = message;
    $('error-area').hidden = false;
  }
  function render(data) {
    done();
    const items = Array.isArray(data.items) ? data.items : [];
    if (items.length === 0) {
      if (!flags.has('net-empty-state-missing')) $('empty-state').hidden = false;
      return;
    }
    const list = $('product-list');
    list.replaceChildren();
    for (const p of items) {
      const li = document.createElement('li');
      li.className = 'card';
      li.dataset.testid = 'product-item';
      li.textContent = `${p.name} - $${p.price}`;
      list.append(li);
    }
    list.hidden = false;
    current = data.page;
    $('page-indicator').textContent = `Page ${data.page} of ${data.pages}`;
    $('prev-button').disabled = data.page <= 1;
    $('next-button').disabled = data.page >= data.pages;
    $('pager').hidden = false;
  }

  async function load(page) {
    const my = ++seq;
    reset();
    last = () => load(page);
    $('status').textContent = 'Loading...';
    $('status').hidden = false;
    clearTimeout(slowTimer);
    slowTimer = setTimeout(() => {
      if (my === seq && !$('status').hidden) $('status').textContent = 'Still loading...';
    }, 2000);
    const url = flaky
      ? '/api/lab/net/flaky?x=1' + window.netSimulate()
      : `/api/lab/net/products?page=${page}&q=${encodeURIComponent(q)}` + window.netSimulate();
    let res;
    try {
      res = await fetch(url);
    } catch {
      if (my !== seq) return;
      if (!navigator.onLine) {
        if (flags.has('net-offline-no-message')) return done();
        return fail('You are offline');
      }
      return fail('Could not reach the server. Try again.');
    }
    if (my !== seq) return;
    if (res.status === 429) {
      if (flags.has('net-429-no-message')) return fail('Error 429: Could not load products.');
      const seconds = parseInt(res.headers.get('retry-after') ?? '', 10) || 5;
      return fail(`Too many requests, try again in ${seconds} seconds`);
    }
    if (res.status === 401) return fail('You are not signed in. Please sign in and try again.');
    if (!res.ok) {
      if (res.status >= 500 && flags.has('net-error-not-shown')) return done();
      return fail(`Error ${res.status}: Could not load products.`);
    }
    let data;
    try {
      data = await res.json();
    } catch {
      if (flags.has('net-malformed-crash')) return;
      return fail('Something went wrong with the data');
    }
    if (my !== seq) return;
    render(data);
  }

  const search = () => {
    q = $('search-input').value.trim();
    load(1);
  };
  $('search-button').addEventListener('click', search);
  $('search-input').addEventListener('keydown', (e) => {
    if (e.key === 'Enter') search();
  });
  $('retry-button').addEventListener('click', () => {
    if (flags.has('net-retry-does-nothing')) return;
    last();
  });
  $('prev-button').addEventListener('click', () => load(current - 1));
  $('next-button').addEventListener('click', () => load(current + (flags.has('net-pagination-wrong-page') ? 2 : 1)));
  load(1);
})();
