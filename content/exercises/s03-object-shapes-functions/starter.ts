export type Validator = (value: string) => boolean;

export function minLength(n: number) {
  return (value) => value.length >= n;
}

// TODO: startsWith(prefix: string): Validator
export function startsWith(prefix: string): Validator {
  return () => false;
}

// TODO: true only when every validator accepts the value
export function allPass(validators: Validator[], value: string): boolean {
  return false;
}
