const base = process.env.PRACTICE_URL;

export async function peek() {
  const res = await fetch(`${base}/api/products?pageSize=2`);
  const body = await res.json();
  return {
    status: res.status,
    contentType: res.headers.get('content-type'),
    cacheControl: res.headers.get('cache-control'),
    itemCount: body.items.length,
    total: body.total,
    firstName: body.items[0].name,
  };
}
