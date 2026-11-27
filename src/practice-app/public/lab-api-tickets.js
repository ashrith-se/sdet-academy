const rows = document.getElementById('rows');
const message = document.getElementById('message');
const count = document.getElementById('count');
const who = document.querySelector('[data-testid="who"]');

function say(text, role) {
  message.replaceChildren();
  const p = document.createElement('p');
  p.setAttribute('role', role);
  p.textContent = text;
  message.appendChild(p);
}

async function load() {
  const me = await fetch('/api/me');
  if (!me.ok) {
    who.textContent = 'You are not signed in. Please sign in first.';
    const a = document.createElement('a');
    a.href = '/login.html';
    a.textContent = ' Go to the sign in page';
    who.appendChild(a);
    rows.replaceChildren();
    count.textContent = '';
    return;
  }
  const user = await me.json();
  who.textContent = 'Signed in as ' + user.email;
  const res = await fetch('/api/v1/tickets?pageSize=50');
  if (!res.ok) {
    say('Could not load the tickets.', 'alert');
    return;
  }
  const data = await res.json();
  count.textContent = data.total + ' tickets';
  rows.replaceChildren();
  for (const t of data.items) {
    const tr = document.createElement('tr');
    tr.setAttribute('data-testid', 'ticket-row-' + t.id);
    for (const v of [t.id, t.title, t.status, t.priority]) {
      const td = document.createElement('td');
      td.textContent = String(v);
      tr.appendChild(td);
    }
    const act = document.createElement('td');
    const del = document.createElement('button');
    del.type = 'button';
    del.className = 'btn';
    del.textContent = 'Delete';
    del.setAttribute('aria-label', 'Delete ticket ' + t.id);
    del.addEventListener('click', async () => {
      const r = await fetch('/api/v1/tickets/' + t.id, { method: 'DELETE' });
      if (r.status === 204) say('Ticket ' + t.id + ' was deleted.', 'status');
      else say('Could not delete ticket ' + t.id + '.', 'alert');
      await load();
    });
    act.appendChild(del);
    tr.appendChild(act);
    rows.appendChild(tr);
  }
}

document.getElementById('ticket-form').addEventListener('submit', async (e) => {
  e.preventDefault();
  const res = await fetch('/api/v1/tickets', {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify({ title: document.getElementById('title').value, priority: document.getElementById('priority').value }),
  });
  const data = await res.json();
  if (res.ok) {
    say('Ticket ' + data.id + ' was created.', 'status');
    document.getElementById('title').value = '';
  } else if (data.fields && data.fields.title) {
    say(data.fields.title, 'alert');
  } else {
    say(data.error || data.message || 'Could not create the ticket.', 'alert');
  }
  await load();
});
document.getElementById('refresh').addEventListener('click', load);
load();
