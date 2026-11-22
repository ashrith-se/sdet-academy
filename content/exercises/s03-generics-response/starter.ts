// TODO 1: make ApiResponse generic (it needs a type parameter)
export interface ApiResponse {
  status: number;
  data: unknown;
}

// TODO 2-4: write ok, mapData and longer (generic!)
export function ok(data: unknown): ApiResponse {
  return { status: 200, data };
}

export function mapData(r: ApiResponse, fn: (value: unknown) => unknown): ApiResponse {
  return r;
}

export function longer(a: { length: number }, b: { length: number }): { length: number } {
  return a;
}

// ---- type tests: keep these lines ----
export const names: ApiResponse<string[]> = ok(["ada", "grace"]);
export const count: ApiResponse<number> = mapData(names, (list) => list.length);
export const word: string = longer("hi", "hello");
// @ts-expect-error a string response is not a number response
export const mismatch: ApiResponse<number> = ok("text");
// @ts-expect-error numbers have no length, so longer() must reject them
export const notAllowed = longer(1, 2);
