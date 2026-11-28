// Debug mission: the child must keep the parent's promise.
// The parent promise: login never throws, and it returns ok true or false.
export class LoginPage {
  login(user, password) {
    return { ok: password.length >= 8, user };
  }
}
export class AdminLoginPage extends LoginPage {
  // 👉 YOUR TURN: this method breaks the parent's promise. Fix it.
  login(user, password) {
    if (password === '')
      throw new Error('Password is empty');
    return { ok: password.length >= 12, user, isAdmin: true };
  }
}
