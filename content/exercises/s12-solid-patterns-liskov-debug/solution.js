// Debug mission: the child must keep the parent's promise.
// The parent promise: login never throws, and it returns ok true or false.
export class LoginPage {
  login(user, password) {
    return { ok: password.length >= 8, user };
  }
}
export class AdminLoginPage extends LoginPage {
  login(user, password) {
    const base = super.login(user, password);
    return { ...base, isAdmin: true };
  }
}
