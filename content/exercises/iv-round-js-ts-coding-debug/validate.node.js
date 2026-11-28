import { test } from 'node:test';
import assert from 'node:assert/strict';
import { loadAll } from './load-all.js';
const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));
const names = { 1: 'Mug', 2: 'Poster', 3: 'Cable' };
test('the names come back after the loading is finished', async () => {
    const result = await loadAll([1, 2, 3], async (id) => {
        await sleep(20);
        return names[id];
    });
    assert.deepEqual(result, ['Mug', 'Poster', 'Cable'], 'You got ' + JSON.stringify(result) + '. The function returned before the loads finished. forEach does not wait for an async callback. Return something that waits for ALL the loads.');
});
test('the order of the names follows the order of the ids, even when the first load is slowest', async () => {
    const result = await loadAll([1, 2, 3], async (id) => {
        await sleep(id === 1 ? 120 : 10);
        return names[id];
    });
    assert.deepEqual(result, ['Mug', 'Poster', 'Cable'], 'The answer must follow the order of the ids. Pushing in the order the loads finish gives the wrong order. Promise.all keeps the order for you.');
});
test('an empty list of ids gives an empty list', async () => {
    assert.deepEqual(await loadAll([], async () => 'x'), [], 'No ids means no names.');
});
test('the loads run at the same time, not one after the other', async () => {
    const started = Date.now();
    await loadAll([1, 2, 3, 4], async () => {
        await sleep(150);
        return 'x';
    });
    const took = Date.now() - started;
    assert.ok(took < 400, 'Four loads of 150 ms took ' + took + ' ms. They should run together and take about 150 ms. Do not use await inside a for loop here.');
});
test('when one load fails, the whole call fails', async () => {
    await assert.rejects(loadAll([1, 2], async (id) => {
        if (id === 2)
            throw new Error('product 2 is missing');
        return 'Mug';
    }), /product 2 is missing/, 'A failed load must make loadAll fail with the same error. Do not hide it.');
});
