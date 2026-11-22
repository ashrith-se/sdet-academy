export function parseConfig(text: string): { baseUrl: string; retries: number } {
  const data: unknown = JSON.parse(text);
  if (typeof data !== "object" || data === null) throw new Error("config must be an object");
  if (!("baseUrl" in data) || typeof data.baseUrl !== "string" || data.baseUrl === "") {
    throw new Error("baseUrl must be a non-empty string");
  }
  let retries = 1;
  if ("retries" in data) {
    if (typeof data.retries !== "number" || !Number.isInteger(data.retries) || data.retries < 0) {
      throw new Error("retries must be a whole number >= 0");
    }
    retries = data.retries;
  }
  return { baseUrl: data.baseUrl, retries };
}
