export class Run {
  static total = 0;
  readonly id: number;
  title: string;
  protected secret = "token-123";

  constructor(id: number, title: string) {
    this.id = id;
    this.title = title;
    Run.total += 1;
  }

  rename(newTitle: string): void {
    this.title = newTitle;
  }

  secretLength(): number {
    return this.secret.length;
  }
}

export function describeSecret(r: Run): number {
  return r.secretLength();
}

export function totalFrom(_r: Run): number {
  return Run.total;
}
