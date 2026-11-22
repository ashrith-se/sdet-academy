export const baseUrl = "http://localhost:4320";
export let retries = 3;

// TODO 1: add type annotations to the parameters and the return type.
export function buildUrl(path, query) {
  return query ? `${baseUrl}${path}?${query}` : `${baseUrl}${path}`;
}

// TODO 2: retries was inferred as number. Make it 5 (a number).
retries = "three";
