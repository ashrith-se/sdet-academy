import { test } from 'node:test';
import assert from 'node:assert/strict';
import { run } from './limit-check.js';
const base = process.env.PRACTICE_URL ?? '';
test('your checks pass on a healthy bank', async () => {
    await run(base);
});
test('your checks pass again on the second run, with no help from the first run', async () => {
    await run(base);
});
test('your checks are real: they fail against a bank that answers 201 to everything', async () => {
    // The hidden test swaps fetch for a fake bank with no limit. A real check must notice.
    const realFetch = globalThis.fetch;
    let failed = false;
    globalThis.fetch = (async (url) => {
        const text = String(url);
        if (text.includes('/login'))
            return new Response(JSON.stringify({ token: 't' }), { status: 200 });
        return new Response(JSON.stringify({ id: 'TRF-0001' }), { status: 201 });
    });
    try {
        await run(base);
    }
    catch {
        failed = true;
    }
    finally {
        globalThis.fetch = realFetch;
    }
    assert.equal(failed, true, 'Your checks passed against a fake bank with no daily limit. One cent over the limit must be refused with 409, so a check on the status must fail there.');
});
