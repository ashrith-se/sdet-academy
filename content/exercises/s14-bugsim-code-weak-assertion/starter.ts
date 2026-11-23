// Searches the shop for "mug" and checks the answer. It throws an error when the search is wrong.
export async function checkSearch(base: string): Promise<void> {
  const res = await fetch(`${base}/api/products?q=mug`);
  const body = (await res.json()) as { items: { name: string }[] };
  const names = body.items.map((item) => item.name.toLowerCase());

  // 👉 YOUR TURN: this condition is always true. A real search has at least one result,
  // and every result name contains "mug".
  const searchWorks = names.length >= 0;

  if (!searchWorks) {
    throw new Error(`The search for "mug" returned: ${names.join(', ')}`);
  }
}
