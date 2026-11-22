// Boss challenge. The type tests at the bottom must still compile (and prove you did not use any).
export type Result<T, E = string> = { ok: true; value: T } | { ok: false; error: E };

// TODO: ok, err, mapResult, unwrapOr, attempt

// ---- type tests: keep these lines ----
const r1: Result<number> = ok(5);
const r2: Result<string> = mapResult(r1, (n) => String(n));
const n1: number = unwrapOr(r1, 0);
const r3: Result<number, string> = attempt(() => 42);
// @ts-expect-error a Result<number> is not a Result<string>
const bad: Result<string> = ok(5);
// @ts-expect-error the fallback must be the same type as the value
const bad2 = unwrapOr(r1, "zero");
export const typeTests = [r1, r2, n1, r3, bad, bad2];
