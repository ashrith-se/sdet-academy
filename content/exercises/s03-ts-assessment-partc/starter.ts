// Part C: write the generic Registry class.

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
