export type NetworkEntry = { method: string; url: string; status: number };

// Returns one text line for each request that failed, like "500 GET /api/report".
export function failedRequests(entries: NetworkEntry[]): string[] {
  return entries
    // 👉 YOUR TURN: a request failed when its status is an error status (400 or more).
    .filter((entry) => entry.status > 500)
    .map((entry) => `${entry.status} ${entry.method} ${entry.url}`);
}
