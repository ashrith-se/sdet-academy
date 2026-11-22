export async function login(baseUrl: string, email: string, password: string): Promise<string> {
  const res = await fetch(`${baseUrl}/api/login`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ email, password }),
  });
  const data: unknown = await res.json();
  if (typeof data === "object" && data !== null && "token" in data && typeof data.token === "string") return data.token;
  throw new Error("login failed");
}

export async function addAll(baseUrl: string, token: string, ids: number[]): Promise<void> {
  await Promise.all(
    ids.map((productId) =>
      fetch(`${baseUrl}/api/cart`, {
        method: "POST",
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
        body: JSON.stringify({ productId, qty: 1 }),
      }),
    ),
  );
}

export async function cartCount(baseUrl: string, token: string): Promise<number> {
  const res = await fetch(`${baseUrl}/api/cart`, { headers: { Authorization: `Bearer ${token}` } });
  const data: unknown = await res.json();
  if (typeof data === "object" && data !== null && "count" in data && typeof data.count === "number") return data.count;
  throw new Error("unexpected cart response");
}
