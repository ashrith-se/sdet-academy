// Mission: ignore stale responses.
export function createSearch(fetcher) {
  return async (query) => {
    return fetcher(query);
  };
}
