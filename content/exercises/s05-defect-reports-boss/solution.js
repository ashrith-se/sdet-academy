export const report = {
  title: 'Failed login shows "Something went wrong" instead of the standard error text',
  environment: { app: 'Practice shop, local build', interface: 'REST API: POST /api/login' },
  stepsToReproduce: [
    'Send POST /api/login with email user@example.test and the WRONG password "not-the-password".',
    'Read the status code and the "error" field of the JSON answer.',
    'Compare the error text with the requirement: "Invalid email or password".',
  ],
  requests: [{ method: 'POST', path: '/api/login', body: { email: 'user@example.test', password: 'not-the-password' } }],
  expected: { status: 401, error: 'Invalid email or password' },
  actual: { status: 401, error: 'Something went wrong' },
  severity: 'minor',
  severityReason: 'Wrong passwords are still refused; only the wording is wrong, so users are confused but not blocked.',
  priority: 'medium',
};
