(async function () {
  await window.labReady;
  const status = document.getElementById('payment-status');

  const state = await (await fetch('/api/lab/workflow/state')).json();
  if (state.confirmed) status.textContent = 'Payment confirmed: ' + state.confirmed;

  window.addEventListener('message', async (e) => {
    if (e.origin !== location.origin || !e.data || e.data.type !== 'payment-confirmed') return;
    const res = await fetch('/api/lab/workflow/confirm', {
      method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ orderId: e.data.orderId }),
    });
    if (res.ok) status.textContent = 'Payment confirmed: ' + e.data.orderId;
    else status.textContent = 'Payment could not be confirmed.';
  });

  document.getElementById('open-pay').addEventListener('click', () => {
    const w = window.open('/lab-pay-window.html', 'payWindow', 'width=480,height=520');
    if (w) status.textContent = 'Waiting for payment...';
    else status.textContent = 'The popup was blocked. Allow popups and try again.';
  });

  window.labDone();
})();
