import { test } from 'node:test';
import assert from 'node:assert/strict';
import { retry } from './retry.js';
test('a task that works the first time runs once', async () => {
    let calls = 0;
    const answer = await retry(async () => {
        calls++;
        return 'ok';
    }, 3);
    assert.equal(answer, 'ok', 'retry must return the answer of the task.');
    assert.equal(calls, 1, 'The task worked, so it must run only once. It ran ' + calls + ' times. Return as soon as a run works.');
});
test('a task that fails twice and then works is run three times', async () => {
    let calls = 0;
    const answer = await retry(async () => {
        calls++;
        if (calls < 3)
            throw new Error('flaky ' + calls);
        return 'finally';
    }, 3);
    assert.equal(answer, 'finally', 'The third run works, so retry must return its answer. Did you wait for the task with await?');
    assert.equal(calls, 3, 'The task should run 3 times. It ran ' + calls + ' times.');
});
test('when every run fails, the error of the last run is thrown', async () => {
    let calls = 0;
    await assert.rejects(retry(async () => {
        calls++;
        throw new Error('failure ' + calls);
    }, 3), /failure 3/, 'After 3 failed runs retry must throw the LAST error (failure 3), not the first one.');
    assert.equal(calls, 3, 'With attempts 3 the task runs 3 times, not more and not fewer. It ran ' + calls + ' times.');
});
test('the runs happen one after the other', async () => {
    const log = [];
    let calls = 0;
    await retry(async () => {
        const n = ++calls;
        log.push('start ' + n);
        await new Promise((resolve) => setTimeout(resolve, 20));
        log.push('end ' + n);
        if (n < 2)
            throw new Error('again');
        return n;
    }, 2);
    assert.deepEqual(log, ['start 1', 'end 1', 'start 2', 'end 2'], 'A new run must start only after the old run has ended. Use await inside the loop. Log: ' + JSON.stringify(log));
});
test('attempts below 1 is refused with a clear message', async () => {
    await assert.rejects(retry(async () => 'x', 0), /attempts must be at least 1/, 'With 0 attempts the task can never run. Throw an Error with the message "attempts must be at least 1".');
});
test('one attempt means no retry', async () => {
    let calls = 0;
    await assert.rejects(retry(async () => {
        calls++;
        throw new Error('once');
    }, 1), /once/, 'With attempts 1 the failure must be thrown at once.');
    assert.equal(calls, 1, 'The task must run exactly once. It ran ' + calls + ' times.');
});
