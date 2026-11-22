export interface Credentials {
  readonly email: string;
  readonly password: string;
  rememberMe?: boolean;
}

export function withEmail(c: Credentials, email: string): Credentials {
  c.email = email;
  return c;
}

export function isRemembered(c: Credentials): boolean {
  return c.rememberMe;
}
