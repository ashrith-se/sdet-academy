const $ = (id) => document.getElementById(id);
const theme = localStorage.getItem('theme') || 'light';
$('theme').value = theme;
document.documentElement.dataset.theme = theme;
$('theme').addEventListener('change', () => {
  localStorage.setItem('theme', $('theme').value);
  document.documentElement.dataset.theme = $('theme').value;
  $('saved').textContent = 'Theme saved';
});
$('accept-cookies').addEventListener('click', () => {
  document.cookie = 'consent=yes; Path=/; SameSite=Lax';
  $('saved').textContent = 'Cookies accepted';
});
$('logout').addEventListener('click', async () => {
  await fetch('/api/logout', { method: 'POST' });
  sessionStorage.removeItem('token');
  location.href = '/login.html';
});
(async () => {
  const res = await fetch('/api/me');
  if (!res.ok) {
    $('who').textContent = 'You are not signed in';
    $('who').setAttribute('role', 'alert');
    return;
  }
  const me = await res.json();
  $('who').textContent = 'Signed in as ' + me.email;
  $('role').textContent = 'Role: ' + me.role;
  if (me.role === 'admin') $('admin-link').hidden = false;
})();
