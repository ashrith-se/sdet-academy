// Debug mission: this cookie is missing its protective attributes and its encoding.
export function makeSessionCookie(token) {
  return `session=${token}`;
}
