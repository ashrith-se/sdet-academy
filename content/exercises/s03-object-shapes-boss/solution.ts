export interface TestCase {
  readonly id: string;
  title: string;
  steps: string[];
  tags?: string[];
}

export type StepRunner = (step: string, index: number) => string;

export function makeTestCase(id: string, title: string, steps: string[], tags?: string[]): TestCase {
  return tags === undefined ? { id, title, steps } : { id, title, steps, tags };
}

export function hasTag(tc: TestCase, tag: string): boolean {
  return tc.tags?.includes(tag) === true;
}

export function runSteps(tc: TestCase, runner: StepRunner): string[] {
  return tc.steps.map((s, i) => runner(s, i));
}
