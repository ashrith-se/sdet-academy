export interface TestResult {
  name: string;
  passed: boolean;
  durationMs: number;
  error?: string;
}

export const results: TestResult[] = [
  { name: "login", passed: true, durationMs: 120 },
  { name: "cart", passed: false, durationMs: "340", error: "timeout" },
  { name: "checkout", passed: true },
];

export function failedNames(list: TestResult[]): string[] {
  return list.filter((r) => !r.passed).map((r) => r.nam);
}

export function errorLength(r: TestResult): number {
  return r.error.length;
}

export function summary(list): string {
  const passed = list.filter((r) => r.passed).length;
  return `${passed}/${list.length} passed (${Math.round((passed / list.length) * 100)}%)`;
}

export const report = summary(results, true);
