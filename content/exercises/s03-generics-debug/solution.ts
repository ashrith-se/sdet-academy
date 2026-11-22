export function longest<T extends { length: number }>(a: T, b: T): T {
  return a.length >= b.length ? a : b;
}

export function createStack<T>() {
  const items: T[] = [];
  return {
    push(item: T): void {
      items.push(item);
    },
    pop(): T | undefined {
      return items.pop();
    },
    size(): number {
      return items.length;
    },
  };
}

export const nums = createStack<number>();
nums.push(7);
