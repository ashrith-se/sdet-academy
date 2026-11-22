export type Method = "GET" | "POST";

export type IsString<T> = T extends string ? true : false;
export type ElementOf<T> = T extends (infer E)[] ? E : T;
export type ApiPath = `/api/${string}`;
export type Endpoint = `${Method} ${ApiPath}`;

export function describe(e: Endpoint): string {
  const [method, path] = e.split(" ");
  return `${method} -> ${path}`;
}

// ---- type tests: keep these lines ----
export const yes: IsString<"hi"> = true;
// @ts-expect-error IsString<number> is false, not true
export const no: IsString<number> = true;
export const el: ElementOf<string[]> = "x";
// @ts-expect-error the element type of string[] is string
export const el2: ElementOf<string[]> = 5;
export const e1: Endpoint = "GET /api/users";
// @ts-expect-error the path must start with /api/
export const e2: Endpoint = "GET /users";
// @ts-expect-error PUT is not a Method
export const e3: Endpoint = "PUT /api/users";
