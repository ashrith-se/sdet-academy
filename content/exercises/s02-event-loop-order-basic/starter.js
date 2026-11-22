export const log = [];

log.push('start');
setTimeout(() => log.push('timeout'), 0);
Promise.resolve().then(() => log.push('promise'));
log.push('end');

// Your prediction of the final log, in order:
export const prediction = [];
