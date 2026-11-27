(() => {
  const $ = (id) => document.getElementById(id);
  const img = $('avatar');
  const avatarFailed = () => {
    img.hidden = true;
    $('avatar-fallback').hidden = false;
  };
  img.addEventListener('error', avatarFailed);
  if (img.complete && img.naturalWidth === 0) avatarFailed();
  fetch('/api/lab/net/profile')
    .then(async (res) => {
      if (!res.ok) throw new Error('bad status');
      const p = await res.json();
      $('profile-name').textContent = p.name;
      $('profile-email').textContent = p.email;
      $('profile-plan').textContent = p.plan;
      $('profile').hidden = false;
    })
    .catch(() => {
      $('profile-error').hidden = false;
    })
    .finally(() => {
      $('profile-loading').hidden = true;
    });
  // A tracking call to the same server. A learner can abort it. The page must still work.
  const blocked = 'Analytics was blocked. The page still works.';
  fetch('/api/lab/net/analytics', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ event: 'profile_viewed' }) })
    .then((res) => {
      $('analytics-status').textContent = res.ok ? 'Analytics sent' : blocked;
    })
    .catch(() => {
      $('analytics-status').textContent = blocked;
    });
  async function cached(mode) {
    try {
      const res = await fetch('/api/lab/net/cached' + (mode ? '?mode=' + mode : ''));
      const data = await res.json();
      $('cache-result').textContent = `Got: ${data.message} (version ${data.version})`;
    } catch {
      $('cache-result').textContent = 'Could not load cached data';
    }
  }
  $('cache-button').addEventListener('click', () => cached(''));
  $('cache-revalidate-button').addEventListener('click', () => cached('revalidate'));
  $('cache-stats-button').addEventListener('click', async () => {
    const res = await fetch('/api/lab/net/cached-stats');
    const s = await res.json();
    $('cache-stats').textContent = `Server sent the full body ${s.served} times and answered 304 Not Modified ${s.notModified} times`;
  });
})();
