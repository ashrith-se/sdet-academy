// Provided helper (do not change): answers LATER, error-first.
function getUser(id, callback) {
  const users = { 1: { name: 'ada' }, 2: { name: 'bo' } };
  setTimeout(() => {
    if (users[id]) callback(null, users[id]);
    else callback(new Error('User not found: ' + id));
  }, 5);
}

// Mission: write userName.
export function userName(id, callback) {
  // TODO
}
