// basic-auth.ts - build the header for HTTP Basic authentication.
// Example: user "tester" and password "secret" give the header value
//   Basic dGVzdGVyOnNlY3JldA==
// The text after "Basic " is "username:password" written in base64.
// Base64 turns any text into letters, digits, + and /.

export function basicAuthHeader(username: string, password: string): string {
  const pair = `${username}:${password}`;
  // 👉 YOUR TURN: the server rejects this header. The encoding name is wrong. Fix it.
  const encoded = Buffer.from(pair).toString('base64');
  return `Basic ${encoded}`;
}
