export function whereToKeep(need) {
  if (need.sentToServer) return 'cookie';
  if (need.lifetime === 'tab') return 'sessionStorage';
  return 'localStorage';
}
