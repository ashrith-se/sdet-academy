// Symptom: TypeError: res.json is not a function
export async function getProductNames(baseUrl, q = '') {
  const url = new URL('/api/products', baseUrl);
  url.searchParams.set('pageSize', '5');
  url.searchParams.set('q', q);
  const res = fetch(url);
  const data = res.json();
  return data.items.map((p) => p.name);
}
