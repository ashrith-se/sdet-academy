const $ = (id) => document.getElementById(id);
$('signup-form').addEventListener('submit', async (e) => {
  e.preventDefault();
  $('errors').replaceChildren();
  $('done').textContent = '';
  const body = {
    name: $('name').value,
    email: $('semail').value,
    country: $('country').value,
    plan: document.querySelector('input[name="plan"]:checked').value,
    newsletter: $('newsletter').checked,
    terms: $('terms').checked,
    bio: $('bio').value,
  };
  const res = await fetch('/api/signup', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(body) });
  const data = await res.json();
  if (!res.ok) {
    $('errors').replaceChildren(...Object.values(data.errors).map((t) => {
      const li = document.createElement('li');
      li.setAttribute('role', 'alert');
      li.textContent = t;
      return li;
    }));
    return;
  }
  $('done').textContent = 'Account created: ' + data.id + ' (' + data.plan + ' plan)';
});
