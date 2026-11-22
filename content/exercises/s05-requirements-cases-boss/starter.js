// loginCases.js
// Each case: { title, type: 'positive'|'negative'|'boundary', request: { method, path, body }, expected: { status, ... } }
export function cases() {
  return [
    {
      title: 'valid credentials are accepted',
      type: 'positive',
      request: { method: 'POST', path: '/api/login', body: { email: 'user@example.test', password: 'Password123!' } },
      expected: { status: 200 },
    },
    // TODO: negative cases with the exact expected error text
  ];
}
