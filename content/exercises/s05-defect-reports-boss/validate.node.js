import { test } from 'node:test';
import assert from 'node:assert/strict';
import { report } from './report.js';
const BASE = process.env.PRACTICE_URL;
// Replays the report's machine-readable `requests` against the real shop (optionally with a planted bug on).
// After a login that returns a token, later requests automatically send it. Returns the LAST answer: { status, ...jsonBodyFields }.
async function replay(requests, bug) {
  let token;
  let last;
  for (const r of requests) {
    const headers = {};
    if (r.body !== undefined) headers['content-type'] = 'application/json';
    if (token) headers.authorization = 'Bearer ' + token;
    if (bug) headers['x-mutant'] = bug;
    const res = await fetch(BASE + r.path, { method: r.method ?? 'GET', headers, body: r.body === undefined ? undefined : JSON.stringify(r.body) });
    const body = await res.json().catch(() => null);
    if (body && typeof body.token === 'string') token = body.token;
    last = { status: res.status, ...(body && typeof body === 'object' && !Array.isArray(body) ? body : {}) };
  }
  return last;
}
function mismatches(want, got) {
  return Object.entries(want).filter(([k, v]) => got[k] !== v).map(([k, v]) => k + ' should be ' + JSON.stringify(v) + ' but was ' + JSON.stringify(got[k]));
}
// Checks everything about a report except the replay. allow = { severity: [...], priority: [...] }
function checkStructure(report, allow) {
  assert.equal(typeof report, 'object', 'report must be an object.');
  assert.ok(typeof report.title === 'string' && report.title.trim().length >= 20 && report.title.trim().length <= 100, 'The title must say WHAT is wrong and WHERE in 20 to 100 characters (you have ' + String(report.title ?? '').trim().length + '). "Search broken" is too vague.');
  const env = report.environment;
  assert.ok(env && typeof env === 'object' && Object.values(env).filter((v) => typeof v === 'string' && v.trim().length > 1).length >= 2, 'environment needs at least two filled-in text fields, for example { app: "...", interface: "..." }: a developer must know where you saw it.');
  const steps = report.stepsToReproduce;
  assert.ok(Array.isArray(steps) && steps.length >= 3, 'stepsToReproduce needs at least 3 numbered steps a stranger could follow (you have ' + (Array.isArray(steps) ? steps.length : 0) + ').');
  assert.ok(steps.every((s) => typeof s === 'string' && s.trim().length >= 15), 'Every step needs at least 15 characters: a real action with its data, not "do stuff".');
  assert.equal(new Set(steps).size, steps.length, 'Two steps are identical. Each step should be a different action.');
  assert.ok(Array.isArray(report.requests) && report.requests.length >= 1 && report.requests.every((r) => r && typeof r.path === 'string' && r.path.startsWith('/')), 'requests must be a list of { method, path, body? } that a robot can replay.');
  assert.ok(report.expected && typeof report.expected.status === 'number', 'expected must say what SHOULD happen, including a numeric status.');
  assert.ok(report.actual && typeof report.actual.status === 'number', 'actual must say what DID happen, including a numeric status.');
  assert.notDeepEqual(report.expected, report.actual, 'expected and actual are identical: then there is no defect to report.');
  assert.ok(Object.keys(report.expected).length >= 2 && Object.keys(report.actual).length >= 2, 'expected and actual must include the field that is wrong (not only the status): that is the evidence.');
  assert.ok(allow.severity.includes(report.severity), 'severity must be one of: ' + allow.severity.join(', ') + ' (you wrote "' + report.severity + '"). Think about the technical impact only.');
  assert.ok(allow.priority.includes(report.priority), 'priority must be one of: ' + allow.priority.join(', ') + ' (you wrote "' + report.priority + '").');
  assert.ok(typeof report.severityReason === 'string' && report.severityReason.trim().length >= 20, 'severityReason: one honest sentence (20+ characters) explaining why you chose that severity.');
}


test('the report is complete and well written', () => {
  checkStructure(report, { severity: ['minor', 'trivial'], priority: ['high', 'medium', 'low'] });
});
test('on the healthy shop the requests give your EXPECTED result', async () => {
  const got = await replay(report.requests);
  assert.deepEqual(mismatches(report.expected, got), [], 'Replaying your requests on the healthy shop does not give your "expected". Check the exact error text from the requirement.');
});
test('with the bug switched on the requests give your ACTUAL result (reproducible)', async () => {
  const got = await replay(report.requests, 'login-wrong-error-text');
  assert.deepEqual(mismatches(report.actual, got), [], 'Replaying your requests against the buggy shop does not give your "actual". Is your failing login request really wrong, and is the wrong text exact?');
});
