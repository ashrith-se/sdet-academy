export function shout(text) {
  return text.toUpperCase() + "!";
}

export function firstChar(s: string | undefined): string {
  return s.charAt(0);
}

export class Counter {
  count: number;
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
    return e.message;
  }
}

export function readCount(this: Counter): number {
  return this.count;
}
