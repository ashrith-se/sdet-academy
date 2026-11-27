(async () => {
  const $ = (id) => document.getElementById(id);
  const headers = { authorization: 'Bearer demo-token-abc' };
  const get = async (url) => {
    const res = await fetch(url, { headers });
    if (!res.ok) throw new Error('bad status');
    return res.json();
  };
  const [profile, products, settings] = await Promise.allSettled([
    get('/api/lab/net/profile'),
    get('/api/lab/net/products?page=1'),
    get('/api/lab/net/settings'),
  ]);
  const failed = [];
  if (profile.status === 'fulfilled') $('har-profile').textContent = 'Profile: ' + profile.value.name;
  else failed.push('profile');
  if (products.status === 'fulfilled') {
    $('har-products').textContent = `Products: ${products.value.items.map((p) => p.name).join(', ')} (${products.value.total} in total)`;
  } else failed.push('products');
  if (settings.status === 'fulfilled') $('har-settings').textContent = `Settings: theme ${settings.value.theme}, language ${settings.value.language}`;
  else failed.push('settings');
  $('har-status').textContent = failed.length ? 'Some calls failed: ' + failed.join(', ') : 'All 3 calls finished';
})();
