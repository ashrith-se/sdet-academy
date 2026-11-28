export function canDelete(user) {
  return (user.role === 'admin' && user.suspended !== true) || user.isOwner === true;
}

export function displayName(user) {
  return user.nickname || user.name || 'guest';
}
