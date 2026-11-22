export class LoginTracker {
  readonly email: string;
  private failures: number;

  constructor(email: string) {
    this.email = email;
    this.failures = 0;
  }

  recordFailure(): void {
    this.failures += 1;
  }

  isLocked(): boolean {
    return this.failures >= 3;
  }

  reset(): void {
    this.failures = 0;
  }
}

export function resetFromOutside(t: LoginTracker): void {
  t.reset();
}
