(async () => {
  const flags = await window.netFlags;
  const $ = (id) => document.getElementById(id);
  let busy = false;
  const clear = () => {
    for (const id of ['validation-errors', 'checkout-error', 'order-confirmation']) $(id).hidden = true;
  };
  $('checkout-form').addEventListener('submit', async (e) => {
    e.preventDefault();
    const allowDuplicate = flags.has('net-duplicate-submit-allowed');
    if (busy && !allowDuplicate) return;
    busy = true;
    if (!allowDuplicate) $('place-order').disabled = true;
    clear();
    const body = { name: $('name').value, productId: Number($('product').value) };
    body[flags.has('net-payload-wrong') ? 'qty' : 'quantity'] = Number($('quantity').value);
    const params = new URLSearchParams(location.search);
    const query = ['simulate', 'delay'].filter((k) => params.get(k)).map((k) => `${k}=${encodeURIComponent(params.get(k))}`);
    const url = '/api/lab/net/orders' + (query.length ? '?' + query.join('&') : '');
    try {
      const res = await fetch(url, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(body) });
      if (res.status === 400) {
        const data = await res.json().catch(() => ({}));
        const box = $('validation-errors');
        box.replaceChildren();
        for (const [field, message] of Object.entries(data.errors ?? {})) {
          const p = document.createElement('p');
          p.dataset.testid = 'error-' + field;
          p.textContent = String(message);
          box.append(p);
        }
        box.hidden = false;
      } else if (res.status === 201 || res.status === 200) {
        const data = await res.json();
        $('order-id').textContent = data.id;
        $('order-confirmation').hidden = false;
      } else {
        $('checkout-error').textContent = 'Order failed. Please try again later.';
        $('checkout-error').hidden = false;
      }
    } catch {
      $('checkout-error').textContent = navigator.onLine ? 'Could not reach the server. Try again.' : 'You are offline';
      $('checkout-error').hidden = false;
    } finally {
      busy = false;
      $('place-order').disabled = false;
    }
  });
})();
