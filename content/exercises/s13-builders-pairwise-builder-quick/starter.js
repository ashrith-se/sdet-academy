// Quick win: a builder for test users.
let counter = 0;
export class UserBuilder {
  user;
  constructor() {
    counter += 1;
    this.user = { name: 'Test User', email: `user${counter}@example.test`, plan: 'free', acceptedTerms: true };
  }
  withPlan(plan) {
    this.user.plan = plan;
    return this;
  }
  // 👉 YOUR TURN: add withoutTerms(). It sets acceptedTerms to false and returns this.
  build() {
    return { ...this.user };
  }
}
