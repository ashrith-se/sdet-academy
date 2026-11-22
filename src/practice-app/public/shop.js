const $ = (id) => document.getElementById(id);
const PAGE_SIZE = 6;
let page = 1;
let totalPages = 1;
const auth = () => ({ authorization: 'Bearer ' + (sessionStorage.getItem('token') || ''), 'content-type': 'application/json' });
const money = (n) => n.toFixed(2);

async function loadProducts() {
  const params = new URLSearchParams({ page: String(page), pageSize: String(PAGE_SIZE) });
  if ($('search').value.trim()) params.set('q', $('search').value.trim());
  if ($('category').value) params.set('category', $('category').value);
  const data = await (await fetch('/api/products?' + params)).json();
  totalPages = Math.max(1, Math.ceil(data.total / PAGE_SIZE));
  $('count').textContent = data.total + ' products found';
  $('page-info').textContent = 'Page ' + data.page + ' of ' + totalPages;
  $('prev').disabled = page <= 1;
  $('next').disabled = page >= totalPages;
  $('rows').replaceChildren(...data.items.map((p) => {
    const tr = document.createElement('tr');
    tr.setAttribute('data-testid', 'row-' + p.id);
    for (const t of [p.name, p.category, '$' + money(p.price)]) {
      const td = document.createElement('td');
      td.textContent = t;
      tr.appendChild(td);
    }
    const td = document.createElement('td');
    td.appendChild(addButton(p));
    tr.appendChild(td);
    return tr;
  }));
  $('cards').replaceChildren(...data.items.map((p) => {
    const li = document.createElement('li');
    li.className = 'card';
    li.setAttribute('data-testid', 'card-' + p.id);
    const h = document.createElement('h3');
    h.textContent = p.name;
    const pr = document.createElement('p');
    pr.textContent = '$' + money(p.price);
    li.append(h, pr, addButton(p));
    return li;
  }));
}

function addButton(p) {
  const b = document.createElement('button');
  b.type = 'button';
  b.className = 'btn';
  b.textContent = 'Add to cart';
  b.setAttribute('aria-label', 'Add ' + p.name + ' to cart');
  b.addEventListener('click', async () => {
    const res = await fetch('/api/cart', { method: 'POST', headers: auth(), body: JSON.stringify({ productId: p.id }) });
    if (res.status === 401) {
      $('auth-state').textContent = 'Please sign in first';
      return;
    }
    renderCart(await res.json());
  });
  return b;
}

function renderCart(cart) {
  $('cart-count').textContent = String(cart.count);
  $('cart-total').textContent = money(cart.total);
  $('cart-items').replaceChildren(...cart.items.map((i) => {
    const li = document.createElement('li');
    li.textContent = i.name + ' x' + i.qty + ' ';
    const b = document.createElement('button');
    b.type = 'button';
    b.className = 'btn';
    b.textContent = 'Remove';
    b.setAttribute('aria-label', 'Remove ' + i.name + ' from cart');
    b.addEventListener('click', async () => {
      renderCart(await (await fetch('/api/cart/' + i.productId, { method: 'DELETE', headers: auth() })).json());
    });
    li.appendChild(b);
    return li;
  }));
}

async function refreshCart() {
  const res = await fetch('/api/cart', { headers: auth() });
  if (res.ok) {
    renderCart(await res.json());
    $('auth-state').textContent = 'Signed in';
  }
}

$('demo-login').addEventListener('click', async () => {
  const res = await fetch('/api/login', {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify({ email: 'user@example.test', password: 'Password123!' }),
  });
  if (res.ok) {
    sessionStorage.setItem('token', (await res.json()).token);
    await refreshCart();
    $('auth-state').textContent = 'Signed in';
  }
});
$('search-form').addEventListener('submit', (e) => { e.preventDefault(); page = 1; loadProducts(); });
$('category').addEventListener('change', () => { page = 1; loadProducts(); });
$('prev').addEventListener('click', () => { page -= 1; loadProducts(); });
$('next').addEventListener('click', () => { page += 1; loadProducts(); });
$('checkout').addEventListener('click', async () => {
  const res = await fetch('/api/orders', { method: 'POST', headers: auth(), body: '{}' });
  const data = await res.json();
  $('order-msg').textContent = res.ok ? 'Order ' + data.id + ' placed' : data.error;
  if (res.ok) renderCart({ items: [], count: 0, total: 0 });
});
loadProducts();
refreshCart();
