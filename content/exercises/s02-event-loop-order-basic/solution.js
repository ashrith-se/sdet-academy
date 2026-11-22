export const log = [];

log.push('start');
setTimeout(() => log.push('timeout'), 0);
Promise.resolve().then(() => log.push('promise'));
log.push('end');

export const prediction = ['start', 'end', 'promise', 'timeout'];
