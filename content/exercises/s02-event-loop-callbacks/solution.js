function getUser(id, callback) {
  const users = { 1: { name: 'ada' }, 2: { name: 'bo' } };
  setTimeout(() => {
    if (users[id]) callback(null, users[id]);
    else callback(new Error('User not found: ' + id));
  }, 5);
}

export function userName(id, callback) {
  getUser(id, (error, user) => {
    if (error) {
      callback(error);
      return;
    }
    callback(null, user.name.toUpperCase());
  });
}
