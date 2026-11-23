export type NetworkEntry = { method: string; url: string; status: number };

// Returns one text line for each request that failed, like "500 GET /api/report".
export function failedRequests(entries: NetworkEntry[]): string[] {
  return entries
    .filter((entry) => entry.status >= 400)
    .map((entry) => `${entry.status} ${entry.method} ${entry.url}`);
}
