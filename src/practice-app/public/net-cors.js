(() => {
  const $ = (id) => document.getElementById(id);
  const params = new URLSearchParams(location.search);
  const otherHost = location.hostname === 'localhost' ? '127.0.0.1' : 'localhost';
  const target = `http://${otherHost}:${location.port}/api/lab/net/cors?allow=${params.get('allow') === '1' ? '1' : '0'}`;
  $('origin').textContent = location.origin;
  $('target').textContent = target;
  $('cors-fetch').addEventListener('click', async () => {
    $('cors-result').textContent = 'Asking...';
    try {
      const init = params.get('preflight') === '1' ? { headers: { 'x-lab-token': 'demo' } } : {};
      const res = await fetch(target, init);
      const data = await res.json();
      $('cors-result').textContent = 'CORS allowed: the page read the data: ' + data.message;
    } catch {
      $('cors-result').textContent = 'CORS blocked: the browser did not let the page read the data';
    }
  });
})();
