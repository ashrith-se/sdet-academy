document.getElementById('card-form').addEventListener('submit', async (e) => {
  e.preventDefault();
  const msg = document.getElementById('card-msg');
  msg.textContent = '';
  const res = await fetch('/api/lab/workflow/pay', {
    method: 'POST', headers: { 'content-type': 'application/json' },
    body: JSON.stringify({ card: document.getElementById('card').value }),
  });
  const data = await res.json();
  if (!res.ok) { msg.textContent = data.error; return; }
  msg.textContent = 'Paid. Order ' + data.orderId;
  if (window.parent !== window) window.parent.postMessage({ type: 'card-paid', orderId: data.orderId }, location.origin);
});
