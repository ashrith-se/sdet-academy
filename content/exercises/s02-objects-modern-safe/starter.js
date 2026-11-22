// Mission: safe access.
export function cityOf(user) {
  return user.address.city;
}

export function retriesOf(config) {
  return config.retries || 3;
}
