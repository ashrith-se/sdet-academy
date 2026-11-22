export interface Credentials {
  readonly email: string;
  readonly password: string;
  rememberMe?: boolean;
}

export function withEmail(c: Credentials, email: string): Credentials {
  return { ...c, email };
}

export function isRemembered(c: Credentials): boolean {
  return c.rememberMe === true;
}
