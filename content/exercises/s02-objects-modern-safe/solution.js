export function cityOf(user) {
  return user?.address?.city ?? 'unknown';
}

export function retriesOf(config) {
  return config?.retries ?? 3;
}
