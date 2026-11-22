// lifecycle.js
const NEXT = {
  new: ['assigned', 'rejected', 'duplicate', 'deferred'],
  assigned: ['in-progress', 'deferred'],
  'in-progress': ['fixed'],
  fixed: ['retest', 'closed'],
  retest: ['closed'],
  reopened: ['assigned'],
  deferred: ['assigned'],
  closed: ['in-progress'],
  rejected: [],
  duplicate: [],
};

export function canMove(from, to) {
  return NEXT[from].includes(to);
}
