// ticketStates.js
// Return { from, event, expected } cases for the ticket lifecycle (max 12).
export function cases() {
  return [
    { from: 'open', event: 'start', expected: 'in-progress' },
    // TODO: the other legal moves, then the illegal ones that bugs might allow
  ];
}
