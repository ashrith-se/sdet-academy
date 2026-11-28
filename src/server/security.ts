import type { NextFunction, Request, Response } from 'express';

/**
 * DNS-rebinding and cross-site protection for a local-only server.
 *
 * Binding to 127.0.0.1 is not enough: a hostile web page can point its own domain at 127.0.0.1 after the first lookup, and the browser then
 * treats the local API as "same origin" with that page. The page could call POST /api/run and run code as the user.
 * The browser always sends the real host name in the Host header (and an Origin header on cross-origin and POST requests), so we refuse
 * any request whose Host or Origin is not a loopback name. Requests from tools such as curl or Node fetch carry a loopback Host and no Origin.
 */
const LOOPBACK = new Set(['127.0.0.1', 'localhost', '[::1]']);

/** Host name part of a Host header value or an origin URL ('127.0.0.1:4310' -> '127.0.0.1'); null when it cannot be read. */
export function hostnameOf(value: string | undefined, isOrigin = false): string | null {
  if (!value) return null;
  try {
    const url = new URL(isOrigin ? value : `http://${value}`);
    return url.hostname.toLowerCase().replace(/^(?!\[)(.*:.*)$/, '[$1]'); // keep IPv6 in bracket form
  } catch {
    return null;
  }
}

export function isLoopbackHost(hostHeader: string | undefined): boolean {
  const h = hostnameOf(hostHeader);
  return h !== null && LOOPBACK.has(h);
}

export function isLoopbackOrigin(origin: string | undefined): boolean {
  if (origin === undefined) return true; // no Origin header: not a browser cross-site request
  if (origin === 'null') return false; // sandboxed or file pages
  const h = hostnameOf(origin, true);
  return h !== null && LOOPBACK.has(h);
}

export function localOnly(req: Request, res: Response, next: NextFunction): void {
  if (!isLoopbackHost(req.headers.host)) {
    res.status(403).json({ error: 'Blocked: this server only answers requests addressed to 127.0.0.1 or localhost.' });
    return;
  }
  if (!isLoopbackOrigin(req.headers.origin)) {
    res.status(403).json({ error: 'Blocked: this server does not accept requests from other websites.' });
    return;
  }
  next();
}

/** Host check only (no Origin check): for the practice app, whose CORS lab must be able to see foreign Origin headers. */
export function localHostOnly(req: Request, res: Response, next: NextFunction): void {
  if (!isLoopbackHost(req.headers.host)) {
    res.status(403).json({ error: 'Blocked: this server only answers requests addressed to 127.0.0.1 or localhost.' });
    return;
  }
  next();
}

/** Last middleware: always answer errors as short JSON, never with a stack trace or file paths. */
export function jsonErrorHandler(err: unknown, _req: Request, res: Response, next: NextFunction): void {
  if (res.headersSent) return next(err);
  const e = err as { status?: number; statusCode?: number; type?: string };
  const status = e.status ?? e.statusCode;
  if (typeof status === 'number' && status >= 400 && status < 500) {
    const message = e.type === 'entity.parse.failed' ? 'Malformed JSON body' : e.type === 'entity.too.large' ? 'Request body is too large' : 'Bad request';
    res.status(status).json({ error: message });
    return;
  }
  console.error('request failed', err);
  res.status(500).json({ error: 'internal error' });
}
