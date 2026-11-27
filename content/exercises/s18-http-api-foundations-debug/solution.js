// create.js - create a ticket with the API and return what the server answered.
export async function createTicket(baseUrl, token, title) {
  const res = await fetch(`${baseUrl}/api/v1/tickets`, {
    method: 'POST',
    // 👉 YOUR TURN: the server rejects this request. Something is missing in the headers.
    headers: { authorization: `Bearer ${token}`, 'content-type': 'application/json' },
    body: JSON.stringify({ title }),
  });
  const body = await res.json();
  return { status: res.status, location: res.headers.get('location'), body };
}
