(async () => {
  const msg = document.getElementById('msg');
  const res = await fetch('/api/orders', { headers: { authorization: 'Bearer ' + (sessionStorage.getItem('token') || '') } });
  if (!res.ok) { msg.textContent = 'Please sign in to see your orders'; return; }
  const { orders } = await res.json();
  msg.textContent = orders.length ? orders.length + ' orders' : 'No orders yet';
  document.getElementById('rows').replaceChildren(...orders.map((o) => {
    const tr = document.createElement('tr');
    tr.setAttribute('data-testid', 'order-' + o.id);
    for (const t of [o.id, o.date, o.status, String(o.items.reduce((n, i) => n + i.qty, 0)), '$' + o.total.toFixed(2)]) {
      const td = document.createElement('td'); td.textContent = t; tr.appendChild(td);
    }
    return tr;
  }));
})();
