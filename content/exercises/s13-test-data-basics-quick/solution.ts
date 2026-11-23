// Quick win: unique test data.
let counter = 0;

export function uniqueEmail(prefix: string): string {
  counter += 1;
  return `${prefix}-${counter}@example.test`;
}
