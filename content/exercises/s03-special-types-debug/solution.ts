export function readAge(json: string): number {
  const data: unknown = JSON.parse(json);
  if (typeof data !== "object" || data === null || !("age" in data)) {
    throw new Error("age is missing");
  }
  const age = Number(data.age);
  if (Number.isNaN(age)) throw new Error("age must be numeric");
  return age;
}
