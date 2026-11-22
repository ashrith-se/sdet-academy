export type Result<T, E = string> = { ok: true; value: T } | { ok: false; error: E };

export function ok<T>(value: T): Result<T, never> {
  return { ok: true, value };
}

export function err<E>(error: E): Result<never, E> {
  return { ok: false, error };
}

export function mapResult<T, U, E>(r: Result<T, E>, fn: (value: T) => U): Result<U, E> {
  return r.ok ? ok(fn(r.value)) : r;
}

export function unwrapOr<T, E>(r: Result<T, E>, fallback: T): T {
  return r.ok ? r.value : fallback;
}

export function attempt<T>(fn: () => T): Result<T, string> {
  try {
    return ok(fn());
  } catch (e) {
    return err(e instanceof Error ? e.message : String(e));
  }
}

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
