// repeat.js - send the same request two times and read both answers.
// A ticket is a resource. Its address is /api/v1/tickets/1001.
// This request replaces the whole ticket with the data in TICKET.
const TICKET = { title: 'Cannot reset password', status: 'open', priority: 'high', tags: ['account', 'login'] };

async function login(baseUrl) {
  const res = await fetch(`${baseUrl}/api/login`, {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify({ email: 'user@example.test', password: 'Password123!' }),
  });
  const data = await res.json();
  return data.token;
}

export async function sendTwice(baseUrl) {
  const token = await login(baseUrl);
  const statuses = [];
  for (let i = 0; i < 2; i++) {
    const res = await fetch(`${baseUrl}/api/v1/tickets/1001`, {
      // 👉 YOUR TURN: replace TODO with the method that replaces a whole resource (it has three letters).
      method: 'TODO',
      headers: { authorization: `Bearer ${token}`, 'content-type': 'application/json' },
      body: JSON.stringify(TICKET),
    });
    statuses.push(res.status);
  }
  return statuses;
}
