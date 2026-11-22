export interface NamedTest {
  name: string;
  run: () => Promise<void>;
}

export type TestOutcome =
  | { name: string; status: "passed" }
  | { name: string; status: "failed"; error: string }
  | { name: string; status: "timeout" };

export interface Report {
  results: TestOutcome[];
  passed: number;
  failed: number;
  timedOut: number;
}

async function runOne(test: NamedTest, timeoutMs: number): Promise<TestOutcome> {
  let timer: ReturnType<typeof setTimeout> | undefined;
  const timeout = new Promise<"timeout">((resolve) => {
    timer = setTimeout(() => resolve("timeout"), timeoutMs);
  });
  try {
    const winner = await Promise.race([test.run().then((): "done" => "done"), timeout]);
    if (winner === "timeout") return { name: test.name, status: "timeout" };
    return { name: test.name, status: "passed" };
  } catch (e) {
    return { name: test.name, status: "failed", error: e instanceof Error ? e.message : String(e) };
  } finally {
    clearTimeout(timer);
  }
}

export async function runAll(tests: NamedTest[], timeoutMs: number): Promise<Report> {
  const results: TestOutcome[] = [];
  for (const t of tests) results.push(await runOne(t, timeoutMs));
  return {
    results,
    passed: results.filter((r) => r.status === "passed").length,
    failed: results.filter((r) => r.status === "failed").length,
    timedOut: results.filter((r) => r.status === "timeout").length,
  };
}
