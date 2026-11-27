(async function () {
  await window.labReady;
  const $ = (id) => document.getElementById(id);

  // ----- responsive nav -----
  $('menu-btn').addEventListener('click', () => {
    const open = $('menu-btn').getAttribute('aria-expanded') === 'true';
    $('menu-btn').setAttribute('aria-expanded', String(!open));
    $('site-links').classList.toggle('open', !open);
  });
  const mq = window.matchMedia('(max-width: 599px)');
  const showMode = () => { $('layout-mode').textContent = 'Layout: ' + (mq.matches ? 'narrow' : 'wide'); };
  mq.addEventListener('change', showMode); showMode();

  // ----- delayed content, spinner, toast -----
  setTimeout(() => {
    const tip = $('tip');
    tip.textContent = 'Tip: write one check for each thing you want to prove.';
    tip.setAttribute('aria-busy', 'false');
  }, 1200);
  $('report-btn').addEventListener('click', () => {
    $('report').hidden = true; $('spinner').hidden = false; $('report-btn').disabled = true;
    setTimeout(() => {
      $('spinner').hidden = true; $('report').hidden = false; $('report-btn').disabled = false;
    }, 1000);
  });
  let toastTimer;
  $('msg-btn').addEventListener('click', () => {
    const t = $('toast'); t.textContent = 'Message sent.'; t.hidden = false;
    clearTimeout(toastTimer); toastTimer = setTimeout(() => { t.hidden = true; }, 3000);
  });

  // ----- touch / tap / keyboard -----
  const tap = $('tap-area');
  let lastType = 'mouse';
  tap.addEventListener('pointerdown', (e) => { lastType = e.pointerType || 'mouse'; });
  tap.addEventListener('click', () => { $('tap-message').textContent = 'Tapped with ' + lastType; lastType = 'mouse'; });
  tap.addEventListener('keydown', (e) => {
    if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); $('tap-message').textContent = 'Tapped with keyboard'; }
  });
  document.addEventListener('keydown', (e) => {
    const typing = /^(INPUT|TEXTAREA|SELECT)$/.test(document.activeElement.tagName) || document.activeElement.isContentEditable;
    if (e.key === '/' && !typing) {
      e.preventDefault(); $('search').focus(); $('shortcut-message').textContent = 'Shortcut used: jumped to the search box.';
    }
  });

  // ----- infinite scroll -----
  const box = $('feed');
  let cursor = '0', loading = false, done = false, shown = 0;
  async function more() {
    if (loading || done) return;
    loading = true; $('feed-loading').hidden = false;
    const res = await fetch('/api/lab/feed?cursor=' + encodeURIComponent(cursor));
    const data = await res.json();
    for (const it of data.items) {
      const li = document.createElement('li'); li.textContent = it.title; $('feed-list').appendChild(li); shown += 1;
    }
    $('feed-count').textContent = 'Showing ' + shown + ' items';
    $('feed-loading').hidden = true;
    if (data.nextCursor) { cursor = data.nextCursor; } else { done = true; $('feed-end').hidden = false; }
    loading = false;
    check();
  }
  function check() {
    if (!done && box.scrollTop + box.clientHeight >= box.scrollHeight - 40) more();
  }
  box.addEventListener('scroll', check);

  // ----- lazy section -----
  const placeholder = $('lazy-placeholder');
  const io = new IntersectionObserver((entries) => {
    if (!entries.some((e) => e.isIntersecting)) return;
    io.disconnect();
    setTimeout(() => { placeholder.hidden = true; $('lazy-content').hidden = false; }, 400);
  });
  io.observe(placeholder);

  window.labDone();
  more();
})();
