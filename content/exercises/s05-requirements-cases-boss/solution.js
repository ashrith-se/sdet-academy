const LOGIN = '/api/login';
export function cases() {
  return [
    {
      title: 'valid credentials are accepted and return a token',
      type: 'positive',
      request: { method: 'POST', path: LOGIN, body: { email: 'user@example.test', password: 'Password123!' } },
      expected: { status: 200, hasToken: true },
    },
    {
      title: 'wrong password is rejected with the standard message',
      type: 'negative',
      request: { method: 'POST', path: LOGIN, body: { email: 'user@example.test', password: 'wrong-password' } },
      expected: { status: 401, error: 'Invalid email or password' },
    },
    {
      title: 'unknown email is rejected with the same message',
      type: 'negative',
      request: { method: 'POST', path: LOGIN, body: { email: 'nobody@example.test', password: 'Password123!' } },
      expected: { status: 401, error: 'Invalid email or password' },
    },
    {
      title: 'empty password is rejected',
      type: 'boundary',
      request: { method: 'POST', path: LOGIN, body: { email: 'user@example.test', password: '' } },
      expected: { status: 401, error: 'Invalid email or password' },
    },
  ];
}
