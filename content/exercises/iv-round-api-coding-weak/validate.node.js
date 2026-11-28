import { test } from 'node:test';
import assert from 'node:assert/strict';
import { run } from './confirm-check.js';
const base = process.env.PRACTICE_URL ?? '';
test('your check passes on a healthy bank', async () => {
    await run(base);
});
test('your check passes a second time, so it does not depend on a fixed starting balance', async () => {
    // run() resets the bank first, but the check must also not use a fixed number such as 795000.
    await run(base);
    await run(base);
});
test('your check is real: it fails against a bank that never takes the money', async () => {
    // The hidden test swaps fetch for a fake bank. Every call works, but the balance never changes.
    const realFetch = globalThis.fetch;
    let failed = false;
    globalThis.fetch = (async (url) => {
        const text = String(url);
        if (text.includes('/login'))
            return new Response(JSON.stringify({ token: 't' }), { status: 200 });
        if (text.includes('/accounts/'))
            return new Response(JSON.stringify({ balanceCents: 800000 }), { status: 200 });
        return new Response(JSON.stringify({ id: 'TRF-0001' }), { status: 200 });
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
    assert.equal(failed, true, 'Your check passed against a bank that never takes the money. After a transfer of 5000 the balance must be 5000 lower. Compare the balance after with the balance before.');
});
