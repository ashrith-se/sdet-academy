export function createBuilder<T>(defaults: T): (overrides?: Partial<T>) => T {
  return (overrides = {}) => ({ ...defaults, ...overrides });
}

export function buildMany<T>(build: (overrides?: Partial<T>) => T, count: number, vary: (index: number) => Partial<T>): T[] {
  return Array.from({ length: count }, (_, i) => build(vary(i)));
}

export function pluckAll<T, K extends keyof T>(items: T[], key: K): T[K][] {
  return items.map((item) => item[key]);
}

export function indexBy<T, K extends keyof T>(items: T[], key: K): Record<string, T> {
  const out: Record<string, T> = {};
  for (const item of items) out[String(item[key])] = item;
  return out;
}

// ---- type tests: keep these lines ----
interface Product { id: number; name: string; price: number }
const buildProduct = createBuilder<Product>({ id: 0, name: "Item", price: 1 });
export const p: Product = buildProduct({ price: 5 });
export const many: Product[] = buildMany(buildProduct, 3, (i) => ({ id: i }));
export const names: string[] = pluckAll(many, "name");
export const byId: Record<string, Product> = indexBy(many, "id");
// @ts-expect-error "title" is not a Product field
buildProduct({ title: "x" });
// @ts-expect-error pluckAll only accepts real keys
pluckAll(many, "title");
// @ts-expect-error price is a number, so a string override is rejected
buildProduct({ price: "free" });
