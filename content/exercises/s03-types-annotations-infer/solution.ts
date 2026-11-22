export const baseUrl = "http://localhost:4320";
export let retries = 3;

export function buildUrl(path: string, query: string): string {
  return query ? `${baseUrl}${path}?${query}` : `${baseUrl}${path}`;
}

retries = 5;
