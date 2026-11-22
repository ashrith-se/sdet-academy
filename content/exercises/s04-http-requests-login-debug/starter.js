// Debug mission: this login never works. The URL carries the credentials, which also leaks them into logs.
const base = process.env.PRACTICE_URL;

export async function login(email, password) {
  const res = await fetch(`${base}/api/login?email=${email}&password=${password}`);
  return { status: res.status, body: await res.json() };
}
