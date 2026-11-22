export function shout(text: string): string {
  return text.toUpperCase() + "!";
}

export function firstChar(s: string | undefined): string {
  return s === undefined ? "" : s.charAt(0);
}

export class Counter {
  count = 0;
  inc(): number {
    this.count += 1;
    return this.count;
  }
}

export function safeRun(fn: () => void): string {
  try {
    fn();
    return "ok";
  } catch (e) {
    return e instanceof Error ? e.message : String(e);
  }
}

export function readCount(this: Counter): number {
  return this.count;
}
