// TODO: split head and body, read the status line, then the headers.
export function parseResponse(raw) {
  return { version: '', status: 0, statusText: '', headers: {}, body: '' };
}
