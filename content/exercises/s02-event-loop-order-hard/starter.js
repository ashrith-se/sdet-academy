export const log = [];

log.push('1');
setTimeout(() => { log.push('timeout 10'); }, 10);
setTimeout(() => {
  log.push('timeout 0');
  Promise.resolve().then(() => log.push('micro in timeout'));
}, 0);
setTimeout(() => log.push('timeout 0 b'), 0);
Promise.resolve()
  .then(() => {
    log.push('then 1');
    queueMicrotask(() => log.push('nested micro'));
  })
  .then(() => log.push('then 2'));
(async () => {
  log.push('async start');
  await null;
  log.push('after await');
})();
log.push('end');

// Your prediction of the final log, in order:
export const prediction = [];
