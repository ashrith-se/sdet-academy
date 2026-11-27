window.addEventListener('message', async (e) => {
  if (e.origin !== location.origin || !e.data || e.data.type !== 'card-paid') return;
  const flags = await window.labReady;
  if (window.opener && !flags.has('lab-pay-no-confirm')) {
    window.opener.postMessage({ type: 'payment-confirmed', orderId: e.data.orderId }, location.origin);
  }
  window.close();
});
window.labReady.then(() => window.labDone());
