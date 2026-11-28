import { test } from 'node:test';
import assert from 'node:assert/strict';
import { run } from './rules-check.js';
const base = process.env.PRACTICE_URL ?? '';
test('your checks pass on a healthy bank', async () => {
    await run(base);
});
test('your checks pass again on a second run', async () => {
    await run(base);
});
test('your checks are real: a wrong expectation would make run fail', async () => {
    // The hidden test replaces fetch with a copy that always answers 200. A real check must notice.
    const realFetch = globalThis.fetch;
    let failed = false;
    globalThis.fetch = (async (url, init) => {
        const text = String(url);
        if (text.includes('/login'))
            return new Response(JSON.stringify({ token: 't' }), { status: 200 });
        if (text.includes('/__reset'))
            return new Response('{}', { status: 200 });
        void init;
        return new Response(JSON.stringify({ id: 'TRF-0001', total: 0, code: 'OK' }), { status: 200 });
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
    assert.equal(failed, true, 'Your checks passed against a fake bank that answers 200 to everything. A check that cannot fail is not a check. Make sure every rule has an assert with the expected value.');
});
