(async () => {
  const msg = document.getElementById('msg');
  const res = await fetch('/api/admin/users');
  if (!res.ok) {
    msg.setAttribute('role', 'alert');
    msg.textContent = res.status === 401 ? 'Please sign in first' : 'Access denied: admins only';
    return;
  }
  const data = await res.json();
  document.getElementById('users-table').hidden = false;
  document.getElementById('users').replaceChildren(...data.users.map((u) => {
    const tr = document.createElement('tr');
    for (const t of [u.email, u.role]) { const td = document.createElement('td'); td.textContent = t; tr.appendChild(td); }
    return tr;
  }));
})();
