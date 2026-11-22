export async function getProductNames(baseUrl, q = '') {
  const url = new URL('/api/products', baseUrl);
  url.searchParams.set('pageSize', '5');
  url.searchParams.set('q', q);
  const res = await fetch(url);
  const data = await res.json();
  return data.items.map((p) => p.name);
}
