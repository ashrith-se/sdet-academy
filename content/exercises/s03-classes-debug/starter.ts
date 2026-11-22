export class Run {
  static total = 0;
  readonly id: number;
  protected secret = "token-123";

  constructor(id: number) {
    this.id = id;
    Run.total += 1;
  }

  rename(newId: number): void {
    this.id = newId;
  }
}

export function describeSecret(r: Run): number {
  return r.secret.length;
}

export function totalFrom(r: Run): number {
  return r.total;
}
