import { describe, expect, it } from 'vitest';
import { ApiError, buildAttemptEvent, buildUrl, classifyRunError, messageFromBody, request } from '../../src/web/api.js';
import { EvidenceEvent } from '../../src/shared/schemas.js';

const resp = (status: number, body?: unknown) => async () =>
  new Response(body === undefined ? null : JSON.stringify(body), { status });

describe('api helpers', () => {
  it('builds urls', () => {
    expect(buildUrl('/exercises/x', { lang: 'ts', y: undefined })).toBe('/api/exercises/x?lang=ts');
    expect(buildUrl('/health')).toBe('/api/health');
  });
  it('extracts error messages', () => {
    expect(messageFromBody({ error: 'busy' }, 'f')).toBe('busy');
    expect(messageFromBody({ error: { message: 'm' } }, 'f')).toBe('m');
    expect(messageFromBody(null, 'f')).toBe('f');
  });
  it('parses json and handles 204', async () => {
    expect(await request('/x', {}, resp(200, { a: 1 }))).toEqual({ a: 1 });
    expect(await request('/x', {}, resp(204))).toBeUndefined();
  });
  it('maps network failure to API-down message', async () => {
    const e = await request('/x', {}, async () => {
      throw new TypeError('fetch failed');
    }).catch((x) => x);
    expect(e).toBeInstanceOf(ApiError);
    expect(e).toMatchObject({ kind: 'network', message: 'API not running - start with npm run dev' });
  });
  it('maps empty proxy 500/502 to API-down, real 500 with body to http', async () => {
    expect(await request('/x', {}, resp(502)).catch((x) => x)).toMatchObject({ kind: 'network' });
    expect(await request('/x', {}, resp(500)).catch((x) => x)).toMatchObject({ kind: 'network' });
    expect(await request('/x', {}, resp(500, { error: 'boom' })).catch((x) => x)).toMatchObject({ kind: 'http', status: 500, message: 'boom' });
  });
  it('sends json bodies', async () => {
    let seen: RequestInit | undefined;
    await request('/x', { method: 'POST', json: { a: 1 } }, async (_u, i) => {
      seen = i;
      return new Response(null, { status: 204 });
    });
    expect(seen?.body).toBe('{"a":1}');
    expect(new Headers(seen?.headers).get('content-type')).toBe('application/json');
  });
  it('classifies run errors', () => {
    expect(classifyRunError(new ApiError('http', 'x', 409)).kind).toBe('busy');
    const u = classifyRunError(new ApiError('http', 'no browser', 503));
    expect(u.kind).toBe('unavailable');
    expect(u.message).toContain('no browser');
    expect(classifyRunError(new ApiError('http', 'bad', 400)).kind).toBe('invalid');
    expect(classifyRunError(new ApiError('network', 'down')).kind).toBe('network');
    expect(classifyRunError(new Error('q')).kind).toBe('other');
  });
  it('builds attempt events that satisfy the shared schema', () => {
    const ev = buildAttemptEvent('ex', 'ts', { status: 'passed', validated: false, durationMs: 12 }, 2, new Date('2026-01-01T00:00:00Z'));
    expect(EvidenceEvent.parse(ev)).toEqual(ev);
    expect(ev).toMatchObject({ type: 'attempt', attempt: { hintsUsed: 2, validated: false, at: '2026-01-01T00:00:00.000Z' } });
  });
});
