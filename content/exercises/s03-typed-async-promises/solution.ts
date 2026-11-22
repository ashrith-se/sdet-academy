export async function getPrice(id: number): Promise<number> {
  return id * 2.5;
}

export async function priceLabel(id: number): Promise<string> {
  const p = await getPrice(id);
  return `$${p.toFixed(2)}`;
}

export async function firstPrice(ids: number[]): Promise<number> {
  const prices = await Promise.all(ids.map(getPrice));
  return prices.length > 0 ? prices[0] : 0;
}

export function sleep(ms: number): Promise<void> {
  return new Promise<void>((resolve) => setTimeout(resolve, ms));
}

export function withTimeout<T>(p: Promise<T>, ms: number): Promise<T> {
  return new Promise<T>((resolve, reject) => {
    const timer = setTimeout(() => reject(new Error("timeout")), ms);
    p.then(
      (value) => {
        clearTimeout(timer);
        resolve(value);
      },
      (error) => {
        clearTimeout(timer);
        reject(error);
      },
    );
  });
}
