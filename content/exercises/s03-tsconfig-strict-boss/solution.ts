function isObject(x: unknown): x is Record<string, unknown> {
  return typeof x === "object" && x !== null && !Array.isArray(x);
}

export function auditTsconfig(text: string): string[] {
  let data: unknown;
  try {
    data = JSON.parse(text);
  } catch {
    return ["invalid JSON"];
  }
  if (!isObject(data) || !isObject(data.compilerOptions)) return ["missing compilerOptions"];
  const opts = data.compilerOptions;
  const findings: string[] = [];
  if (opts.strict !== true) findings.push("strict should be true");
  if (opts.skipLibCheck !== true) findings.push("skipLibCheck is recommended");
  const include = data.include;
  if (!Array.isArray(include) || include.length === 0 || !include.every((i) => typeof i === "string")) {
    findings.push("include should list folders");
  }
  if (opts.noUncheckedIndexedAccess !== true) findings.push("consider noUncheckedIndexedAccess");
  return findings;
}
