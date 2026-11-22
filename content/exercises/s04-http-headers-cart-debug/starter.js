// Debug mission: two header mistakes. Fix them one at a time and read each response.
const base = process.env.PRACTICE_URL;

export async function addToCart(token, productId, qty) {
  const res = await fetch(`${base}/api/cart`, {
    method: 'POST',
    headers: { authorization: token },
    body: JSON.stringify({ productId, qty }),
  });
  return { status: res.status, body: await res.json() };
}
