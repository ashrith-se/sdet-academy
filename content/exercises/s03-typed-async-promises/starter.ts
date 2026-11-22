export async function getPrice(id: number): Promise<number> {
  return id * 2.5;
}

export async function priceLabel(id: number): Promise<string> {
  const p = getPrice(id);
  return `$${p.toFixed(2)}`;
}

export async function firstPrice(ids: number[]): Promise<number> {
  return Promise.all(ids.map(getPrice));
}

// TODO: resolve after ms milliseconds
export function sleep(ms: number): Promise<void> {
  return Promise.resolve();
}

// TODO: reject with Error("timeout") when p takes longer than ms
export function withTimeout<T>(p: Promise<T>, ms: number): Promise<T> {
  return p;
}
