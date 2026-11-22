const NEXT = {
  new: ['assigned', 'rejected', 'duplicate', 'deferred'],
  assigned: ['in-progress', 'deferred'],
  'in-progress': ['fixed'],
  fixed: ['retest'],
  retest: ['closed', 'reopened'],
  reopened: ['assigned'],
  deferred: ['assigned'],
  closed: [],
  rejected: [],
  duplicate: [],
};

export function canMove(from, to) {
  return Object.hasOwn(NEXT, from) && NEXT[from].includes(to);
}
