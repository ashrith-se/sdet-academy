(async function () {
  const flags = await window.labReady;
  const $ = (id) => document.getElementById(id);

  // ----- rich text -----
  const editor = $('editor');
  const count = () => { $('char-count').textContent = 'Characters: ' + editor.textContent.length; };
  editor.addEventListener('input', count);
  document.querySelectorAll('#bold-btn, #italic-btn, #clear-btn, #html-btn').forEach((b) =>
    b.addEventListener('mousedown', (e) => e.preventDefault()));
  $('bold-btn').addEventListener('click', () => {
    if (flags.has('lab-rich-bold-dead')) return;
    editor.focus(); document.execCommand('bold');
  });
  $('italic-btn').addEventListener('click', () => { editor.focus(); document.execCommand('italic'); });
  $('clear-btn').addEventListener('click', () => { editor.innerHTML = ''; count(); });
  $('html-btn').addEventListener('click', () => {
    const out = $('html-output'); out.textContent = editor.innerHTML; out.hidden = false;
  });

  // ----- drag and drop -----
  let dragged = null;
  function wireDrag(li) {
    li.addEventListener('dragstart', (e) => {
      dragged = li; li.classList.add('dragging');
      e.dataTransfer.effectAllowed = 'move'; e.dataTransfer.setData('text/plain', li.textContent);
    });
    li.addEventListener('dragend', () => { li.classList.remove('dragging'); dragged = null; });
  }
  document.querySelectorAll('.dnd li').forEach(wireDrag);

  const list = $('task-list');
  const showOrder = () => {
    $('order-text').textContent = 'Order: ' + [...list.children].map((l) => l.textContent).join(', ');
  };
  list.addEventListener('dragover', (e) => { if (dragged && list.contains(dragged)) e.preventDefault(); });
  list.addEventListener('drop', (e) => {
    if (!dragged || !list.contains(dragged)) return;
    e.preventDefault();
    const target = e.target.closest('li');
    if (flags.has('lab-drag-wrong-drop') || !target) {
      list.appendChild(dragged);
    } else if (target !== dragged) {
      const items = [...list.children];
      if (items.indexOf(dragged) < items.indexOf(target)) target.after(dragged); else target.before(dragged);
    }
    showOrder();
  });

  // ----- slider -----
  const knob = $('knob'), track = $('track');
  let value = 50;
  function setValue(v) {
    value = Math.max(0, Math.min(100, Math.round(v)));
    knob.style.left = value + '%'; knob.setAttribute('aria-valuenow', String(value));
    $('volume-text').textContent = 'Volume: ' + value;
  }
  let startX = 0, startVal = 0, down = false;
  knob.addEventListener('mousedown', (e) => { down = true; startX = e.clientX; startVal = value; e.preventDefault(); });
  document.addEventListener('mousemove', (e) => {
    if (down) setValue(startVal + ((e.clientX - startX) / track.getBoundingClientRect().width) * 100);
  });
  document.addEventListener('mouseup', () => { down = false; });
  knob.addEventListener('keydown', (e) => {
    if (e.key === 'ArrowRight' || e.key === 'ArrowUp') { e.preventDefault(); setValue(value + 5); }
    if (e.key === 'ArrowLeft' || e.key === 'ArrowDown') { e.preventDefault(); setValue(value - 5); }
  });
  setValue(50);

  // ----- two-column board -----
  const cols = [$('col-todo'), $('col-done')];
  const countHeads = () => {
    $('col-todo-h').textContent = 'To do (' + $('col-todo').querySelectorAll('li').length + ')';
    $('col-done-h').textContent = 'Done (' + $('col-done').querySelectorAll('li').length + ')';
  };
  cols.forEach((col) => {
    col.addEventListener('dragover', (e) => { if (dragged && !list.contains(dragged)) e.preventDefault(); });
    col.addEventListener('drop', (e) => {
      if (!dragged || list.contains(dragged)) return;
      e.preventDefault();
      col.querySelector('ul').appendChild(dragged);
      countHeads();
      $('kanban-status').textContent = 'Moved "' + dragged.textContent + '" to ' + col.getAttribute('aria-label') + '.';
    });
  });

  window.labDone();
})();
