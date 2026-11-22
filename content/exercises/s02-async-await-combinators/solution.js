export async function report(promises) {
  const results = await Promise.allSettled(promises);
  return {
    values: results.filter((r) => r.status === 'fulfilled').map((r) => r.value),
    errors: results.filter((r) => r.status === 'rejected').map((r) => r.reason.message),
  };
}

export function fastest(promises) {
  return Promise.any(promises);
}

export function firstSettled(promises) {
  return Promise.race(promises);
}
