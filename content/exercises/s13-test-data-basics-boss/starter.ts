// Mini boss: a data factory with overrides.
export interface NewUser {
  name: string;
  email: string;
  country: string;
  plan: string;
  newsletter: boolean;
  terms: boolean;
}

let counter = 0;

export function makeUser(overrides: Partial<NewUser> = {}): NewUser {
  counter += 1;
  const base: NewUser = {
    name: `Test User ${counter}`,
    email: `test-user-${counter}@example.test`,
    country: 'NL',
    plan: 'free',
    newsletter: false,
    terms: true,
  };
  // 👉 YOUR TURN: return the base user, but let overrides replace any field.
  return base;
}

// Already finished: it needs your overrides to work.
export function makeBadEmailUser(): NewUser {
  return makeUser({ email: 'not-an-email' });
}

export async function signUp(baseUrl: string, user: NewUser): Promise<{ status: number; body: { plan?: string; errors?: Record<string, string> } }> {
  const res = await fetch(`${baseUrl}/api/signup`, {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify(user),
  });
  return { status: res.status, body: (await res.json()) as { plan?: string; errors?: Record<string, string> } };
}
