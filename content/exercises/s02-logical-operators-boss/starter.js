// Two small helpers for an admin page.
//
// canDelete(user): true when EITHER
//   - the user is an admin (user.role === 'admin') AND is not suspended (user.suspended is not true)
//   - OR the user is the owner (user.isOwner is true)
//
// displayName(user): the nickname if it is not empty text, else the name if it is not empty text, else 'guest'.

// 👉 YOUR TURN: replace both `return` lines below with your own one-line answers.
export function canDelete(user) {
  return false;
}

export function displayName(user) {
  return 'guest';
}
