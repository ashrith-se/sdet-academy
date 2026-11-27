(async () => {
  const $ = (id) => document.getElementById(id);
  $('sw-fetch').addEventListener('click', async () => {
    try {
      const res = await fetch('/api/lab/net/sw-data');
      const data = await res.json();
      $('sw-source').textContent = res.headers.get('x-served-by') === 'service-worker' ? 'Served from service worker' : 'Served from network';
      $('sw-message').textContent = data.message;
    } catch {
      $('sw-source').textContent = 'Could not load data';
    }
  });
  $('sw-unregister').addEventListener('click', async () => {
    const regs = await navigator.serviceWorker.getRegistrations();
    for (const r of regs) await r.unregister();
    await caches.delete('net-lab-sw');
    $('sw-status').textContent = 'Service worker removed';
  });
  if (!('serviceWorker' in navigator)) {
    $('sw-status').textContent = 'Service workers are not available';
    return;
  }
  try {
    await navigator.serviceWorker.register('/net-sw.js', { scope: '/' });
    await navigator.serviceWorker.ready;
    $('sw-status').textContent = 'Service worker ready';
  } catch {
    $('sw-status').textContent = 'Service worker failed to start';
  }
})();
