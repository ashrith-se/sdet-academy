export type HttpMethod = "GET" | "POST" | "DELETE";

export function describeRequest(method: HttpMethod, path: string): string {
  return `${method} ${path}`;
}

let method = "GET";
export const first = describeRequest(method, "/api/me");

const steps = [{ method: "POST", path: "/api/cart" }];
export const second = steps.map((s) => describeRequest(s.method, s.path));

export const third = describeRequest("PUT", "/api/cart/1");
