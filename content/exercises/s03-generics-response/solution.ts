export interface ApiResponse<T> {
  status: number;
  data: T;
}

export function ok<T>(data: T): ApiResponse<T> {
  return { status: 200, data };
}

export function mapData<T, U>(r: ApiResponse<T>, fn: (value: T) => U): ApiResponse<U> {
  return { status: r.status, data: fn(r.data) };
}

export function longer<T extends { length: number }>(a: T, b: T): T {
  return b.length > a.length ? b : a;
}

// ---- type tests: keep these lines ----
export const names: ApiResponse<string[]> = ok(["ada", "grace"]);
export const count: ApiResponse<number> = mapData(names, (list) => list.length);
export const word: string = longer("hi", "hello");
// @ts-expect-error a string response is not a number response
export const mismatch: ApiResponse<number> = ok("text");
// @ts-expect-error numbers have no length, so longer() must reject them
export const notAllowed = longer(1, 2);
