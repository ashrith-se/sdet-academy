export async function login(baseUrl: string, email: string, password: string): Promise<string> {
  const res = await fetch(`${baseUrl}/api/login`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ email, password }),
  });
  const data = res.json();
  return data.token;
}

export async function addAll(baseUrl: string, token: string, ids: number[]): Promise<void> {
  ids.forEach(async (productId) => {
    await fetch(`${baseUrl}/api/cart`, {
      method: "POST",
      headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
      body: JSON.stringify({ productId, qty: 1 }),
    });
  });
}

export async function cartCount(baseUrl: string, token: string): Promise<number> {
  const res = await fetch(`${baseUrl}/api/cart`, { headers: { Authorization: token } });
  const data: unknown = await res.json();
  if (typeof data === "object" && data !== null && "count" in data && typeof data.count === "number") return data.count;
  throw new Error("unexpected cart response");
}
