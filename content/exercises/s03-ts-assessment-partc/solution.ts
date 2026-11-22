export class Registry<T extends { id: string }> {
  private readonly items: Map<string, T>;

  constructor() {
    this.items = new Map<string, T>();
  }

  add(item: T): void {
    if (this.items.has(item.id)) throw new Error(`duplicate id: ${item.id}`);
    this.items.set(item.id, item);
  }

  get(id: string): T | undefined {
    return this.items.get(id);
  }

  update(id: string, patch: Partial<Omit<T, "id">>): T {
    const current = this.items.get(id);
    if (current === undefined) throw new Error(`unknown id: ${id}`);
    const next = { ...current, ...patch };
    this.items.set(id, next);
    return next;
  }

  all(): readonly T[] {
    return [...this.items.values()];
  }

  pluck<K extends keyof T>(key: K): T[K][] {
    return [...this.items.values()].map((item) => item[key]);
  }
}

// ---- type tests: keep these lines (never executed) ----
export function neverRuns(): void {
  const r = new Registry<{ id: string; name: string }>();
  r.add({ id: "1", name: "a" });
  const names: string[] = r.pluck("name");
  console.log(names);
  // @ts-expect-error the id can never be patched
  r.update("1", { id: "2" });
  // @ts-expect-error wrong field type
  r.update("1", { name: 5 });
  // @ts-expect-error the items map is private
  r.items;
  // @ts-expect-error items need an id
  new Registry<{ name: string }>();
}
