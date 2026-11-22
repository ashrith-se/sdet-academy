export function describeStatus(status) {
  if (status >= 200 && status < 300) return 'ok';
  if (status >= 400 && status < 500) return 'client-error'; // your request was wrong
  // 👉 YOUR TURN: 500 and above means the SERVER failed
  if (status >= 500) return 'client-error';
  return 'other';
}
