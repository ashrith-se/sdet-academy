export function describeStatus(code) {
  switch (Math.floor(code / 100)) {
    case 1: return { family: 'informational', fault: 'nobody' };
    case 2: return { family: 'success', fault: 'nobody' };
    case 3: return { family: 'redirect', fault: 'nobody' };
    case 4: return { family: 'client error', fault: 'client' };
    case 5: return { family: 'server error', fault: 'server' };
    default: return { family: 'unknown', fault: 'nobody' };
  }
}

const PHRASES = {
  200: 'OK', 201: 'Created', 204: 'No Content', 301: 'Moved Permanently', 302: 'Found',
  400: 'Bad Request', 401: 'Unauthorized', 403: 'Forbidden', 404: 'Not Found', 409: 'Conflict',
  429: 'Too Many Requests', 500: 'Internal Server Error', 503: 'Service Unavailable',
};

export function reason(code) {
  return PHRASES[code] ?? 'Unknown';
}
