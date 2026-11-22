export function timeoutAfter(promise, ms) {
  let id;
  const timeout = new Promise((_, reject) => {
    id = setTimeout(() => reject(new Error(`Timed out after ${ms}ms`)), ms);
  });
  return Promise.race([promise, timeout]).finally(() => clearTimeout(id));
}

export function runInSequence(tasks) {
  return tasks.reduce(
    (chain, task) => chain.then((results) => Promise.resolve(task()).then((r) => [...results, r])),
    Promise.resolve([]),
  );
}
