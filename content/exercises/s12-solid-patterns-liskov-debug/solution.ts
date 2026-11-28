// Debug mission: the child must keep the parent's promise.
export interface LoginResult {
  ok: boolean;
  user: string;
  isAdmin?: boolean;
}

// The parent promise: login never throws, and it returns ok true or false.
export class LoginPage {
  login(user: string, password: string): LoginResult {
    return { ok: password.length >= 8, user };
  }
}

export class AdminLoginPage extends LoginPage {
  login(user: string, password: string): LoginResult {
    const base = super.login(user, password);
    return { ...base, isAdmin: true };
  }
}
