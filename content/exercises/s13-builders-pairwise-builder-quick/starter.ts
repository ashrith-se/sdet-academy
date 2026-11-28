// Quick win: a builder for test users.
export interface User {
  name: string;
  email: string;
  plan: 'free' | 'pro';
  acceptedTerms: boolean;
}

let counter = 0;

export class UserBuilder {
  private user: User;

  constructor() {
    counter += 1;
    this.user = { name: 'Test User', email: `user${counter}@example.test`, plan: 'free', acceptedTerms: true };
  }

  withPlan(plan: 'free' | 'pro'): this {
    this.user.plan = plan;
    return this;
  }

  // 👉 YOUR TURN: add withoutTerms(). It sets acceptedTerms to false and returns this.

  build(): User {
    return { ...this.user };
  }
}
