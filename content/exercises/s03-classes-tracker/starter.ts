export class LoginTracker {
  readonly email: string;
  private failures: number;

  // TODO: constructor(email: string) that sets email and starts failures at 0

  recordFailure(): void {
    this.failures += 1;
  }

  isLocked(): boolean {
    return this.failures >= 3;
  }

  // TODO: reset() sets failures back to 0
}

export function resetFromOutside(t: LoginTracker): void {
  t.failures = 0;
}
