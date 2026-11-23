const $ = (id) => document.getElementById(id);
$('load').addEventListener('click', async () => {
  $('error').textContent = '';
  $('table').hidden = true;
  $('spinner').hidden = false;
  const res = await fetch('/api/report');
  $('spinner').hidden = true;
  if (!res.ok) {
    console.error('Report request failed with status ' + res.status);
    $('error').textContent = 'Could not load the report';
    return;
  }
  const data = await res.json();
  $('rows').replaceChildren(...data.rows.map((r) => {
    const tr = document.createElement('tr');
    for (const t of [r.region, String(r.sales)]) { const td = document.createElement('td'); td.textContent = t; tr.appendChild(td); }
    return tr;
  }));
  $('table').hidden = false;
});
