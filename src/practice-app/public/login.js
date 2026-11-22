const flagsPromise = fetch('/api/flags').then((r) => r.json()).catch(() => ({ mutants: [] }));
const result = document.getElementById('result');
document.getElementById('login-form').addEventListener('submit', async (e) => {
  e.preventDefault();
  const flags = await flagsPromise;
  const email = document.getElementById('email').value;
  const password = document.getElementById('password').value;
  result.replaceChildren();
  const res = await fetch('/api/login', {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify({ email, password }),
  });
  const data = await res.json();
  const p = document.createElement('p');
  if (res.ok) {
    sessionStorage.setItem('token', data.token);
    if (flags.mutants.includes('login-no-success-message')) return;
    p.setAttribute('role', 'status');
    p.textContent = 'Welcome, ' + email;
  } else {
    p.setAttribute('role', 'alert');
    p.textContent = data.error;
  }
  result.appendChild(p);
});
