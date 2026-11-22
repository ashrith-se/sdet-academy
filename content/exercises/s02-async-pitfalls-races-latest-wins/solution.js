export function createSearch(fetcher) {
  let latest = 0;
  return async (query) => {
    const mine = ++latest;
    const results = await fetcher(query);
    return mine === latest ? results : null;
  };
}
