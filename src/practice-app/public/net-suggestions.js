(async () => {
  const flags = await window.netFlags;
  const $ = (id) => document.getElementById(id);
  const input = $('suggest-input');
  let timer;
  let latest = 0;

  function hideAll() {
    $('suggest-list').hidden = true;
    $('suggest-empty').hidden = true;
    $('suggest-error').hidden = true;
  }
  async function ask(text) {
    const my = ++latest;
    const stale = () => my !== latest && !flags.has('net-suggest-race');
    let data;
    try {
      const res = await fetch('/api/lab/net/suggest?q=' + encodeURIComponent(text) + window.netSimulate());
      if (!res.ok) throw new Error('bad status');
      data = await res.json();
    } catch {
      if (stale()) return;
      hideAll();
      $('suggest-error').hidden = false;
      return;
    }
    if (stale()) return;
    hideAll();
    const list = $('suggest-list');
    list.replaceChildren();
    if (!data.suggestions || data.suggestions.length === 0) {
      $('suggest-empty').hidden = false;
      return;
    }
    for (const s of data.suggestions) {
      const li = document.createElement('li');
      li.dataset.testid = 'suggest-item';
      const b = document.createElement('button');
      b.type = 'button';
      b.className = 'btn';
      b.textContent = s;
      b.addEventListener('click', () => {
        input.value = s;
        $('suggest-picked').textContent = 'You picked: ' + s;
        hideAll();
      });
      li.append(b);
      list.append(li);
    }
    list.hidden = false;
  }
  input.addEventListener('input', () => {
    clearTimeout(timer);
    const text = input.value.trim();
    if (!text) {
      latest += 1;
      hideAll();
      return;
    }
    timer = setTimeout(() => ask(text), 300);
  });
})();
