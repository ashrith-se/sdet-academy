// Round task 2: load many products at the same time and return the names in the same order as the ids.
// `load(id)` is a function that returns a Promise. It gives the name of one product.
export async function loadAll(ids: number[], load: (id: number) => Promise<string>): Promise<string[]> {
  return Promise.all(ids.map((id) => load(id)));
}
