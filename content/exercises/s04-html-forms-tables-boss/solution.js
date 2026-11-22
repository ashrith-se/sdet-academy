const esc = (v) => String(v).replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;');

export function renderList(items, ordered = false) {
  const t = ordered ? 'ol' : 'ul';
  return `<${t}>${items.map((i) => `<li>${esc(i)}</li>`).join('')}</${t}>`;
}

export function renderTable(headers, rows) {
  const head = `<tr>${headers.map((h) => `<th scope="col">${esc(h)}</th>`).join('')}</tr>`;
  const body = rows.map((r) => `<tr>${r.map((c) => `<td>${esc(c)}</td>`).join('')}</tr>`).join('');
  return `<table><thead>${head}</thead><tbody>${body}</tbody></table>`;
}
