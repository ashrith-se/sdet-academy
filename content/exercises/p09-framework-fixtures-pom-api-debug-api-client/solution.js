// Failure scenario. File: api/api-client.ts in a real project.
// Tests use this client to talk to the shop. A teammate says: "My test logged in with a wrong password, and nothing went wrong."
// The client hides failures. Find where.

export class ApiError extends Error {
  status;
  path;
  constructor(status, path, message) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
    this.path = path;
  }
}

export class ApiClient {
  baseUrl;
  token;

  constructor(baseUrl) {
    this.baseUrl = baseUrl;
  }

  // Sends one request and returns the JSON answer.
  async send(method, path, body) {
    const headers = { 'content-type': 'application/json' };
    if (this.token) headers.authorization = 'Bearer ' + this.token;
    const res = await fetch(this.baseUrl + path, { method, headers, body: body === undefined ? undefined : JSON.stringify(body) });
    const data = await res.json();
    if (!res.ok) {
      throw new ApiError(res.status, path, `${method} ${path} failed with status ${res.status}: ${data.error ?? 'no message'}`);
    }
    return data;
  }

  async login(email, password) {
    const data = await this.send('POST', '/api/login', { email, password });
    this.token = data.token;
  }

  async product(id) {
    return this.send('GET', '/api/shop/products/' + id);
  }
}
