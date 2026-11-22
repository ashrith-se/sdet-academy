async function runOne(test, retries) {
  let attempts = 0;
  let lastError;
  while (attempts <= retries) {
    attempts++;
    try {
      await test.run();
      return { name: test.name, status: 'pass', attempts };
    } catch (error) {
      lastError = error;
    }
  }
  const message = lastError instanceof Error ? lastError.message : String(lastError);
  return { name: test.name, status: 'fail', attempts, error: message };
}

export async function runSuite(tests, options = {}) {
  const { concurrency = 2, retries = 0 } = options ?? {};
  if (!Number.isInteger(concurrency) || concurrency < 1) throw new RangeError('concurrency must be an integer >= 1');
  if (!Number.isInteger(retries) || retries < 0) throw new RangeError('retries must be an integer >= 0');
  const results = new Array(tests.length);
  let next = 0;
  async function worker() {
    while (next < tests.length) {
      const index = next++;
      results[index] = await runOne(tests[index], retries);
    }
  }
  const workers = Array.from({ length: Math.min(concurrency, tests.length) }, worker);
  await Promise.all(workers);
  return results;
}
