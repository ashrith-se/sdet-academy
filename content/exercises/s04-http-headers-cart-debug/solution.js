const base = process.env.PRACTICE_URL;

export async function addToCart(token, productId, qty) {
  const res = await fetch(`${base}/api/cart`, {
    method: 'POST',
    headers: { 'content-type': 'application/json', authorization: `Bearer ${token}` },
    body: JSON.stringify({ productId, qty }),
  });
  return { status: res.status, body: await res.json() };
}
