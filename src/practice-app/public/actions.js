const $ = (id) => document.getElementById(id);
const out = (id) => document.querySelector('[data-testid="' + id + '"]');
$('hover-me').addEventListener('mouseenter', () => { $('tip').hidden = false; });
$('hover-me').addEventListener('mouseleave', () => { $('tip').hidden = true; });
let dbl = 0;
$('dbl').addEventListener('dblclick', () => { dbl += 1; out('dbl-count').textContent = 'Double clicks: ' + dbl; });
$('ctx').addEventListener('contextmenu', (e) => { e.preventDefault(); out('ctx-msg').textContent = 'Right-clicked'; });
$('keys').addEventListener('keydown', (e) => { if (e.key === 'Enter') out('key-msg').textContent = 'Sent: ' + $('keys').value; });
$('delete').addEventListener('click', () => {
  out('dialog-msg').textContent = confirm('Delete this item?') ? 'Item deleted' : 'Delete cancelled';
});
$('file').addEventListener('change', () => { out('file-name').textContent = $('file').files[0] ? 'Chosen: ' + $('file').files[0].name : ''; });
