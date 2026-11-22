export type Validator = (value: string) => boolean;

export function minLength(n: number): Validator {
  return (value) => value.length >= n;
}

export function startsWith(prefix: string): Validator {
  return (value) => value.startsWith(prefix);
}

export function allPass(validators: Validator[], value: string): boolean {
  return validators.every((v) => v(value));
}
