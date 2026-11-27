(async function () {
  const flags = await window.labReady;
  const $ = (id) => document.getElementById(id);
  const choice = $('menu-choice');
  const menubar = $('menubar');

  // ----- helpers for menus -----
  const subOf = (host) => host.querySelector(':scope > ul[role=menu]');
  const parentButton = (host) => host.querySelector(':scope > button');
  function open(host) {
    const m = subOf(host); if (!m) return;
    m.hidden = false; parentButton(host).setAttribute('aria-expanded', 'true');
  }
  function close(host) {
    const m = subOf(host); if (!m) return;
    m.hidden = true; parentButton(host).setAttribute('aria-expanded', 'false');
    host.querySelectorAll('.has-sub').forEach((h) => { const s = subOf(h); if (s) { s.hidden = true; parentButton(h).setAttribute('aria-expanded', 'false'); } });
  }
  function closeAll() {
    document.querySelectorAll('.has-sub').forEach((h) => close(h));
    $('context-menu').hidden = true;
  }
  const itemsOf = (menu) => [...menu.querySelectorAll(':scope > li > [role=menuitem]')];
  function choose(label) {
    choice.textContent = 'You chose: ' + label;
    closeAll();
  }

  // ----- hover menu -----
  menubar.querySelectorAll('.has-sub').forEach((host) => {
    const nested = !host.classList.contains('top');
    host.addEventListener('mouseenter', () => {
      if (nested && flags.has('lab-menu-submenu-no-hover')) return;
      open(host);
    });
    host.addEventListener('mouseleave', () => close(host));
  });

  function handleKeys(e, bar) {
    const item = e.target.closest('[role=menuitem], #actions-btn');
    if (!item) return;
    const li = item.parentElement;
    const menu = item.closest('ul[role=menu], ul[role=menubar]');
    const inBar = menu === bar;
    const host = li.classList.contains('has-sub') ? li : null;
    const move = (list, from, step) => list[(from + step + list.length) % list.length].focus();
    switch (e.key) {
      case 'ArrowDown':
      case 'ArrowUp': {
        e.preventDefault();
        if (!menu || inBar || item.id === 'actions-btn') {
          if (host) { open(host); const items = itemsOf(subOf(host)); (e.key === 'ArrowDown' ? items[0] : items[items.length - 1]).focus(); }
        } else {
          const items = itemsOf(menu); move(items, items.indexOf(item), e.key === 'ArrowDown' ? 1 : -1);
        }
        break;
      }
      case 'ArrowRight':
        if (inBar) {
          e.preventDefault();
          const items = itemsOf(menubar); items.forEach((i) => i.setAttribute('tabindex', '-1'));
          const next = items[(items.indexOf(item) + 1) % items.length]; next.setAttribute('tabindex', '0'); next.focus();
          menubar.querySelectorAll('.top').forEach((h) => close(h));
        } else if (host) {
          e.preventDefault(); open(host); itemsOf(subOf(host))[0].focus();
        }
        break;
      case 'ArrowLeft':
        if (inBar) {
          e.preventDefault();
          const items = itemsOf(menubar); items.forEach((i) => i.setAttribute('tabindex', '-1'));
          const prev = items[(items.indexOf(item) - 1 + items.length) % items.length]; prev.setAttribute('tabindex', '0'); prev.focus();
          menubar.querySelectorAll('.top').forEach((h) => close(h));
        } else if (menu) {
          e.preventDefault();
          const owner = menu.parentElement; close(owner); parentButton(owner).focus();
        }
        break;
      case 'Escape':
        if (!inBar && menu) { e.preventDefault(); const owner = menu.parentElement; close(owner); parentButton(owner).focus(); }
        break;
      case 'Tab':
        closeAll();
        break;
      default:
    }
  }
  menubar.addEventListener('keydown', (e) => handleKeys(e, menubar));
  $('click-wrap').addEventListener('keydown', (e) => handleKeys(e, null));

  // clicks on menu items
  document.querySelectorAll('[role=menuitem]').forEach((b) => {
    b.addEventListener('click', (e) => {
      const host = b.parentElement;
      if (b.hasAttribute('aria-haspopup')) {
        e.stopPropagation();
        if (subOf(host).hidden) open(host); else close(host);
        return;
      }
      choose(b.textContent.trim());
    });
  });

  // click menu
  const clickWrap = $('click-wrap');
  $('actions-btn').addEventListener('click', (e) => {
    e.stopPropagation();
    if (subOf(clickWrap).hidden) { closeAll(); open(clickWrap); } else close(clickWrap);
  });

  // context menu
  const ctx = $('context-menu');
  $('context-area').addEventListener('contextmenu', (e) => {
    e.preventDefault();
    closeAll();
    ctx.style.left = e.clientX + 'px'; ctx.style.top = e.clientY + 'px';
    ctx.hidden = false;
    itemsOf(ctx)[0].focus();
  });
  ctx.addEventListener('keydown', (e) => {
    const items = itemsOf(ctx); const i = items.indexOf(document.activeElement);
    if (e.key === 'ArrowDown') { e.preventDefault(); items[(i + 1) % items.length].focus(); }
    if (e.key === 'ArrowUp') { e.preventDefault(); items[(i - 1 + items.length) % items.length].focus(); }
    if (e.key === 'Escape') { ctx.hidden = true; $('context-area').focus(); }
  });
  document.addEventListener('click', (e) => {
    if (!e.target.closest('#menubar') && !e.target.closest('#click-wrap')) closeAll();
  });

  // ----- tabs -----
  const tabs = [...document.querySelectorAll('[role=tab]')];
  function selectTab(tab, focus) {
    tabs.forEach((t) => { t.setAttribute('aria-selected', String(t === tab)); t.tabIndex = t === tab ? 0 : -1; });
    if (!flags.has('lab-tabs-panel-not-switching')) {
      tabs.forEach((t) => { document.getElementById(t.getAttribute('aria-controls')).hidden = t !== tab; });
    }
    if (focus) tab.focus();
  }
  tabs.forEach((t, i) => {
    t.addEventListener('click', () => selectTab(t, false));
    t.addEventListener('keydown', (e) => {
      if (e.key === 'ArrowRight') { e.preventDefault(); selectTab(tabs[(i + 1) % tabs.length], true); }
      if (e.key === 'ArrowLeft') { e.preventDefault(); selectTab(tabs[(i - 1 + tabs.length) % tabs.length], true); }
    });
  });

  // ----- accordion -----
  document.querySelectorAll('.acc').forEach((b) => b.addEventListener('click', () => {
    const open = b.getAttribute('aria-expanded') === 'true';
    b.setAttribute('aria-expanded', String(!open));
    document.getElementById(b.getAttribute('aria-controls')).hidden = open;
  }));

  // ----- tooltip -----
  const tip = $('help-tip'), helpBtn = $('help-btn');
  const showTip = () => { tip.hidden = false; };
  const hideTip = () => { tip.hidden = true; };
  helpBtn.addEventListener('mouseenter', showTip); helpBtn.addEventListener('mouseleave', hideTip);
  helpBtn.addEventListener('focus', showTip); helpBtn.addEventListener('blur', hideTip);
  helpBtn.addEventListener('keydown', (e) => { if (e.key === 'Escape') hideTip(); });

  // ----- pagination -----
  let pg = 1;
  function setPage(n) {
    pg = Math.min(3, Math.max(1, n));
    document.querySelectorAll('.pg').forEach((b) => {
      if (Number(b.dataset.n) === pg) b.setAttribute('aria-current', 'page'); else b.removeAttribute('aria-current');
    });
    $('pager-status').textContent = 'Showing page ' + pg + ' of 3';
    $('pg-prev').disabled = pg === 1; $('pg-next').disabled = pg === 3;
  }
  document.querySelectorAll('.pg').forEach((b) => b.addEventListener('click', () => setPage(Number(b.dataset.n))));
  $('pg-prev').addEventListener('click', () => setPage(pg - 1));
  $('pg-next').addEventListener('click', () => setPage(pg + 1));
  setPage(1);

  // ----- toast -----
  let toastTimer;
  $('save-btn').addEventListener('click', () => {
    const t = $('toast'); t.textContent = 'Settings saved.'; t.hidden = false;
    clearTimeout(toastTimer); toastTimer = setTimeout(() => { t.hidden = true; }, 3000);
  });

  // ----- progress -----
  let running = false;
  $('progress-btn').addEventListener('click', () => {
    if (running) return;
    running = true; $('progress-btn').disabled = true;
    let v = 0;
    const id = setInterval(() => {
      v = Math.min(100, v + 10);
      document.querySelector('[role=progressbar]').setAttribute('aria-valuenow', String(v));
      $('bar-fill').style.width = v + '%';
      $('progress-text').textContent = 'Progress: ' + v + '%' + (v === 100 ? ' (done)' : '');
      if (v === 100) { clearInterval(id); running = false; $('progress-btn').disabled = false; }
    }, 200);
  });

  // ----- carousel -----
  const slides = [...document.querySelectorAll('#carousel .slide')];
  let cur = 0;
  function showSlide(n) {
    cur = (n + slides.length) % slides.length;
    slides.forEach((s, i) => { s.hidden = i !== cur; });
    $('carousel-status').textContent = 'Slide ' + (cur + 1) + ' of ' + slides.length;
  }
  $('car-prev').addEventListener('click', () => showSlide(cur - 1));
  $('car-next').addEventListener('click', () => showSlide(cur + 1));

  // ----- stepper -----
  const steps = [...document.querySelectorAll('#steps li')];
  let step = 0;
  function showStep(n) {
    step = n;
    steps.forEach((s, i) => { if (i === step) s.setAttribute('aria-current', 'step'); else s.removeAttribute('aria-current'); });
    $('stepper-status').textContent = 'Step ' + (step + 1) + ' of ' + steps.length + ': ' + steps[step].textContent;
    $('step-back').disabled = step === 0; $('step-next').disabled = step === steps.length - 1;
  }
  $('step-back').addEventListener('click', () => showStep(step - 1));
  $('step-next').addEventListener('click', () => showStep(step + 1));

  window.labDone();
})();
